
import React from 'react';
import type { CorrelatedIncident, AssetTag } from '../types';
import { TagImportance, IncidentStatus, Priority } from '../types';
import { Badge } from './common/Badge';
import { formatDistanceToNow } from 'date-fns';
import { TagIcon } from './icons';

interface IncidentItemProps {
  incident: CorrelatedIncident;
  onSelect: (incident: CorrelatedIncident) => void;
  tags?: AssetTag[];
}

const tagImportanceStyles: Record<TagImportance, string> = {
  [TagImportance.Low]: 'bg-sky-600/30 text-sky-300 border-sky-500/40',
  [TagImportance.Medium]: 'bg-yellow-600/30 text-yellow-300 border-yellow-500/40',
  [TagImportance.High]: 'bg-amber-600/30 text-amber-300 border-amber-500/40',
  [TagImportance.Critical]: 'bg-red-600/30 text-red-300 border-red-500/40',
};

const statusStyles: Record<IncidentStatus, string> = {
  [IncidentStatus.Open]: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  [IncidentStatus.Investigating]: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  [IncidentStatus.Resolved]: 'bg-green-500/20 text-green-300 border-green-500/30',
  [IncidentStatus.Closed]: 'bg-gray-500/20 text-gray-400 border-gray-600/30',
};

const priorityStyles: Record<Priority, string> = {
  [Priority.Low]: 'bg-gray-500/20 text-gray-300 border-gray-600/30',
  [Priority.Medium]: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  [Priority.High]: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  [Priority.Critical]: 'bg-red-500/20 text-red-300 border-red-500/30',
};

const priorityBorderStyles: Record<Priority, string> = {
    [Priority.Low]: 'border-l-transparent hover:border-l-gray-600',
    [Priority.Medium]: 'border-l-yellow-500',
    [Priority.High]: 'border-l-orange-500',
    [Priority.Critical]: 'border-l-red-500',
};


const IncidentItem: React.FC<IncidentItemProps> = ({ incident, onSelect, tags }) => {
  const { highestSeverity, alerts, endTime, aiSummary, status, priority } = incident;

  const borderClass = priority ? priorityBorderStyles[priority] : 'border-l-transparent';

  return (
    <div 
      onClick={() => onSelect(incident)}
      className={`grid grid-cols-8 items-center px-6 py-4 cursor-pointer hover:bg-gray-700/50 transition-colors border-l-4 ${borderClass}`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(incident)}
      aria-label={`Select incident: ${aiSummary?.incidentTitle || 'Analyzing incident...'}`}
    >
      <div className="col-span-3 pr-4">
        <p className="font-medium text-white truncate">{aiSummary?.incidentTitle || 'Analyzing incident...'}</p>
        <p className="text-xs text-gray-400 truncate">{Object.entries(incident.correlationKeys).map(([k,v]) => `${k}: ${v}`).join(', ')}</p>
        {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2" aria-label="Asset Tags">
                {tags.map(tag => (
                    <span 
                      key={tag.name} 
                      className={`px-2 py-0.5 text-xs font-medium rounded-full border flex items-center gap-1 ${tagImportanceStyles[tag.importance]}`}
                    >
                        <TagIcon className="h-3 w-3" />
                        {tag.name}
                    </span>
                ))}
            </div>
        )}
      </div>
       <div className="text-center">
        {priority && (
            <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${priorityStyles[priority]}`}>
                {priority}
            </span>
        )}
      </div>
      <div className="text-center">
        <Badge severity={highestSeverity} />
      </div>
      <div className="text-center">
        <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${statusStyles[status]}`}>
            {status}
        </span>
      </div>
      <div className="text-center">
        <span className="text-sm font-semibold text-gray-300">{alerts.length}</span>
      </div>
      <div className="text-right">
        <span className="text-sm text-gray-400">{formatDistanceToNow(new Date(endTime), { addSuffix: true })}</span>
      </div>
    </div>
  );
};

export default IncidentItem;
