
const express = require("express");
const cors = require("cors");
const db = require("./config/db.js");

const app = express();
const PORT = 3000;

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  })
);

app.use(express.json({ limit: "100kb" }));

const sendError = (res, statusCode, message) => {
  return res.status(statusCode).json({
    message,
    status: "failure",
  });
};

const validateStudentId = (id) => {
  if (!/^[1-9]\d*$/.test(id)) {
    return false;
  }

  const numericId = Number(id);

  return (
    Number.isSafeInteger(numericId) &&
    numericId <= 2147483647
  );
};

const validateStudentData = (body) => {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return {
      error: "Invalid request body. Please provide student details.",
    };
  }

  const fields = [
    { key: "rollno", label: "Roll number", maxLength: 30 },
    { key: "name", label: "Name", maxLength: 100 },
    { key: "cnic", label: "CNIC", maxLength: 15 },
    { key: "cell", label: "Cell number", maxLength: 20 },
    { key: "class", label: "Class", maxLength: 50 },
    {
      key: "project_title",
      label: "Project title",
      maxLength: 255,
    },
    {
      key: "technologies_used",
      label: "Technologies used",
    },
  ];

  const values = {};

  for (const field of fields) {
    const value = body[field.key];

    if (typeof value !== "string" || !value.trim()) {
      return {
        error: `${field.label} is required and must be valid text.`,
      };
    }

    const trimmedValue = value.trim();

    if (
      field.maxLength &&
      trimmedValue.length > field.maxLength
    ) {
      return {
        error: `${field.label} cannot exceed ${field.maxLength} characters.`,
      };
    }

    values[field.key] = trimmedValue;
  }

  return { values };
};

const handleDatabaseError = (res, error, operation) => {
  console.error(`${operation}:`, error.message);

  if (error.code === "ER_DUP_ENTRY") {
    return sendError(
      res,
      409,
      "This roll number already exists. Please enter a unique roll number."
    );
  }

  if (error.code === "ER_DATA_TOO_LONG") {
    return sendError(
      res,
      400,
      "One or more fields exceed the maximum allowed length."
    );
  }

  return sendError(
    res,
    500,
    "A database error occurred. Please try again later."
  );
};

app.get("/", (req, res) => {
  res.status(200).send("Backend is working!");
});

app.get("/students", (req, res) => {
  const sql = "SELECT * FROM students";

  db.query(sql, (error, results) => {
    if (error) {
      console.error("Error retrieving students:", error.message);

      return sendError(
        res,
        500,
        "Unable to retrieve student records. Please try again later."
      );
    }

    return res.status(200).json({
      message: "Student records retrieved successfully!",
      status: "success",
      data: results,
    });
  });
});

app.post("/students", (req, res) => {
  const { values, error: validationError } =
    validateStudentData(req.body);

  if (validationError) {
    return sendError(res, 400, validationError);
  }

  const sql = `
    INSERT INTO students
    (rollno, name, cnic, cell, class, project_title, technologies_used)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  const params = [
    values.rollno,
    values.name,
    values.cnic,
    values.cell,
    values.class,
    values.project_title,
    values.technologies_used,
  ];

  db.query(sql, params, (error, result) => {
    if (error) {
      return handleDatabaseError(
        res,
        error,
        "Student record not inserted"
      );
    }

    return res.status(201).json({
      message: "Student added successfully!",
      status: "success",
      data: result.insertId,
    });
  });
});

app.get("/students/:id", (req, res) => {
  const { id } = req.params;

  if (!validateStudentId(id)) {
    return sendError(
      res,
      400,
      "Invalid student ID. Please provide a valid ID."
    );
  }

  const sql = "SELECT * FROM students WHERE id = ?";

  db.query(sql, [id], (error, results) => {
    if (error) {
      console.error("Error fetching student:", error.message);

      return sendError(
        res,
        500,
        "Unable to retrieve student details. Please try again later."
      );
    }

    if (results.length === 0) {
      return sendError(
        res,
        404,
        "Student record not found. Please check the student ID."
      );
    }

    return res.status(200).json({
      message: "Student details retrieved successfully!",
      status: "success",
      data: results[0],
    });
  });
});

app.put("/students/:id", (req, res) => {
  const { id } = req.params;

  if (!validateStudentId(id)) {
    return sendError(
      res,
      400,
      "Invalid student ID. Please provide a valid ID."
    );
  }

  const { values, error: validationError } =
    validateStudentData(req.body);

  if (validationError) {
    return sendError(res, 400, validationError);
  }

  const sql = `
    UPDATE students SET
    rollno = ?,
    name = ?,
    cnic = ?,
    cell = ?,
    class = ?,
    project_title = ?,
    technologies_used = ?
    WHERE id = ?
  `;

  const params = [
    values.rollno,
    values.name,
    values.cnic,
    values.cell,
    values.class,
    values.project_title,
    values.technologies_used,
    id,
  ];

  db.query(sql, params, (error, result) => {
    if (error) {
      return handleDatabaseError(
        res,
        error,
        "Error updating student"
      );
    }

    if (result.affectedRows === 0) {
      db.query(
        "SELECT id FROM students WHERE id = ?",
        [id],
        (checkError, results) => {
          if (checkError) {
            console.error(
              "Error checking student existence:",
              checkError.message
            );

            return sendError(
              res,
              500,
              "Unable to verify student record. Please try again later."
            );
          }

          if (results.length === 0) {
            return sendError(
              res,
              404,
              "Student record not found. No changes were made."
            );
          }

          return res.status(200).json({
            message: "Student details are already up to date!",
            status: "success",
          });
        }
      );

      return;
    }

    return res.status(200).json({
      message: "Student updated successfully!",
      status: "success",
    });
  });
});

app.delete("/students/:id", (req, res) => {
  const { id } = req.params;

  if (!validateStudentId(id)) {
    return sendError(
      res,
      400,
      "Invalid student ID. Please provide a valid ID."
    );
  }

  const sql = "DELETE FROM students WHERE id = ?";

  db.query(sql, [id], (error, result) => {
    if (error) {
      console.error("Error deleting student:", error.message);

      return sendError(
        res,
        500,
        "Unable to delete student record. Please try again later."
      );
    }

    if (result.affectedRows === 0) {
      return sendError(
        res,
        404,
        "Student record not found. It may have already been deleted."
      );
    }

    return res.status(200).json({
      message: "Student deleted successfully!",
      status: "success",
    });
  });
});

app.use((req, res) => {
  return sendError(
    res,
    404,
    "The requested API endpoint does not exist."
  );
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.parse.failed") {
    return sendError(
      res,
      400,
      "Invalid JSON request body."
    );
  }

  if (error.type === "entity.too.large") {
    return sendError(
      res,
      413,
      "Request body is too large."
    );
  }

  console.error("Unexpected server error:", error.message);

  return sendError(
    res,
    500,
    "An unexpected server error occurred."
  );
});

db.connect((error) => {
  if (error) {
    console.error(
      "Database connection failed:",
      error.message
    );

    process.exit(1);
  }

  console.log("MySQL Database successfully connected!");

  app.listen(PORT, () => {
    console.log(`Server listening at port: ${PORT}`);
  });
});
