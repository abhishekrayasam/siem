
import React, { useState } from 'react';
import type { CorrelatedIncident, SecurityAlert, AssetTags, AssetIdentifier, AssetTag, IncidentStatus, SoarAction, SoarActionStatus } from '../types';
import { TagImportance, IncidentStatus as IncidentStatusEnum, Role } from '../types';
import { Badge } from './common/Badge';
import { format } from 'date-fns';
import { XMarkIcon, LightBulbIcon, ShieldExclamationIcon, ListBulletIcon, ArrowRightIcon, TagIcon, PlusCircleIcon, UserIcon, UsersIcon } from './icons';
import { LoadingSpinner } from './common/LoadingSpinner';
import { getAssetIdentifier } from './Dashboard';
import SoarActions from './SoarActions';
import { useAuth } from '../hooks/useAuth';

interface IncidentDetailModalProps {
  incident: CorrelatedIncident;
  onClose: () => void;
  assetTags: AssetTags;
  onUpdateTags: (assetId: AssetIdentifier, newTags: AssetTag[]) => void;
  onUpdateStatus: (incidentId: string, newStatus: IncidentStatus) => void;
}

const AlertCard: React.FC<{ alert: SecurityAlert }> = ({ alert }) => (
    <div className="p-3 bg-gray-800 rounded-md border border-gray-700">
        <div className="flex justify-between items-start">
            <div>
                <p className="font-semibold text-sm text-cyan-300">{alert.source}</p>
                <p className="text-xs text-gray-400">{format(new Date(alert.timestamp), "MMM d, yyyy HH:mm:ss")}</p>
            </div>
            <Badge severity={alert.severity} />
        </div>
        <p className="mt-2 text-sm text-gray-300">{alert.description}</p>
        {(alert.user_id || (alert.user_groups && alert.user_groups.length > 0)) && (
            <div className="mt-2 pt-2 border-t border-gray-700/50 text-xs text-gray-400 flex flex-wrap items-center gap-x-4 gap-y-1">
                {alert.user_id && (
                    <div className="flex items-center gap-1.5">
                        <UserIcon className="h-3.5 w-3.5" />
                        <span className="font-mono">{alert.user_id}</span>
                    </div>
                )}
                {alert.user_groups && alert.user_groups.length > 0 && (
                     <div className="flex items-center gap-1.5">
                        <UsersIcon className="h-3.5 w-3.5" />
                        <span>{alert.user_groups.join(', ')}</span>
                    </div>
                )}
            </div>
        )}
    </div>
);

const tagImportanceStyles: Record<TagImportance, string> = {
  [TagImportance.Low]: 'bg-sky-600/30 text-sky-300 border-sky-500/40',
  [TagImportance.Medium]: 'bg-yellow-600/30 text-yellow-300 border-yellow-500/40',
  [TagImportance.High]: 'bg-amber-600/30 text-amber-300 border-amber-500/40',
  [TagImportance.Critical]: 'bg-red-600/30 text-red-300 border-red-500/40',
};

const tagImportanceRingStyles: Record<TagImportance, string> = {
    [TagImportance.Low]: 'ring-sky-500/70',
    [TagImportance.Medium]: 'ring-yellow-500/70',
    [TagImportance.High]: 'ring-amber-500/70',
    [TagImportance.Critical]: 'ring-red-500/70',
};

