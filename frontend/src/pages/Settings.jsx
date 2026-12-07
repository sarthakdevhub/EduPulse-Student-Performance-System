import React, { useEffect, useState } from 'react';
import { Sliders, Sparkles, Shield, Info } from 'lucide-react';
import dashboardService from '../services/dashboardService';
import { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Settings() {
  const { user } = useAuth();
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardService
      .getScoringConfig()
      .then(setConfig)
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load configuration.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading system configuration..." />;

  return (
    <div className="row g-4">
      {error && (
        <div className="col-12">
          <div className="alert alert-danger py-2 small">{error}</div>
        </div>
      )}

      <div className="col-12 col-lg-6">
        <div className="saas-card p-4 h-100">
          <h6 className="fw-semibold d-flex align-items-center gap-2 mb-3">
            <Sliders size={18} className="text-primary" />
            Weighted Scoring &amp; Risk Thresholds
          </h6>
          <p className="text-muted small mb-3">
            Configured centrally in the Spring Boot backend (<code>application.properties</code>). Scores are calculated
            deterministically using weighted rules—not a custom-trained ML model.
          </p>

          {config && (
            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <tbody>
                  <tr>
                    <td className="text-muted">Attendance Weight</td>
                    <td className="fw-semibold text-end">{(config.attendanceWeight * 100).toFixed(0)}%</td>
                  </tr>
                  <tr>
                    <td className="text-muted">Assignment Average Weight</td>
                    <td className="fw-semibold text-end">{(config.assignmentWeight * 100).toFixed(0)}%</td>
                  </tr>
                  <tr>
                    <td className="text-muted">Internal Test Average Weight</td>
                    <td className="fw-semibold text-end">{(config.internalTestWeight * 100).toFixed(0)}%</td>
                  </tr>
                  <tr>
                    <td className="text-muted">Previous Academic Score Weight</td>
                    <td className="fw-semibold text-end">{(config.previousScoreWeight * 100).toFixed(0)}%</td>
                  </tr>
                  <tr>
                    <td className="text-muted">Low Risk Threshold</td>
                    <td className="fw-semibold text-success text-end">&ge; {config.lowRiskMin}</td>
                  </tr>
                  <tr>
                    <td className="text-muted">Medium Risk Threshold</td>
                    <td className="fw-semibold text-end" style={{ color: '#ea580c' }}>
                      {config.mediumRiskMin} – {(config.lowRiskMin - 0.01).toFixed(2)}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-muted">High Risk Threshold</td>
                    <td className="fw-semibold text-danger text-end">&lt; {config.mediumRiskMin}</td>
                  </tr>
                  <tr>
                    <td className="text-muted">Attendance Warning Threshold</td>
                    <td className="fw-semibold text-warning text-end">&lt; {config.attendanceWarningBelow}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="col-12 col-lg-6">
        <div className="d-flex flex-column gap-4 h-100">
          <div className="saas-card p-4">
            <h6 className="fw-semibold d-flex align-items-center gap-2 mb-3">
              <Sparkles size={18} className="text-primary" />
              Google Gemini AI Integration Status
            </h6>
            {config && (
              <div className="d-flex flex-column gap-2 small">
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Configured Model:</span>
                  <code>{config.geminiModel}</code>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-muted">API Key Status:</span>
                  {config.geminiConfigured ? (
                    <span className="badge bg-success-subtle text-success">Configured on Backend</span>
                  ) : (
                    <span className="badge bg-warning-subtle text-warning-emphasis">
                      Not Configured (Using Java Fallback)
                    </span>
                  )}
                </div>
                <div className="alert alert-light border mt-2 mb-0 small d-flex align-items-start gap-2">
                  <Info size={15} className="text-primary mt-1 flex-shrink-0" />
                  <span>
                    Set <code>GEMINI_API_KEY</code> and optional <code>GEMINI_MODEL</code> as backend environment
                    variables and restart Spring Boot to enable live Gemini recommendations. API keys are never stored
                    in React.
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="saas-card p-4">
            <h6 className="fw-semibold d-flex align-items-center gap-2 mb-3">
              <Shield size={18} className="text-primary" />
              Signed-In Account
            </h6>
            <div className="small d-flex flex-column gap-2">
              <div className="d-flex justify-content-between">
                <span className="text-muted">Username:</span>
                <span className="fw-semibold">{user?.username}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted">Role:</span>
                <span className="badge bg-primary-subtle text-primary">{user?.role}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted">Authentication:</span>
                <span>JWT Bearer Token + BCrypt</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
