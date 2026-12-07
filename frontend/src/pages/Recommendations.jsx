import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles, AlertTriangle, CheckCircle2, Lightbulb, ListChecks, ShieldCheck } from 'lucide-react';
import studentService from '../services/studentService';
import recommendationService from '../services/recommendationService';
import { extractErrorMessage } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatScore } from '../utils/formatters';

export default function Recommendations() {
  const [searchParams] = useSearchParams();
  const initialStudentId = searchParams.get('studentId') || '';

  const [students, setStudents] = useState([]);
  const [selectedId, setSelectedId] = useState(initialStudentId);
  const [loadingList, setLoadingList] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    studentService
      .getAllStudents()
      .then((list) => {
        setStudents(list);
        if (!initialStudentId && list.length > 0) {
          setSelectedId(String(list[0].id));
        }
      })
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load students list.')))
      .finally(() => setLoadingList(false));
  }, [initialStudentId]);

  const handleGenerate = async (e) => {
    e?.preventDefault();
    if (!selectedId) return;
    setGenerating(true);
    setError('');
    try {
      const data = await recommendationService.generateForStudent(selectedId);
      setResult(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to generate recommendations.'));
    } finally {
      setGenerating(false);
    }
  };

  if (loadingList) return <LoadingSpinner message="Loading students..." />;

  return (
    <div className="d-flex flex-column gap-4">
      {/* Selector Card */}
      <div className="saas-card p-4">
        <div className="d-flex align-items-center gap-2 mb-2">
          <Sparkles size={20} className="text-primary" />
          <h5 className="fw-semibold mb-0">AI Study Recommendation Assistant</h5>
        </div>
        <p className="text-muted small mb-3">
          Select a student to generate personalized study recommendations and a weekly action plan. Only anonymized
          academic scores are sent to Google Gemini—never names or emails. If the AI API is unavailable, a Java
          rule-based fallback plan is generated automatically.
        </p>

        <form onSubmit={handleGenerate} className="row g-2 align-items-end">
          <div className="col-12 col-md-8">
            <label className="form-label small mb-1">Select Student</label>
            <select
              className="form-select"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              <option value="">-- Choose a student --</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.studentName} — {s.course} (Score: {formatScore(s.performanceScore)} | {s.riskLabel})
                </option>
              ))}
            </select>
          </div>
          <div className="col-12 col-md-4">
            <button
              type="submit"
              className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
              disabled={!selectedId || generating}
            >
              <Sparkles size={16} />
              <span>{generating ? 'Generating Plan...' : 'Generate Recommendations'}</span>
            </button>
          </div>
        </form>

        <div className="mt-3 d-flex align-items-center gap-2 text-muted" style={{ fontSize: '0.78rem' }}>
          <ShieldCheck size={14} className="text-success" />
          <span>Privacy-first design: Student names and email addresses are never transmitted to external AI APIs.</span>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 small mb-0">{error}</div>}

      {generating && <LoadingSpinner message="Generating personalized study guidance..." />}

      {!generating && result && (
        <div className="d-flex flex-column gap-3">
          {/* Source / Fallback Banner */}
          <div
            className={`alert ${result.aiAvailable ? 'alert-info' : 'alert-warning'} d-flex align-items-start gap-2 mb-0`}
          >
            {result.aiAvailable ? (
              <Sparkles size={18} className="mt-1 flex-shrink-0" />
            ) : (
              <AlertTriangle size={18} className="mt-1 flex-shrink-0" />
            )}
            <div className="small">
              <strong>
                {result.aiAvailable
                  ? 'Generated via Google Gemini AI'
                  : 'AI API Unavailable — Showing Fallback Recommendations'}
              </strong>
              <div>{result.notice}</div>
            </div>
          </div>

          {/* Student Summary Banner */}
          <div className="saas-card p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h5 className="fw-bold mb-1">{result.studentName}</h5>
                <div className="text-muted small">
                  {result.course} · Semester {result.semester}
                </div>
              </div>
              <div className="d-flex align-items-center gap-3">
                <div className="text-end">
                  <div className="small text-muted">Weighted Score</div>
                  <div className="fs-4 fw-bold text-primary">{formatScore(result.performanceScore)}</div>
                </div>
                <RiskBadge riskLevel={result.riskLevel} label={result.riskLabel} />
              </div>
            </div>

            {result.attendanceWarning && (
              <div className="alert alert-warning py-2 small d-flex align-items-center gap-2 mb-3">
                <AlertTriangle size={15} />
                <span>Attendance warning active (below 60%).</span>
              </div>
            )}

            <div className="p-3 rounded-3 bg-light">
              <div className="small fw-semibold text-uppercase text-muted mb-1">Performance Summary</div>
              <p className="mb-0">{result.performanceSummary}</p>
            </div>
          </div>

          {/* Improvement Areas, Study Suggestions, Weekly Plan */}
          <div className="row g-3">
            <div className="col-12 col-lg-4">
              <div className="saas-card p-4 h-100">
                <h6 className="fw-semibold d-flex align-items-center gap-2 mb-3">
                  <CheckCircle2 size={17} className="text-warning" />
                  Main Improvement Areas
                </h6>
                <ul className="list-unstyled d-flex flex-column gap-2 mb-0 small">
                  {result.improvementAreas.map((area, i) => (
                    <li key={i} className="p-2 px-3 rounded-3 bg-light">
                      {area}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="saas-card p-4 h-100">
                <h6 className="fw-semibold d-flex align-items-center gap-2 mb-3">
                  <Lightbulb size={17} className="text-primary" />
                  Study Recommendations
                </h6>
                <ul className="d-flex flex-column gap-2 mb-0 ps-3 small">
                  {result.studyRecommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="saas-card p-4 h-100">
                <h6 className="fw-semibold d-flex align-items-center gap-2 mb-3">
                  <ListChecks size={17} className="text-success" />
                  Weekly Study Action Plan
                </h6>
                <ul className="d-flex flex-column gap-2 mb-0 ps-3 small">
                  {result.weeklyActionPlan.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
