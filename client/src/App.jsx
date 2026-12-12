import React from "react";
import { useEffect } from "react";
import { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const App = () => {
  const [students, setStudents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    rollno: "",
    name: "",
    cnic: "",
    cell: "",
    class: "",
    project_title: "",
    technologies_used: "",
  });

  useEffect(() => {
    fetch("http://localhost:3000/students")
      .then((response) => response.json())
      .then((data) => setStudents(data.data))
      .catch((error) => console.log("Error fetching students data", error));
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    fetch("http://localhost:3000/students", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.status === "success") {
          console.log(data);
          setFormData({
            rollno: "",
            name: "",
            cnic: "",
            cell: "",
            class: "",
            project_title: "",
            technologies_used: "",
          });

          toast.success("Student data submitted!");
          setShowForm(false)
        }
        else{
          console.log(data)
          toast.error(data.message)
        }
      })
      .catch((error) => {
        console.log("Error adding student data!", error);
        toast.error("Something went wrong");
      });
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Student Supervision Management</h2>
          <p className="text-muted">Manage student records and projects.</p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          Add Student
        </button>
      </div>

      {showForm && (
        <div className="card p-4 mb-4">
          <h4 className="mb-3">Add New Student</h4>

          <form onSubmit={handleFormSubmit}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Roll Number</label>
                <input
                  required
                  type="text"
                  name="rollno"
                  value={formData.rollno}
                  onChange={handleInputChange}
                  className="form-control"
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Full Name</label>
                <input
                  required
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="form-control"
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">CNIC</label>
                <input
                  required
                  type="text"
                  name="cnic"
                  value={formData.cnic}
                  onChange={handleInputChange}
                  className="form-control"
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Cell Number</label>
                <input
                  required
                  type="text"
                  name="cell"
                  value={formData.cell}
                  onChange={handleInputChange}
                  className="form-control"
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Class</label>
                <input
                  required
                  type="text"
                  name="class"
                  value={formData.class}
                  onChange={handleInputChange}
                  className="form-control"
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Project Title</label>
                <input
                  required
                  type="text"
                  name="project_title"
                  value={formData.project_title}
                  onChange={handleInputChange}
                  className="form-control"
                />
              </div>

              <div className="col-12 mb-3">
                <label className="form-label">Technologies Used</label>
                <input
                  required
                  type="text"
                  name="technologies_used"
                  value={formData.technologies_used}
                  onChange={handleInputChange}
                  className="form-control"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-success me-2">
              Save Student
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      <div className="card p-3 mb-4">
        <h5>Total Students</h5>
        <h3>{students.length}</h3>
      </div>

      <div className="card p-3">
        <h4 className="mb-3">Student Records</h4>

        <div className="table-responsive">
          <table className="table table-bordered table-hover">
            <thead className="table-light">
              <tr>
                <th>Roll No</th>
                <th>Name</th>
                <th>Class</th>
                <th>Project Title</th>
                <th>Technologies</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted">
                    No students found.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id}>
                    <td>{student.rollno}</td>
                    <td>{student.name}</td>
                    <td>{student.class}</td>
                    <td>{student.project_title}</td>
                    <td>{student.technologies_used}</td>
                    <td>
                      <button className="btn btn-sm btn-warning me-2">
                        Edit
                      </button>
                      <button className="btn btn-sm btn-danger">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ToastContainer />
    </div>
  );
};

export default App;
