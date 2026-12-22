const express = require("express");
const cors = require("cors");
const db = require("./config/db.js");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).send("Backend is working!");
});

app.get("/students", (req, res) => {
  const sql = "SELECT * FROM students";

  db.query(sql, (error, results) => {
    if (error) {
      console.error("Error retrieving students:", error.message);

      return res.status(500).json({
        message: "Unable to retrieve student records.",
        status: "failure",
      });
    }

    return res.status(200).json({
      message: "Student records retrieved successfully!",
      status: "success",
      data: results,
    });
  });
});

app.post("/students", (req, res) => {
  const rollno = req.body.rollno;
  const name = req.body.name;
  const cnic = req.body.cnic;
  const cell = req.body.cell;
  const studentClass = req.body.class;
  const project_title = req.body.project_title;
  const technologies_used = req.body.technologies_used;

  if (
    !rollno?.trim() ||
    !name?.trim() ||
    !cnic?.trim() ||
    !cell?.trim() ||
    !studentClass?.trim() ||
    !project_title?.trim() ||
    !technologies_used?.trim()
  ) {
    return res.status(400).json({
      message: "Please fill in all required fields.",
      status: "failure",
    });
  }

  const sql = `
    INSERT INTO students
    (rollno, name, cnic, cell, class, project_title, technologies_used)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  const params = [
    rollno.trim(),
    name.trim(),
    cnic.trim(),
    cell.trim(),
    studentClass.trim(),
    project_title.trim(),
    technologies_used.trim(),
  ];

  db.query(sql, params, (error, result) => {
    if (error) {
      console.error("Error adding student:", error.message);

      if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          message: "This roll number already exists.",
          status: "failure",
        });
      }

      return res.status(500).json({
        message: "Unable to add student. Please try again later.",
        status: "failure",
      });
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

  const studentId = Number(id);

  if (
    !Number.isInteger(studentId) ||
    studentId <= 0 ||
    studentId > 2147483647
  ) {
    return res.status(400).json({
      message: "Please provide a valid student ID.",
      status: "failure",
    });
  }

  const sql = "SELECT * FROM students WHERE id = ?";

  db.query(sql, [id], (error, results) => {
    if (error) {
      console.error("Error fetching student:", error.message);

      return res.status(500).json({
        message: "Unable to retrieve student details.",
        status: "failure",
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "Student record not found.",
        status: "failure",
      });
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

  const studentId = Number(id);

  if (
    !Number.isInteger(studentId) ||
    studentId <= 0 ||
    studentId > 2147483647
  ) {
    return res.status(400).json({
      message: "Please provide a valid student ID.",
      status: "failure",
    });
  }

  const rollno = req.body.rollno;
  const name = req.body.name;
  const cnic = req.body.cnic;
  const cell = req.body.cell;
  const studentClass = req.body.class;
  const project_title = req.body.project_title;
  const technologies_used = req.body.technologies_used;

  if (
    !rollno?.trim() ||
    !name?.trim() ||
    !cnic?.trim() ||
    !cell?.trim() ||
    !studentClass?.trim() ||
    !project_title?.trim() ||
    !technologies_used?.trim()
  ) {
    return res.status(400).json({
      message: "Please fill in all required fields.",
      status: "failure",
    });
  }

  if (
    rollno.trim().length > 30 ||
    name.trim().length > 100 ||
    cnic.trim().length > 15 ||
    cell.trim().length > 20 ||
    studentClass.trim().length > 50 ||
    project_title.trim().length > 255
  ) {
    return res.status(400).json({
      message: "One or more fields exceed the maximum allowed length.",
      status: "failure",
    });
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
    rollno.trim(),
    name.trim(),
    cnic.trim(),
    cell.trim(),
    studentClass.trim(),
    project_title.trim(),
    technologies_used.trim(),
    id,
  ];

  db.query(sql, params, (error, result) => {
    if (error) {
      console.error("Error updating student:", error.message);

      if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          message: "This roll number already exists.",
          status: "failure",
        });
      }

      return res.status(500).json({
        message: "Unable to update student. Please try again later.",
        status: "failure",
      });
    }

    if (result.affectedRows === 0) {
      db.query(
        "SELECT id FROM students WHERE id = ?",
        [id],
        (checkError, results) => {
          if (checkError) {
            console.error("Error checking student:", checkError.message);

            return res.status(500).json({
              message: "Unable to verify student record.",
              status: "failure",
            });
          }

          if (results.length === 0) {
            return res.status(404).json({
              message: "Student record not found.",
              status: "failure",
            });
          }

          return res.status(200).json({
            message: "Student details are already up to date!",
            status: "success",
          });
        },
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

  const studentId = Number(id);

  if (
    !Number.isInteger(studentId) ||
    studentId <= 0 ||
    studentId > 2147483647
  ) {
    return res.status(400).json({
      message: "Please provide a valid student ID.",
      status: "failure",
    });
  }

  const sql = "DELETE FROM students WHERE id = ?";

  db.query(sql, [id], (error, result) => {
    if (error) {
      console.error("Error deleting student:", error.message);

      return res.status(500).json({
        message: "Unable to delete student record.",
        status: "failure",
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Student record not found.",
        status: "failure",
      });
    }

    return res.status(200).json({
      message: "Student deleted successfully!",
      status: "success",
    });
  });
});

app.use((req, res) => {
  return res.status(404).json({
    message: "The requested API endpoint does not exist.",
    status: "failure",
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Invalid JSON request body.",
      status: "failure",
    });
  }

  console.error("Unexpected server error:", error.message);

  return res.status(500).json({
    message: "An unexpected server error occurred.",
    status: "failure",
  });
});

db.connect((error) => {
  if (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }

  console.log("MySQL Database successfully connected!");

  app.listen(PORT, () => {
    console.log(`Server listening at port: ${PORT}`);
  });
});
