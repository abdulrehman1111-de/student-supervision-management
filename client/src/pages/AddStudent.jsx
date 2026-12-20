
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";

const initialFormData = {
  rollno: "",
  name: "",
  cnic: "",
  cell: "",
  class: "",
  project_title: "",
  technologies_used: "",
};

const AddStudent = () => {
  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();

    if (submitting) {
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
      const response = await axios.post(
        "http://localhost:3000/students",
        cleanedData
      );

      if (response.data.status === "success") {
        toast.success(response.data.message);
        setFormData(initialFormData);
      }
    } catch (error) {
      console.error("Error adding student:", error);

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
        <h3 className="mb-4">Add New Student</h3>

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
            className="btn btn-primary me-2"
            disabled={submitting}
          >
            {submitting ? "Saving..." : "Save Student"}
          </button>

          <Link
            to="/"
            className="btn btn-secondary"
          >
            Cancel
          </Link>
        </form>
      </div>
    </div>
  );
};

export default AddStudent;
