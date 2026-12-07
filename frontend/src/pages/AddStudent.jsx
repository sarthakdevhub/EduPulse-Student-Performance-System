import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, Info } from 'lucide-react';
import studentService from '../services/studentService';
import { extractErrorMessage } from '../services/api';

const INITIAL_FORM = {
  studentName: '',
  studentEmail: '',
  course: 'MCA - AI & ML',
  semester: 1,
  attendance: '',
  assignmentAverage: '',
  internalTestAverage: '',
  previousScore: '',
};

export default function AddStudent() {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateClient = () => {
    const errs = {};
    if (!form.studentName.trim()) errs.studentName = 'Student name is required.';
    if (!form.studentEmail.trim()) errs.studentEmail = 'Student email is required.';
    if (!form.course.trim()) errs.course = 'Course is required.';

    const sem = Number(form.semester);
    if (!Number.isInteger(sem) || sem < 1 || sem > 12) {
      errs.semester = 'Semester must be between 1 and 12.';
    }

    ['attendance', 'assignmentAverage', 'internalTestAverage', 'previousScore'].forEach((key) => {
      const val = form[key];
      if (val === '' || val === null) {
        errs[key] = 'This field is required.';
      } else {
        const num = Number(val);
        if (Number.isNaN(num) || num < 0 || num > 100) {
          errs[key] = 'Value must be between 0 and 100.';
        }
      }
    });

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validateClient()) return;

    setSubmitting(true);
    try {
      const payload = {
        studentName: form.studentName.trim(),
        studentEmail: form.studentEmail.trim(),
        course: form.course.trim(),
        semester: Number(form.semester),
        attendance: Number(form.attendance),
        assignmentAverage: Number(form.assignmentAverage),
        internalTestAverage: Number(form.internalTestAverage),
        previousScore: Number(form.previousScore),
      };
      const created = await studentService.createStudent(payload);
      navigate(`/students/${created.id}`, {
        state: { flash: 'Student created and performance score calculated successfully.' },
      });
    } catch (err) {
      const serverValidation = err?.response?.data?.validationErrors;
      if (serverValidation) {
        setFieldErrors(serverValidation);
      }
      setError(extractErrorMessage(err, 'Failed to add student.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-9">
        <div className="mb-3">
          <Link to="/students" className="btn btn-light border btn-sm d-inline-flex align-items-center gap-1">
            <ArrowLeft size={15} /> Back to Students
          </Link>
        </div>

        <div className="saas-card p-4">
          <h5 className="fw-semibold mb-1">Add New Student</h5>
          <p className="text-muted small mb-4">
            Enter student academic metrics (0–100). The Spring Boot backend automatically calculates the weighted
            performance score and academic risk level.
          </p>

          <div className="alert alert-info d-flex align-items-start gap-2 small py-2 mb-4">
            <Info size={16} className="mt-1 flex-shrink-0" />
            <div>
              <strong>Scoring Formula:</strong> Attendance (20%) + Assignment Avg (20%) + Internal Test Avg (30%) +
              Previous Score (30%). Attendance below 60% triggers an attendance warning regardless of score.
            </div>
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label">Student Name *</label>
                <input
                  type="text"
                  name="studentName"
                  className={`form-control ${fieldErrors.studentName ? 'is-invalid' : ''}`}
                  placeholder="e.g., Aarav Sharma"
                  value={form.studentName}
                  onChange={handleChange}
                />
                {fieldErrors.studentName && <div className="invalid-feedback">{fieldErrors.studentName}</div>}
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label">Student Email *</label>
                <input
                  type="email"
                  name="studentEmail"
                  className={`form-control ${fieldErrors.studentEmail ? 'is-invalid' : ''}`}
                  placeholder="e.g., aarav.sharma@demo.edu"
                  value={form.studentEmail}
                  onChange={handleChange}
                />
                {fieldErrors.studentEmail && <div className="invalid-feedback">{fieldErrors.studentEmail}</div>}
              </div>

              <div className="col-12 col-md-8">
                <label className="form-label">Course *</label>
                <input
                  type="text"
                  name="course"
                  className={`form-control ${fieldErrors.course ? 'is-invalid' : ''}`}
                  placeholder="e.g., MCA - AI & ML"
                  value={form.course}
                  onChange={handleChange}
                />
                {fieldErrors.course && <div className="invalid-feedback">{fieldErrors.course}</div>}
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label">Semester *</label>
                <input
                  type="number"
                  name="semester"
                  min="1"
                  max="12"
                  className={`form-control ${fieldErrors.semester ? 'is-invalid' : ''}`}
                  value={form.semester}
                  onChange={handleChange}
                />
                {fieldErrors.semester && <div className="invalid-feedback">{fieldErrors.semester}</div>}
              </div>

              <hr className="my-2" />

              <div className="col-12 col-sm-6">
                <label className="form-label">Attendance Percentage (0–100) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  name="attendance"
                  className={`form-control ${fieldErrors.attendance ? 'is-invalid' : ''}`}
                  placeholder="0 - 100"
                  value={form.attendance}
                  onChange={handleChange}
                />
                {fieldErrors.attendance && <div className="invalid-feedback">{fieldErrors.attendance}</div>}
              </div>

              <div className="col-12 col-sm-6">
                <label className="form-label">Assignment Average (0–100) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  name="assignmentAverage"
                  className={`form-control ${fieldErrors.assignmentAverage ? 'is-invalid' : ''}`}
                  placeholder="0 - 100"
                  value={form.assignmentAverage}
                  onChange={handleChange}
                />
                {fieldErrors.assignmentAverage && (
                  <div className="invalid-feedback">{fieldErrors.assignmentAverage}</div>
                )}
              </div>

              <div className="col-12 col-sm-6">
                <label className="form-label">Internal Test Average (0–100) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  name="internalTestAverage"
                  className={`form-control ${fieldErrors.internalTestAverage ? 'is-invalid' : ''}`}
                  placeholder="0 - 100"
                  value={form.internalTestAverage}
                  onChange={handleChange}
                />
                {fieldErrors.internalTestAverage && (
                  <div className="invalid-feedback">{fieldErrors.internalTestAverage}</div>
                )}
              </div>

              <div className="col-12 col-sm-6">
                <label className="form-label">Previous Academic Score (0–100) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  name="previousScore"
                  className={`form-control ${fieldErrors.previousScore ? 'is-invalid' : ''}`}
                  placeholder="0 - 100"
                  value={form.previousScore}
                  onChange={handleChange}
                />
                {fieldErrors.previousScore && <div className="invalid-feedback">{fieldErrors.previousScore}</div>}
              </div>
            </div>

            <div className="mt-4 d-flex justify-content-end gap-2">
              <Link to="/students" className="btn btn-light border">
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary d-flex align-items-center gap-2" disabled={submitting}>
                <Save size={16} />
                <span>{submitting ? 'Saving...' : 'Save & Calculate Score'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
