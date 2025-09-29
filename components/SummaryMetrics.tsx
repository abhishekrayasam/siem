
import React from 'react';
import { BellAlertIcon, ExclamationTriangleIcon, FireIcon, ShieldExclamationIcon } from './icons';

interface SummaryMetricsProps {
  metrics: {
    totalIncidents: number;
    highRisk: number;
    criticalRisk: number;
    totalAlerts: number;
  };
}

const MetricCard: React.FC<{ title: string; value: number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
  <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-lg border border-gray-700/50 flex items-center space-x-4 transition-all hover:bg-gray-700/50 hover:border-cyan-400/50">
    <div className={`p-3 rounded-full ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-gray-400 text-sm">{title}</p>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  </div>
);

const SummaryMetrics: React.FC<SummaryMetricsProps> = ({ metrics }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <MetricCard title="Total Correlated Alerts" value={metrics.totalAlerts} icon={<BellAlertIcon className="h-6 w-6 text-white"/>} color="bg-blue-500/50" />
      <MetricCard title="Active Incidents" value={metrics.totalIncidents} icon={<ShieldExclamationIcon className="h-6 w-6 text-white"/>} color="bg-indigo-500/50" />
      <MetricCard title="High-Severity Incidents" value={metrics.highRisk} icon={<ExclamationTriangleIcon className="h-6 w-6 text-white"/>} color="bg-amber-500/50" />
      <MetricCard title="Critical Incidents" value={metrics.criticalRisk} icon={<FireIcon className="h-6 w-6 text-white"/>} color="bg-red-500/50" />
    </div>
  );
};

export default SummaryMetrics;
