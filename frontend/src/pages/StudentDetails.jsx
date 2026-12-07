import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Sparkles,
  AlertTriangle,
  Mail,
  BookOpen,
  Calendar,
  CheckCircle2,
  ListChecks,
  Lightbulb,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import studentService from '../services/studentService';
import recommendationService from '../services/recommendationService';
import { extractErrorMessage } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatScore, formatPercent, formatDateTime } from '../utils/formatters';

export default function StudentDetails() {
  const { id } = useParams();
  const location = useLocation();
  const flash = location.state?.flash;

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rec, setRec] = useState(null);
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState('');

  useEffect(() => {
    setLoading(true);
    studentService
      .getStudentById(id)
      .then(setStudent)
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load student details.')))
      .finally(() => setLoading(false));
  }, [id]);

  const handleGenerateRecommendations = async () => {
    setRecLoading(true);
    setRecError('');
    try {
      const data = await recommendationService.generateForStudent(id);
      setRec(data);
    } catch (err) {
      setRecError(extractErrorMessage(err, 'Failed to generate study recommendations.'));
    } finally {
      setRecLoading(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading student profile..." />;

  if (error || !student) {
    return (
      <div className="saas-card p-4 text-center">
        <div className="text-danger mb-2">{error || 'Student not found.'}</div>
        <Link to="/students" className="btn btn-primary btn-sm">
          Back to Students
        </Link>
      </div>
    );
  }

  const metricChartData = [
    { metric: 'Attendance (20%)', value: student.attendance, color: student.attendanceWarning ? '#d97706' : '#2563eb' },
    { metric: 'Assignments (20%)', value: student.assignmentAverage, color: '#3b82f6' },
    { metric: 'Internal Tests (30%)', value: student.internalTestAverage, color: '#6366f1' },
    { metric: 'Previous Score (30%)', value: student.previousScore, color: '#0ea5e9' },
    { metric: 'Weighted Score', value: student.performanceScore, color: '#10b981' },
  ];

  return (
    <div className="d-flex flex-column gap-4">
      {flash && <div className="alert alert-success py-2 small mb-0">{flash}</div>}

      {/* Top Action Bar */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <Link to="/students" className="btn btn-light border btn-sm d-inline-flex align-items-center gap-1">
          <ArrowLeft size={15} /> Back to Students
        </Link>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
            onClick={handleGenerateRecommendations}
            disabled={recLoading}
          >
            <Sparkles size={15} />
            <span>{recLoading ? 'Generating...' : 'Generate AI Recommendations'}</span>
          </button>
          <Link to={`/students/${student.id}/edit`} className="btn btn-primary btn-sm d-flex align-items-center gap-1">
            <Pencil size={15} />
            <span>Edit Student</span>
          </Link>
        </div>
      </div>

      {/* Attendance Warning Banner */}
      {student.attendanceWarning && (
        <div className="alert alert-warning d-flex align-items-center gap-2 mb-0" role="alert">
          <AlertTriangle size={18} className="flex-shrink-0" />
          <div>
            <strong>Attendance Warning:</strong> This student&apos;s attendance is{' '}
            <strong>{formatPercent(student.attendance)}</strong>, which is below the 60% minimum attendance alert
            threshold.
          </div>
        </div>
      )}

      {/* Profile Header & Summary Metrics */}
      <div className="saas-card p-4">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-md-7">
            <div className="d-flex align-items-center gap-2 flex-wrap mb-2">
              <h4 className="fw-bold mb-0">{student.studentName}</h4>
              <RiskBadge riskLevel={student.riskLevel} label={student.riskLabel} />
            </div>
            <div className="d-flex flex-wrap gap-3 text-muted small">
              <span className="d-flex align-items-center gap-1">
                <Mail size={14} /> {student.studentEmail}
              </span>
              <span className="d-flex align-items-center gap-1">
                <BookOpen size={14} /> {student.course} · Semester {student.semester}
              </span>
              <span className="d-flex align-items-center gap-1">
                <Calendar size={14} /> Updated {formatDateTime(student.updatedAt)}
              </span>
            </div>
          </div>

          <div className="col-12 col-md-5 text-md-end">
            <div className="text-muted small">Weighted Performance Score</div>
            <div className="fw-bold text-primary" style={{ fontSize: '2.1rem', lineHeight: 1.1 }}>
              {formatScore(student.performanceScore)}
              <span className="text-muted fw-normal" style={{ fontSize: '1rem' }}>
                {' '}
                / 100
              </span>
            </div>
          </div>
        </div>

        <hr className="my-4" />

        <div className="row g-3 text-center">
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light">
              <div className="small text-muted">Attendance (20%)</div>
              <div className="fs-5 fw-bold">{formatPercent(student.attendance)}</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light">
              <div className="small text-muted">Assignments (20%)</div>
              <div className="fs-5 fw-bold">{formatScore(student.assignmentAverage)}</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light">
              <div className="small text-muted">Internal Tests (30%)</div>
              <div className="fs-5 fw-bold">{formatScore(student.internalTestAverage)}</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light">
              <div className="small text-muted">Previous Score (30%)</div>
              <div className="fs-5 fw-bold">{formatScore(student.previousScore)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Individual Chart + Improvement Areas */}
      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="saas-card p-4 h-100">
            <h6 className="fw-semibold mb-1">Individual Performance Breakdown</h6>
            <p className="text-muted small mb-3">Comparison of academic indicators on a 0–100 scale</p>
            <div style={{ width: '100%', height: 270 }}>
              <ResponsiveContainer>
                <BarChart data={metricChartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="metric" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip />
                  <Bar dataKey="value" name="Score" radius={[6, 6, 0, 0]} maxBarSize={46}>
                    {metricChartData.map((item) => (
                      <Cell key={item.metric} fill={item.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="saas-card p-4 h-100">
            <h6 className="fw-semibold mb-1">Main Improvement Areas</h6>
            <p className="text-muted small mb-3">Automatically identified from academic indicators</p>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              {(student.improvementAreas || []).map((area, idx) => (
                <li key={idx} className="p-2 px-3 rounded-3 bg-light small d-flex align-items-start gap-2">
                  <CheckCircle2 size={15} className="text-primary mt-1 flex-shrink-0" />
                  <span>{area}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* AI Study Recommendations Panel */}
      <div className="saas-card p-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div>
            <h6 className="fw-semibold mb-0 d-flex align-items-center gap-2">
              <Sparkles size={17} className="text-primary" />
              AI-Assisted Study Recommendations
            </h6>
            <small className="text-muted">
              Only anonymized academic metrics are shared with Google Gemini; fallback rules run if AI is unavailable.
            </small>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleGenerateRecommendations}
            disabled={recLoading}
          >
            {recLoading ? 'Generating Plan...' : rec ? 'Regenerate Plan' : 'Generate Study Plan'}
          </button>
        </div>

        {recError && <div className="alert alert-danger py-2 small">{recError}</div>}

        {recLoading && <LoadingSpinner message="Generating personalized study recommendations..." />}

        {!recLoading && !rec && (
          <div className="text-center text-muted py-4 small border rounded-3 bg-light">
            Click <strong>Generate Study Plan</strong> to create tailored study suggestions and a weekly action plan.
          </div>
        )}

        {!recLoading && rec && (
          <div className="d-flex flex-column gap-3">
            <div className={`alert ${rec.aiAvailable ? 'alert-info' : 'alert-warning'} py-2 small mb-0`}>
              <strong>{rec.aiAvailable ? 'Google Gemini AI:' : 'Fallback Mode Active:'}</strong> {rec.notice}
            </div>

            <div className="p-3 rounded-3 bg-light">
              <div className="fw-semibold small text-uppercase text-muted mb-1">Performance Summary</div>
              <p className="mb-0 small">{rec.performanceSummary}</p>
            </div>

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <div className="border rounded-3 p-3 h-100">
                  <h6 className="fw-semibold small d-flex align-items-center gap-2 mb-2">
                    <Lightbulb size={15} className="text-primary" />
                    Personalized Study Recommendations
                  </h6>
                  <ul className="small mb-0 ps-3 d-flex flex-column gap-2">
                    {rec.studyRecommendations.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="border rounded-3 p-3 h-100">
                  <h6 className="fw-semibold small d-flex align-items-center gap-2 mb-2">
                    <ListChecks size={15} className="text-success" />
                    Weekly Study Action Plan
                  </h6>
                  <ul className="small mb-0 ps-3 d-flex flex-column gap-2">
                    {rec.weeklyActionPlan.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
