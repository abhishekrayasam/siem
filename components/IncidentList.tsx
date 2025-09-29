
import React from 'react';
import type { CorrelatedIncident, AssetTags } from '../types';
import IncidentItem from './IncidentItem';
import { getAssetIdentifier } from './Dashboard';

interface IncidentListProps {
  incidents: CorrelatedIncident[];
  onSelectIncident: (incident: CorrelatedIncident) => void;
  assetTags: AssetTags;
}

const IncidentList: React.FC<IncidentListProps> = ({ incidents, onSelectIncident, assetTags }) => {
  if (incidents.length === 0) {
    return <div className="text-center p-8 bg-gray-800/50 rounded-lg"><p className="text-gray-400">No incidents match the current filters.</p></div>
  }
  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg overflow-hidden">
      <div className="grid grid-cols-8 items-center px-6 py-3 text-xs font-semibold text-gray-400 border-b border-gray-700/50 bg-gray-900/30">
        <div className="col-span-3">Incident Title & Tags</div>
        <div className="text-center">Priority</div>
        <div className="text-center">Severity</div>
        <div className="text-center">Status</div>
        <div className="text-center">Alerts</div>
        <div className="text-right">Last Activity</div>
      </div>
      <div className="divide-y divide-gray-700/50">
        {incidents.map((incident) => {
            const assetId = getAssetIdentifier(incident);
            const tags = assetId ? assetTags[assetId] : undefined;
            return (
              <IncidentItem 
                key={incident.id} 
                incident={incident} 
                onSelect={onSelectIncident}
                tags={tags} 
              />
            )
        })}
      </div>
    </div>
  );
};

export default IncidentList;
