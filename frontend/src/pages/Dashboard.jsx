import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  TrendingUp,
  AlertOctagon,
  CalendarX2,
  ArrowRight,
  AlertTriangle,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import dashboardService from '../services/dashboardService';
import { extractErrorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import RiskBadge from '../components/RiskBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatScore, formatPercent, RISK_COLORS } from '../utils/formatters';

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardService.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading dashboard analytics..." />;
  }

  if (error) {
    return (
      <div className="saas-card p-4 text-center">
        <div className="text-danger fw-semibold mb-2">{error}</div>
        <button type="button" className="btn btn-primary btn-sm" onClick={fetchDashboard}>
          Retry
        </button>
      </div>
    );
  }

  const { summary, riskDistribution, performanceDistribution, recentStudents, highRiskStudents } = analytics;

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header action strip */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div>
          <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-2 fw-medium">
            Rule-Based Weighted Scoring &amp; Academic Risk Overview
          </span>
        </div>
        <div className="d-flex gap-2">
          <Link to="/recommendations" className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1">
            <Sparkles size={15} />
            <span>AI Study Plans</span>
          </Link>
          <Link to="/students/add" className="btn btn-primary btn-sm d-flex align-items-center gap-1">
            <UserPlus size={15} />
            <span>Add Student</span>
          </Link>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="row g-3">
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            title="Total Students"
            value={summary.totalStudents}
            subtitle={`${summary.lowRiskCount} low risk · ${summary.mediumRiskCount} medium risk`}
            icon={Users}
            iconBg="#eff6ff"
            iconColor="#2563eb"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            title="Average Performance"
            value={`${formatScore(summary.averagePerformanceScore)} / 100`}
            subtitle="Weighted composite score"
            icon={TrendingUp}
            iconBg="#ecfdf5"
            iconColor="#059669"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            title="High-Risk Students"
            value={summary.highRiskCount}
            subtitle="Score below 50 (needs support)"
            icon={AlertOctagon}
            iconBg="#fef2f2"
            iconColor="#dc2626"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            title="Attendance Warnings"
            value={summary.attendanceWarningCount}
            subtitle="Attendance strictly below 60%"
            icon={CalendarX2}
            iconBg="#fffbeb"
            iconColor="#d97706"
          />
        </div>
      </div>

      {/* Charts Row */}
      <div className="row g-3">
        <div className="col-12 col-lg-5">
          <div className="saas-card p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h6 className="fw-semibold mb-0">Student Risk Distribution</h6>
                <small className="text-muted">Grouped by academic risk category</small>
              </div>
            </div>
            {summary.totalStudents === 0 ? (
              <div className="text-center text-muted py-5 small">No students recorded yet.</div>
            ) : (
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={riskDistribution}
                      dataKey="count"
                      nameKey="label"
                      cx="50%"
                      cy="48%"
                      innerRadius={58}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {riskDistribution.map((entry) => (
                        <Cell key={entry.riskLevel} fill={RISK_COLORS[entry.riskLevel] || '#64748b'} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name, props) => [
                        `${value} students (${props.payload.percentage}%)`,
                        name,
                      ]}
                    />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <div className="saas-card p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h6 className="fw-semibold mb-0">Performance Score Distribution</h6>
                <small className="text-muted">Student count across score ranges (0 – 100)</small>
              </div>
              <Link to="/analytics" className="btn btn-link btn-sm text-decoration-none p-0 d-flex align-items-center gap-1">
                <span>Full Analytics</span>
                <ArrowRight size={14} />
              </Link>
            </div>
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={performanceDistribution} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="range" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Students" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* High-Risk Section & Recent Students */}
      <div className="row g-3">
        <div className="col-12 col-xl-7">
          <div className="saas-card overflow-hidden h-100">
            <div className="p-3 p-md-4 border-bottom d-flex justify-content-between align-items-center">
              <div>
                <h6 className="fw-semibold mb-0">Recent Students</h6>
                <small className="text-muted">Latest student records in the system</small>
              </div>
              <Link to="/students" className="btn btn-outline-secondary btn-sm">
                View All
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table saas-table mb-0">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Attendance</th>
                    <th>Score</th>
                    <th>Risk</th>
                  </tr>
                </thead>
                <tbody>
                  {recentStudents.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center text-muted py-4">
                        No student records found. Add a student to get started.
                      </td>
                    </tr>
                  ) : (
                    recentStudents.map((s) => (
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
                          <div className="fw-medium">{formatPercent(s.attendance)}</div>
                          {s.attendanceWarning && (
                            <span className="attendance-warn-pill mt-1">
                              <AlertTriangle size={11} /> Low
                            </span>
                          )}
                        </td>
                        <td className="fw-semibold">{formatScore(s.performanceScore)}</td>
                        <td>
                          <RiskBadge riskLevel={s.riskLevel} label={s.riskLabel} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-5">
          <div className="saas-card overflow-hidden h-100">
            <div className="p-3 p-md-4 border-bottom d-flex justify-content-between align-items-center">
              <div>
                <h6 className="fw-semibold mb-0 text-danger d-flex align-items-center gap-2">
                  <AlertOctagon size={17} />
                  High-Risk Students Requiring Support
                </h6>
                <small className="text-muted">Prioritized by lowest weighted score</small>
              </div>
            </div>
            <div className="p-3">
              {highRiskStudents.length === 0 ? (
                <div className="text-center text-muted py-4 small">
                  No high-risk students currently identified.
                </div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {highRiskStudents.slice(0, 5).map((s) => (
                    <div
                      key={s.id}
                      className="p-3 rounded-3 border d-flex align-items-center justify-content-between gap-2"
                      style={{ backgroundColor: '#fffafa', borderColor: '#fecaca' }}
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/students/${s.id}`}
                          className="fw-semibold text-dark text-decoration-none d-block text-truncate"
                        >
                          {s.studentName}
                        </Link>
                        <div className="small text-muted text-truncate">
                          {s.course} · Sem {s.semester} · Att: {formatPercent(s.attendance)}
                        </div>
                      </div>
                      <div className="text-end flex-shrink-0">
                        <div className="fw-bold text-danger">{formatScore(s.performanceScore)}</div>
                        <Link
                          to={`/recommendations?studentId=${s.id}`}
                          className="small text-primary text-decoration-none fw-medium"
                        >
                          Study Plan →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
