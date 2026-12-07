import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Download, Search, AlertTriangle } from 'lucide-react';
import reportService from '../services/reportService';
import { extractErrorMessage } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatScore, formatPercent } from '../utils/formatters';

export default function Reports() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [riskLevel, setRiskLevel] = useState('');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await reportService.getReportStudents({ search, riskLevel });
      setRows(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load student report.'));
    } finally {
      setLoading(false);
    }
  }, [search, riskLevel]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handleExportCsv = async () => {
    setExporting(true);
    setError('');
    try {
      await reportService.downloadCsv({ search, riskLevel });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to export CSV report.'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-3">
      <div className="saas-card p-3">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-5">
            <label className="form-label small mb-1">Search Records</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-white">
                <Search size={15} className="text-muted" />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search by name, email, or course..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-12 col-md-3">
            <label className="form-label small mb-1">Filter by Risk Category</label>
            <select
              className="form-select form-select-sm"
              value={riskLevel}
              onChange={(e) => setRiskLevel(e.target.value)}
            >
              <option value="">All Risk Levels</option>
              <option value="LOW_RISK">Low Risk</option>
              <option value="MEDIUM_RISK">Medium Risk</option>
              <option value="HIGH_RISK">High Risk</option>
            </select>
          </div>

          <div className="col-12 col-md-4 text-md-end">
            <button
              type="button"
              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
              onClick={handleExportCsv}
              disabled={exporting || rows.length === 0}
            >
              <Download size={15} />
              <span>{exporting ? 'Exporting CSV...' : `Export CSV (${rows.length} rows)`}</span>
            </button>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 small mb-0">{error}</div>}

      <div className="saas-card overflow-hidden">
        {loading ? (
          <LoadingSpinner message="Loading report records..." />
        ) : (
          <div className="table-responsive">
            <table className="table saas-table mb-0">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Course &amp; Sem</th>
                  <th>Attendance</th>
                  <th>Assignments</th>
                  <th>Internal Tests</th>
                  <th>Previous</th>
                  <th>Weighted Score</th>
                  <th>Risk Level</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center text-muted py-5">
                      No matching student records found.
                    </td>
                  </tr>
                ) : (
                  rows.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <Link to={`/students/${s.id}`} className="fw-semibold text-decoration-none text-dark">
                          {s.studentName}
                        </Link>
                        <div className="small text-muted">{s.studentEmail}</div>
                      </td>
                      <td>
                        <div>{s.course}</div>
                        <div className="small text-muted">Sem {s.semester}</div>
                      </td>
                      <td>
                        {formatPercent(s.attendance)}{' '}
                        {s.attendanceWarning && (
                          <span className="attendance-warn-pill ms-1">
                            <AlertTriangle size={11} /> &lt;60%
                          </span>
                        )}
                      </td>
                      <td>{formatScore(s.assignmentAverage)}</td>
                      <td>{formatScore(s.internalTestAverage)}</td>
                      <td>{formatScore(s.previousScore)}</td>
                      <td className="fw-bold">{formatScore(s.performanceScore)}</td>
                      <td>
                        <RiskBadge riskLevel={s.riskLevel} label={s.riskLabel} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
