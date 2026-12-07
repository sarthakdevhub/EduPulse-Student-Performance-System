import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import studentService from '../services/studentService';
import { extractErrorMessage } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    studentService
      .getStudentById(id)
      .then((s) => {
        setForm({
          studentName: s.studentName,
          studentEmail: s.studentEmail,
          course: s.course,
          semester: s.semester,
          attendance: s.attendance,
          assignmentAverage: s.assignmentAverage,
          internalTestAverage: s.internalTestAverage,
          previousScore: s.previousScore,
        });
      })
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load student.')))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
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
      await studentService.updateStudent(id, payload);
      navigate(`/students/${id}`, {
        state: { flash: 'Student updated and performance score recalculated.' },
      });
    } catch (err) {
      const serverValidation = err?.response?.data?.validationErrors;
      if (serverValidation) setFieldErrors(serverValidation);
      setError(extractErrorMessage(err, 'Failed to update student.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading student record..." />;

  if (!form) {
    return (
      <div className="saas-card p-4 text-center">
        <div className="text-danger mb-2">{error || 'Student not found.'}</div>
        <Link to="/students" className="btn btn-primary btn-sm">
          Back to Students
        </Link>
      </div>
    );
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-9">
        <div className="mb-3">
          <Link to={`/students/${id}`} className="btn btn-light border btn-sm d-inline-flex align-items-center gap-1">
            <ArrowLeft size={15} /> Back to Details
          </Link>
        </div>

        <div className="saas-card p-4">
          <h5 className="fw-semibold mb-1">Edit Student Record</h5>
          <p className="text-muted small mb-4">
            Updating academic indicators automatically recalculates performance score and risk classification.
          </p>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label">Student Name *</label>
                <input
                  type="text"
                  name="studentName"
                  className={`form-control ${fieldErrors.studentName ? 'is-invalid' : ''}`}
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
                  value={form.previousScore}
                  onChange={handleChange}
                />
                {fieldErrors.previousScore && <div className="invalid-feedback">{fieldErrors.previousScore}</div>}
              </div>
            </div>

            <div className="mt-4 d-flex justify-content-end gap-2">
              <Link to={`/students/${id}`} className="btn btn-light border">
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary d-flex align-items-center gap-2" disabled={submitting}>
                <Save size={16} />
                <span>{submitting ? 'Updating...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
