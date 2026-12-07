import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import dashboardService from '../services/dashboardService';
import { extractErrorMessage } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatScore, RISK_COLORS } from '../utils/formatters';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardService
      .getAnalytics()
      .then(setData)
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load analytics.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading performance analytics..." />;

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  const componentChartData = [
    { name: 'Attendance', average: data.componentAverages.attendance },
    { name: 'Assignments', average: data.componentAverages.assignmentAverage },
    { name: 'Internal Tests', average: data.componentAverages.internalTestAverage },
    { name: 'Previous Score', average: data.componentAverages.previousScore },
    { name: 'Weighted Avg', average: data.summary.averagePerformanceScore },
  ];

  return (
    <div className="d-flex flex-column gap-4">
      {/* Top Metric Strip */}
      <div className="row g-3">
        <div className="col-6 col-lg-3">
          <div className="saas-card p-3">
            <div className="text-muted small">Cohort Average Score</div>
            <div className="fs-4 fw-bold text-primary">{formatScore(data.summary.averagePerformanceScore)}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="saas-card p-3">
            <div className="text-muted small">Low Risk Students</div>
            <div className="fs-4 fw-bold text-success">{data.summary.lowRiskCount}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="saas-card p-3">
            <div className="text-muted small">Medium Risk Students</div>
            <div className="fs-4 fw-bold" style={{ color: '#ea580c' }}>
              {data.summary.mediumRiskCount}
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="saas-card p-3">
            <div className="text-muted small">High Risk Students</div>
            <div className="fs-4 fw-bold text-danger">{data.summary.highRiskCount}</div>
          </div>
        </div>
      </div>

      {/* Score & Risk Distribution */}
      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="saas-card p-4 h-100">
            <h6 className="fw-semibold mb-1">Overall Score Distribution</h6>
            <p className="text-muted small mb-3">Number of students in each weighted score band</p>
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={data.performanceDistribution} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Students" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="saas-card p-4 h-100">
            <h6 className="fw-semibold mb-1">Risk Category Breakdown</h6>
            <p className="text-muted small mb-3">Proportion of cohort by academic risk tier</p>
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={data.riskDistribution}
                    dataKey="count"
                    nameKey="label"
                    cx="50%"
                    cy="48%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {data.riskDistribution.map((entry) => (
                      <Cell key={entry.riskLevel} fill={RISK_COLORS[entry.riskLevel] || '#64748b'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val, name, props) => [`${val} (${props.payload.percentage}%)`, name]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Course Comparison & Attendance Overview */}
      <div className="row g-3">
        <div className="col-12 col-lg-6">
          <div className="saas-card p-4 h-100">
            <h6 className="fw-semibold mb-1">Course-Wise Average Performance vs Attendance</h6>
            <p className="text-muted small mb-3">Comparison across enrolled courses</p>
            <div style={{ width: '100%', height: 290 }}>
              <ResponsiveContainer>
                <BarChart data={data.courseAverages} margin={{ top: 10, right: 16, left: -12, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="course" tick={{ fontSize: 11 }} interval={0} angle={-12} textAnchor="end" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="averageScore" name="Avg Score" fill="#2563eb" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="averageAttendance" name="Avg Attendance %" fill="#0ea5e9" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="saas-card p-4 h-100">
            <h6 className="fw-semibold mb-1">Attendance Overview</h6>
            <p className="text-muted small mb-3">Distribution of student attendance brackets</p>
            <div style={{ width: '100%', height: 290 }}>
              <ResponsiveContainer>
                <BarChart data={data.attendanceDistribution} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Students" radius={[6, 6, 0, 0]} maxBarSize={52}>
                    {data.attendanceDistribution.map((entry, idx) => (
                      <Cell key={entry.range} fill={idx === 0 ? '#dc2626' : idx === 1 ? '#f59e0b' : '#10b981'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Academic Component Comparison */}
      <div className="saas-card p-4">
        <h6 className="fw-semibold mb-1">Academic Indicator Averages Across All Students</h6>
        <p className="text-muted small mb-3">Cohort mean for each scoring factor</p>
        <div style={{ width: '100%', height: 260 }}>
          <ResponsiveContainer>
            <BarChart data={componentChartData} margin={{ top: 10, right: 20, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="average" name="Cohort Average" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={56} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
