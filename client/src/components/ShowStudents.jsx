
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import DeleteStudent from "./DeleteStudent";

const ShowStudents = () => {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get(
        "http://localhost:3000/students"
      );

      if (!Array.isArray(response.data?.data)) {
        throw new Error("Invalid response received from the server.");
      }

      setStudents(response.data.data);
    } catch (error) {
      console.error("Error fetching students:", error);

      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to retrieve student records. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    axios
      .get("http://localhost:3000/students")
      .then((response) => {
        if (!Array.isArray(response.data?.data)) {
          throw new Error("Invalid response received from the server.");
        }

        if (active) {
          setStudents(response.data.data);
        }
      })
      .catch((error) => {
        if (active) {
          console.error("Error fetching students:", error);

          setError(
            error.response?.data?.message ||
              error.message ||
              "Unable to retrieve student records. Please try again."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredStudents = students.filter((student) => {
    const name = String(student.name || "").toLowerCase();
    const rollno = String(student.rollno || "").toLowerCase();
    const search = searchTerm.trim().toLowerCase();

    return (
      name.includes(search) ||
      rollno.includes(search)
    );
  });

  return (
    <div>
      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm p-3">
            <p className="text-muted mb-1">Total Students</p>
            <h2 className="fw-bold mb-0">
              {loading ? "..." : students.length}
            </h2>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
            <div>
              <h5 className="fw-bold mb-1">Student Records</h5>
              <p className="text-muted small mb-0">
                View and manage registered students.
              </p>
            </div>

            <div style={{ maxWidth: "300px", width: "100%" }}>
              <input
                type="text"
                className="form-control"
                placeholder="Search name or roll number..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                disabled={loading || Boolean(error)}
              />
            </div>
          </div>

          {error && (
            <div
              className="alert alert-danger d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2"
              role="alert"
            >
              <span>{error}</span>
              <button
                className="btn btn-sm btn-outline-danger"
                onClick={fetchStudents}
                disabled={loading}
              >
                Retry
              </button>
            </div>
          )}

          <div className="table-responsive">
            <table className="table table-hover align-middle">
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
                {loading ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center py-5 text-muted"
                    >
                      Loading student records...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center py-5 text-muted"
                    >
                      Unable to load student records.
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center py-5 text-muted"
                    >
                      {students.length === 0
                        ? "No students found."
                        : "No matching students found."}
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>{student.rollno}</td>
                      <td>{student.name}</td>
                      <td>{student.class}</td>
                      <td>{student.project_title}</td>
                      <td>{student.technologies_used}</td>
                      <td>
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() =>
                              navigate(`/edit/${student.id}`)
                            }
                          >
                            Edit
                          </button>

                          <DeleteStudent
                            studentId={student.id}
                            onStudentDeleted={fetchStudents}
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!loading && !error && (
            <div className="text-muted small mt-3">
              Showing {filteredStudents.length} of{" "}
              {students.length} students
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShowStudents;
