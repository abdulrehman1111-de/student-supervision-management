
import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link, useParams } from "react-router-dom";

const initialFormData = {
  rollno: "",
  name: "",
  cnic: "",
  cell: "",
  class: "",
  project_title: "",
  technologies_used: "",
};

const EditStudent = () => {
  const { id } = useParams();

  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fetchError, setFetchError] = useState("");

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const response = await axios.get(
          `http://localhost:3000/students/${id}`
        );

        if (response.data.status !== "success") {
          throw new Error("Unable to retrieve student details.");
        }

        const student = response.data.data;

        setFormData({
          rollno: student.rollno || "",
          name: student.name || "",
          cnic: student.cnic || "",
          cell: student.cell || "",
          class: student.class || "",
          project_title: student.project_title || "",
          technologies_used: student.technologies_used || "",
        });
      } catch (error) {
        console.error("Error fetching student:", error);

        setFetchError(
          error.response?.data?.message ||
            "Unable to retrieve student details. Please try again later."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [id]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();

    if (submitting || loading || fetchError) {
      return;
    }

    const cleanedData = {
      rollno: formData.rollno.trim(),
      name: formData.name.trim(),
      cnic: formData.cnic.trim(),
      cell: formData.cell.trim(),
      class: formData.class.trim(),
      project_title: formData.project_title.trim(),
      technologies_used: formData.technologies_used.trim(),
    };

    if (
      !cleanedData.rollno ||
      !cleanedData.name ||
      !cleanedData.cnic ||
      !cleanedData.cell ||
      !cleanedData.class ||
      !cleanedData.project_title ||
      !cleanedData.technologies_used
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await axios.put(
        `http://localhost:3000/students/${id}`,
        cleanedData
      );

      if (response.data.status === "success") {
        toast.success(response.data.message);
      }
    } catch (error) {
      console.error("Error updating student:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to connect to the server. Please try again later."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mt-4">
      <div className="card p-4">
        <h3 className="mb-4">Edit Student</h3>

        {loading ? (
          <div className="text-center py-5">
            <p className="text-muted mb-0">
              Loading student details...
            </p>
          </div>
        ) : fetchError ? (
          <div className="alert alert-danger" role="alert">
            <p className="mb-3">{fetchError}</p>

            <Link to="/" className="btn btn-secondary">
              Go Back
            </Link>
          </div>
        ) : (
          <form onSubmit={handleFormSubmit}>
            <fieldset disabled={submitting}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Roll Number</label>
                  <input
                    required
                    type="text"
                    name="rollno"
                    maxLength={30}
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
                    maxLength={100}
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
                    maxLength={15}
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
                    maxLength={20}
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
                    maxLength={50}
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
                    maxLength={255}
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
            </fieldset>

            <button
              type="submit"
              className="btn btn-success me-2"
              disabled={submitting}
            >
              {submitting ? "Updating..." : "Update Student"}
            </button>

            <Link to="/" className="btn btn-secondary">
              Cancel
            </Link>
          </form>
        )}
      </div>
    </div>
  );
};

export default EditStudent;