const AssetTagManager: React.FC<{incident: CorrelatedIncident, assetTags: AssetTags, onUpdateTags: IncidentDetailModalProps['onUpdateTags'], isReadOnly: boolean}> = ({incident, assetTags, onUpdateTags, isReadOnly}) => {
    const assetId = getAssetIdentifier(incident);
    if (!assetId) return null;

    const currentTags = assetTags[assetId] || [];
    const [newTagName, setNewTagName] = useState('');
    const [newTagImportance, setNewTagImportance] = useState<TagImportance>(TagImportance.Medium);

    const handleAddTag = (e: React.FormEvent) => {
        e.preventDefault();
        if (isReadOnly || !newTagName.trim() || currentTags.some(tag => tag.name.toLowerCase() === newTagName.trim().toLowerCase())) {
          return;
        }
        const newTag: AssetTag = { name: newTagName.trim(), importance: newTagImportance };
        onUpdateTags(assetId, [...currentTags, newTag]);
        setNewTagName('');
        setNewTagImportance(TagImportance.Medium);
    };
    
    const handleRemoveTag = (tagToRemove: AssetTag) => {
        if (isReadOnly) return;
        onUpdateTags(assetId, currentTags.filter(tag => tag.name !== tagToRemove.name));
    };

    return (
        <div className="mt-6 bg-gray-800/50 p-4 rounded-lg border border-gray-700">
            <h4 className="font-semibold text-gray-200 mb-3 flex items-center space-x-2">
                <TagIcon className="h-5 w-5 text-gray-400" />
                <span>Asset Tags for <code className="bg-gray-700 text-cyan-300 px-1.5 py-1 rounded-md text-sm">{assetId}</code></span>
            </h4>
            {currentTags.length > 0 && (
              <div className="flex flex-wrap gap-2 items-center mb-4">
                  {currentTags.map(tag => (
                      <span key={tag.name} className={`flex items-center gap-1.5 text-sm pl-3 pr-2 py-1 rounded-full border ${tagImportanceStyles[tag.importance]}`}>
                          {tag.name}
                          <button onClick={() => handleRemoveTag(tag)} className="text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed" disabled={isReadOnly}>
                              <XMarkIcon className="h-4 w-4" />
                          </button>
                      </span>
                  ))}
              </div>
            )}
            {!isReadOnly && (
              <form onSubmit={handleAddTag} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    placeholder="Add new tag..."
                    className="bg-gray-700 border border-gray-600 rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none flex-grow"
                    disabled={isReadOnly}
                  />
                  <div className="relative">
                    <select
                      value={newTagImportance}
                      onChange={(e) => setNewTagImportance(e.target.value as TagImportance)}
                      className={`appearance-none bg-gray-700 border border-gray-600 rounded-md pl-3 pr-8 py-1.5 text-sm focus:ring-2 focus:outline-none transition-all ${tagImportanceRingStyles[newTagImportance]} ${tagImportanceStyles[newTagImportance]}`}
                      disabled={isReadOnly}
                    >
                        {Object.values(TagImportance).map(level => (
                            <option key={level} value={level} className="bg-gray-800 text-white font-semibold">{level}</option>
                        ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                  </div>
                  <button type="submit" className="bg-cyan-600 hover:bg-cyan-500 p-2 rounded-md disabled:bg-gray-600 disabled:cursor-not-allowed" aria-label="Add Tag" disabled={isReadOnly}>
                      <PlusCircleIcon className="h-5 w-5 text-white" />
                  </button>
              </form>
            )}
        </div>
    );
};

const IncidentDetailModal: React.FC<IncidentDetailModalProps> = ({ incident, onClose, assetTags, onUpdateTags, onUpdateStatus }) => {
  const { currentUser } = useAuth();
  const isReadOnly = currentUser?.role !== Role.Admin;

  const sortedAlerts = [...incident.alerts].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const [currentSoarActions, setCurrentSoarActions] = useState<SoarAction[]>(incident.soarActions || []);

  const handleActionStatusChange = (actionId: string, newStatus: SoarActionStatus) => {
    setCurrentSoarActions(prevActions => 
      prevActions.map(action => 
        action.id === actionId ? { ...action, status: newStatus } : action
      )
    );
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as IncidentStatus;
    onUpdateStatus(incident.id, newStatus);
  };

  const statusStyles: Record<IncidentStatus, string> = {
      [IncidentStatusEnum.Open]: 'bg-blue-500/20 text-blue-300 border-blue-500/30 ring-blue-500/70',
      [IncidentStatusEnum.Investigating]: 'bg-purple-500/20 text-purple-300 border-purple-500/30 ring-purple-500/70',
      [IncidentStatusEnum.Resolved]: 'bg-green-500/20 text-green-300 border-green-500/30 ring-green-500/70',
      [IncidentStatusEnum.Closed]: 'bg-gray-500/20 text-gray-400 border-gray-600/30 ring-gray-600/70',
  };


  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in" role="dialog" aria-modal="true">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <header className="flex justify-between items-center p-4 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <ShieldExclamationIcon className="h-6 w-6 text-red-400" />
            <h2 className="text-xl font-bold text-white">Incident Details</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
                <select
                    value={incident.status}
                    onChange={handleStatusChange}
                    className={`appearance-none rounded-md pl-3 pr-8 py-1.5 text-sm font-semibold focus:ring-2 focus:outline-none transition-all border ${statusStyles[incident.status]} disabled:opacity-70 disabled:cursor-not-allowed`}
                    aria-label="Update incident status"
                    disabled={isReadOnly}
                >
                    {Object.values(IncidentStatusEnum).map(status => (
                        <option key={status} value={status} className="bg-gray-800 text-white font-semibold">{status}</option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors" aria-label="Close modal">
                <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
        </header>

        <div className="p-6 overflow-y-auto">
          {incident.aiSummary ? (
            <div>
                <h3 className="font-semibold text-lg text-white mb-1">{incident.aiSummary.incidentTitle}</h3>
                <div className="flex items-center space-x-4 mb-6 text-sm text-gray-400">
                    <span>Severity: <Badge severity={incident.highestSeverity} /></span>
                    <span>Alerts: <span className="font-mono bg-gray-700 px-2 py-0.5 rounded">{incident.alerts.length}</span></span>
                </div>

                <div className="bg-gray-800/50 p-4 rounded-lg border border-cyan-500/30 mb-6">
                    <div className="flex items-start space-x-3">
                        <LightBulbIcon className="h-6 w-6 text-cyan-400 flex-shrink-0 mt-1"/>
                        <div>
                            <h4 className="font-semibold text-cyan-300">AI-Powered Summary</h4>
                            <p className="text-gray-300 mt-1">{incident.aiSummary.summary}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                        <h4 className="font-semibold text-amber-300 mb-2">Potential Impact</h4>
                        <p className="text-gray-300">{incident.aiSummary.potentialImpact}</p>
                    </div>
                    <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                        <h4 className="font-semibold text-green-300 mb-2">Recommended Actions</h4>
                        <ul className="space-y-2 text-gray-300">
                            {incident.aiSummary.recommendedActions.map((action, index) => (
                                <li key={index} className="flex items-start">
                                    <ArrowRightIcon className="h-4 w-4 text-green-400 mr-2 mt-1 flex-shrink-0" />
                                    <span>{action}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center">
                <LoadingSpinner />
                <p className="mt-4 text-gray-400">AI is analyzing the incident...</p>
            </div>
          )}

          <SoarActions actions={currentSoarActions} onActionStatusChange={handleActionStatusChange} isReadOnly={isReadOnly} />

          <AssetTagManager incident={incident} assetTags={assetTags} onUpdateTags={onUpdateTags} isReadOnly={isReadOnly}/>

          <div className="mt-8">
            <div className="flex items-center space-x-2 mb-4">
              <ListBulletIcon className="h-5 w-5 text-gray-400" />
              <h4 className="font-semibold text-gray-200">Correlated Alerts Timeline</h4>
            </div>
            <div className="space-y-3">
              {sortedAlerts.map(alert => <AlertCard key={alert.id} alert={alert} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncidentDetailModal;
