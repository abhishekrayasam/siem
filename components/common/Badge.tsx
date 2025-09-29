
import React from 'react';
import { Severity } from '../../types';

interface BadgeProps {
  severity: Severity;
}

const severityStyles: Record<Severity, string> = {
  [Severity.Low]: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  [Severity.Medium]: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  [Severity.High]: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  [Severity.Critical]: 'bg-red-500/20 text-red-300 border-red-500/30',
};

export const Badge: React.FC<BadgeProps> = ({ severity }) => {
  return (
    <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${severityStyles[severity]}`}>
      {severity}
    </span>
  );
};
