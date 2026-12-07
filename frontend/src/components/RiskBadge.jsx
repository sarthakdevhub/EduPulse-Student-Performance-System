import React from 'react';
import { CheckCircle2, AlertTriangle, AlertOctagon } from 'lucide-react';

export default function RiskBadge({ riskLevel, label }) {
  if (riskLevel === 'LOW_RISK') {
    return (
      <span className="risk-badge risk-badge-low">
        <CheckCircle2 size={13} />
        {label || 'Low Risk'}
      </span>
    );
  }
  if (riskLevel === 'MEDIUM_RISK') {
    return (
      <span className="risk-badge risk-badge-medium">
        <AlertTriangle size={13} />
        {label || 'Medium Risk'}
      </span>
    );
  }
  return (
    <span className="risk-badge risk-badge-high">
      <AlertOctagon size={13} />
      {label || 'High Risk'}
    </span>
  );
}
