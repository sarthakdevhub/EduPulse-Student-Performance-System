import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, iconBg = '#eff6ff', iconColor = '#2563eb' }) {
  return (
    <div className="saas-card saas-card-hover p-3 h-100">
      <div className="d-flex align-items-start justify-content-between gap-2">
        <div>
          <div className="text-muted small fw-medium mb-1">{title}</div>
          <div className="fw-bold" style={{ fontSize: '1.65rem', lineHeight: 1.2 }}>
            {value}
          </div>
          {subtitle && (
            <div className="text-muted mt-1" style={{ fontSize: '0.78rem' }}>
              {subtitle}
            </div>
          )}
        </div>
        {Icon && (
          <div className="stat-icon-box" style={{ backgroundColor: iconBg, color: iconColor }}>
            <Icon size={22} />
          </div>
        )}
      </div>
    </div>
  );
}
