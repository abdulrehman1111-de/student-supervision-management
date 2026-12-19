
import { Link } from "react-router-dom";
import ShowStudents from "../components/ShowStudents";

const Home = () => {
  return (
    <div className="dashboard-page min-vh-100 py-4">
      <div className="container">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
          <div>
            <p className="text-primary fw-semibold mb-1">
              STUDENT MANAGEMENT SYSTEM
            </p>

            <h2 className="fw-bold mb-2">
              Student Supervision
            </h2>

            <p className="text-muted mb-0">
              Manage student records and supervised projects.
            </p>
          </div>

          <Link
            to="/add-student"
            className="btn btn-primary px-4 py-2"
          >
            + Add New Student
          </Link>
        </div>

        <ShowStudents />

        <div className="text-center mt-4">
          <small className="text-muted">
            Student Supervision Management System
          </small>
        </div>
      </div>
    </div>
  );
};

export default Home;
