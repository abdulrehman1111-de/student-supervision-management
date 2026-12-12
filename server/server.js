const express = require("express");
const cors = require("cors");
const db = require("./config/db.js");

const app = express();
app.use(cors());
app.use(express.json());

db.connect((error) => {
  if (error) {
    console.log("Database connection failed!", error);
    return;
  }

  console.log("MySQL Database successfully connected!");
});

app.get("/", (req, res) => {
  res.send("Backend is working!");
});

app.get("/students", (req, res) => {
  db.query("SELECT * FROM students", (error, results) => {
    if (error) {
      console.log("Error retreiving students from the database!");
      res.status(500).json({
        message: "Error retreiving students from the database!",
        status: "failure",
      });
      return;
    }

    console.log("Students records fetched successfully!");
    res.status(200).json({
      message: "Students records fetched successfully!",
      status: "success",
      data: results,
    });
  });
});

app.post("/students", (req, res) => {
  const { rollno, name, cnic, cell, class:studentClass, project_title, technologies_used } = req.body;

  const sql = `INSERT INTO students 
  (rollno, name, cnic, cell, class, project_title, technologies_used) VALUES
  (?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [rollno, name, cnic, cell, studentClass, project_title, technologies_used]

  db.query(sql, values, (error, result)=>{
    if(error){
        console.log("Student record not inserted!", error.message)
        res.status(500).json({
            message: "Student record not inserted!",
            status: "failure" 
        })
        return
    }

    console.log("Student record inserted successfully!")
    res.status(201).json({
        message: "Student records inserted successfully!",
        status: "success",
        data: result.insertId
    })
  })
});

app.put("/students/:id", (req, res)=>{
    const id = req.params.id

    const { rollno, name, cnic, cell, class:studentClass, project_title, technologies_used } = req.body;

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
    `

    const values = [rollno, name, cnic, cell, studentClass, project_title, technologies_used, id]

    db.query(sql, values, (error, result)=>{
        if(error){
            console.log("Error updating student record!")
            res.status(500).json({
                message:"Error updating student record!",
                status: "failure" 
            })
            return
        }

        else if(result.affectedRows === 0){
            console.log("No students found to update!")
            res.status(404).json({
                message:"No students found to update!",
                status: "failure" 
            })
            return
        }

        console.log("Student record updated successfully!")
        res.status(200).json({
            message: "Student record updated successfully!",
            status: "success"
        })
    })
})

app.delete("/students/:id", (req, res)=>{
  const id = req.params.id

  const sql = `
  DELETE FROM students WHERE id = ? 
  `

  db.query(sql, [id], (error, result)=>{
    if(error){
      console.log("Student record deletion unsuccessfull!")
      res.status(500).json({
        message: "Student record deletion unsuccessfull!",
        status: "failure"
      })
      return
    }

    else if(result.affectedRows === 0){
      console.log("No student found for deletion!")
      res.status(404).json({
        message: "No student found for deletion!",
        status: "failure"
      })
      return
    }

    console.log("Student deleted successfully!")
    res.status(200).json({
      message: "Student deleted successfully!",
      status: "success",
    })
  })
})

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server listening at port: ${PORT}`);
});
