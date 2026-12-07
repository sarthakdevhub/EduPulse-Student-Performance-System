import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  UserPlus,
  Eye,
  Pencil,
  Trash2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import studentService from '../services/studentService';
import { extractErrorMessage } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatScore, formatPercent } from '../utils/formatters';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [riskLevel, setRiskLevel] = useState('');
  const [course, setCourse] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(0);
  const [pageMeta, setPageMeta] = useState({ totalElements: 0, totalPages: 0, first: true, last: true });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await studentService.getStudents({
        search,
        riskLevel,
        course,
        page,
        size: 10,
        sortBy,
        sortDir,
      });
      setStudents(data.content);
      setPageMeta({
        totalElements: data.totalElements,
        totalPages: data.totalPages,
        first: data.first,
        last: data.last,
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load students.'));
    } finally {
      setLoading(false);
    }
  }, [search, riskLevel, course, page, sortBy, sortDir]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  useEffect(() => {
    studentService.getCourses().then(setCourses).catch(() => {});
  }, []);

  const handleResetFilters = () => {
    setSearch('');
    setRiskLevel('');
    setCourse('');
    setSortBy('createdAt');
    setSortDir('desc');
    setPage(0);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await studentService.deleteStudent(deleteTarget.id);
      setDeleteTarget(null);
      loadStudents();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete student.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-3">
      {/* Filter Toolbar */}
      <div className="saas-card p-3">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-4">
            <label className="form-label small mb-1">Search Students</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-white">
                <Search size={15} className="text-muted" />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Name, email, or course..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
              />
            </div>
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label small mb-1">Risk Level</label>
            <select
              className="form-select form-select-sm"
              value={riskLevel}
              onChange={(e) => {
                setRiskLevel(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All Levels</option>
              <option value="LOW_RISK">Low Risk</option>
              <option value="MEDIUM_RISK">Medium Risk</option>
              <option value="HIGH_RISK">High Risk</option>
            </select>
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label small mb-1">Course</label>
            <select
              className="form-select form-select-sm"
              value={course}
              onChange={(e) => {
                setCourse(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All Courses</option>
              {courses.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label small mb-1">Sort By</label>
            <select
              className="form-select form-select-sm"
              value={`${sortBy}:${sortDir}`}
              onChange={(e) => {
                const [field, dir] = e.target.value.split(':');
                setSortBy(field);
                setSortDir(dir);
                setPage(0);
              }}
            >
              <option value="createdAt:desc">Newest First</option>
              <option value="performanceScore:desc">Highest Score</option>
              <option value="performanceScore:asc">Lowest Score</option>
              <option value="attendance:asc">Lowest Attendance</option>
              <option value="studentName:asc">Name (A-Z)</option>
            </select>
          </div>

          <div className="col-6 col-md-2 d-flex gap-2 justify-content-end">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={handleResetFilters}
              title="Reset filters"
            >
              <RotateCcw size={15} />
            </button>
            <Link to="/students/add" className="btn btn-primary btn-sm d-flex align-items-center gap-1">
              <UserPlus size={15} />
              <span>Add</span>
            </Link>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 small mb-0">{error}</div>}

      {/* Table Card */}
      <div className="saas-card overflow-hidden">
        {loading ? (
          <LoadingSpinner message="Loading students..." />
        ) : (
          <>
            <div className="table-responsive">
              <table className="table saas-table mb-0">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Email</th>
                    <th>Course</th>
                    <th>Semester</th>
                    <th>Attendance</th>
                    <th>Performance Score</th>
                    <th>Risk Level</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center text-muted py-5">
                        No students matched your current filters.
                      </td>
                    </tr>
                  ) : (
                    students.map((student) => (
                      <tr key={student.id}>
                        <td className="fw-semibold">
                          <Link to={`/students/${student.id}`} className="text-decoration-none text-dark">
                            {student.studentName}
                          </Link>
                        </td>
                        <td className="text-muted small">{student.studentEmail}</td>
                        <td>{student.course}</td>
                        <td>Sem {student.semester}</td>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <span>{formatPercent(student.attendance)}</span>
                            {student.attendanceWarning && (
                              <span className="attendance-warn-pill" title="Attendance below 60%">
                                <AlertTriangle size={11} /> Warning
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="fw-bold">{formatScore(student.performanceScore)}</td>
                        <td>
                          <RiskBadge riskLevel={student.riskLevel} label={student.riskLabel} />
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <Link
                              to={`/students/${student.id}`}
                              className="btn btn-outline-secondary"
                              title="View details"
                            >
                              <Eye size={14} />
                            </Link>
                            <Link
                              to={`/students/${student.id}/edit`}
                              className="btn btn-outline-primary"
                              title="Edit student"
                            >
                              <Pencil size={14} />
                            </Link>
                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              title="Delete student"
                              onClick={() => setDeleteTarget(student)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="p-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2 bg-light">
              <div className="small text-muted">
                Showing <strong>{students.length}</strong> of <strong>{pageMeta.totalElements}</strong> students
              </div>
              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
                  disabled={pageMeta.first}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  <ChevronLeft size={15} /> Prev
                </button>
                <span className="small fw-medium px-2">
                  Page {pageMeta.totalPages === 0 ? 0 : page + 1} of {pageMeta.totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
                  disabled={pageMeta.last}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        show={Boolean(deleteTarget)}
        title="Delete Student Record"
        message={`Are you sure you want to permanently delete "${deleteTarget?.studentName}"? This action cannot be undone.`}
        confirmText="Delete Student"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
