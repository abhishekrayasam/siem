

import React, { useState, useMemo } from 'react';
import Header from './Header';
import SummaryMetrics from './SummaryMetrics';
import IncidentList from './IncidentList';
import IncidentDetailModal from './IncidentDetailModal';
import FilterControls from './FilterControls';
import CopilotModal from './CopilotModal';
import { useSecurityData } from '../hooks/useSecurityData';
// FIX: Moved IncidentStatus to a value import as it is used as a value (e.g., IncidentStatus.Open).
import type { CorrelatedIncident, AssetTags, AssetIdentifier, AssetTag, SecurityAlert } from '../types';
import { Severity, TagImportance, Role, IncidentStatus } from '../types';
import { LoadingSpinner } from './common/LoadingSpinner';
import { ChatBubbleLeftRightIcon, DocumentPlusIcon } from './icons';
import { useAuth } from '../hooks/useAuth';
import ImportLogsModal from './ImportLogsModal';
import { generateIncidentSummary } from '../services/geminiService';
import { v4 as uuidv4 } from 'uuid';
import { calculateIncidentPriority } from '../services/prioritizationService';


export const getAssetIdentifier = (incident: CorrelatedIncident): AssetIdentifier | null => {
    const keys = Object.keys(incident.correlationKeys);
    if (keys.length > 0) {
        const key = keys[0];
        const value = incident.correlationKeys[key];
        return `${key}:${value}`;
    }
    return null;
}

const Dashboard: React.FC = () => {
  const { incidents, isLoading, error, setIncidents, addIncidents } = useSecurityData();
  const [selectedIncident, setSelectedIncident] = useState<CorrelatedIncident | null>(null);
  const { currentUser } = useAuth();

  // State for new features
  const [searchTerm, setSearchTerm] = useState('');
  const [useRegex, setUseRegex] = useState(false);
  const [severityFilters, setSeverityFilters] = useState<Set<Severity>>(new Set());
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isImportLogOpen, setIsImportLogOpen] = useState(false);
  const [assetTags, setAssetTags] = useState<AssetTags>({
    'device_id:dev-workstation-05': [
        { name: 'CXO-Device', importance: TagImportance.Critical },
        { name: 'Critical Asset', importance: TagImportance.Critical },
    ],
    'destination_ip:10.0.0.50': [
        { name: 'High-Value Application Server', importance: TagImportance.High },
        { name: 'Production DB', importance: TagImportance.High },
    ],
    'source_ip:54.123.45.67': [
        { name: 'External Partner IP', importance: TagImportance.Medium },
    ],
  });

  const metrics = useMemo(() => {
    const totalIncidents = incidents.length;
    const highRisk = incidents.filter(inc => inc.highestSeverity === 'High' || inc.highestSeverity === 'Critical').length;
    const criticalRisk = incidents.filter(inc => inc.highestSeverity === 'Critical').length;
    const totalAlerts = incidents.reduce((acc, curr) => acc + curr.alerts.length, 0);
    return { totalIncidents, highRisk, criticalRisk, totalAlerts };
  }, [incidents]);

  const prioritizedAndSortedIncidents = useMemo(() => {
    if (!incidents) return [];
    
    const withPriority = incidents.map(incident => {
      const assetId = getAssetIdentifier(incident);
      const tags = assetId ? assetTags[assetId] : [];
      const { priority, score } = calculateIncidentPriority(incident, tags);
      return {
        ...incident,
        priority: priority,
        priorityScore: score,
      };
    });

    // Sort by priority score (desc), then by end time (desc)
    return withPriority.sort((a, b) => {
      if (b.priorityScore && a.priorityScore && b.priorityScore !== a.priorityScore) {
        return b.priorityScore - a.priorityScore;
      }
      return new Date(b.endTime).getTime() - new Date(a.endTime).getTime();
    });
  }, [incidents, assetTags]);
  
  const filteredIncidents = useMemo(() => {
    let filtered = prioritizedAndSortedIncidents;

    if (severityFilters.size > 0) {
        filtered = filtered.filter(inc => severityFilters.has(inc.highestSeverity));
    }

    if (searchTerm.trim() !== '') {
        try {
            const regex = useRegex ? new RegExp(searchTerm, 'i') : null;
            filtered = filtered.filter(inc => {
                const searchCorpus = [
                    inc.aiSummary?.incidentTitle || '',
                    inc.aiSummary?.summary || '',
                    Object.entries(inc.correlationKeys).map(([k, v]) => `${k}: ${v}`).join(' ')
                ].join(' ');

                if (regex) {
                    return regex.test(searchCorpus);
                }
                return searchCorpus.toLowerCase().includes(searchTerm.toLowerCase());
            });
        } catch (e) {
            console.error("Invalid Regex:", e);
            // In a real app, we'd show a UI error here
            return incidents; // Return original list on regex error
        }
    }

    return filtered;
  }, [prioritizedAndSortedIncidents, searchTerm, useRegex, severityFilters]);


  const handleSelectIncident = (incident: CorrelatedIncident) => {
    setSelectedIncident(incident);
  };

  const handleCloseModal = () => {
    setSelectedIncident(null);
  };
  
  const handleUpdateTags = (assetId: AssetIdentifier, newTags: AssetTag[]) => {
    setAssetTags(prev => ({ ...prev, [assetId]: newTags.filter(t => t.name.trim() !== '') }));
  };

  const handleUpdateIncidentStatus = (incidentId: string, newStatus: IncidentStatus) => {
    setIncidents(prevIncidents => 
      prevIncidents.map(inc => 
        inc.id === incidentId ? { ...inc, status: newStatus } : inc
      )
    );
    // Also update the selected incident if it's the one being changed
    if (selectedIncident && selectedIncident.id === incidentId) {
        setSelectedIncident(prev => prev ? { ...prev, status: newStatus } : null);
    }
  };

  const handleImportComplete = async (newAlerts: SecurityAlert[]) => {
    if (newAlerts.length === 0) {
      setIsImportLogOpen(false);
      return;
    }

    // Treat all imported alerts as one new incident
    const severityOrder: Severity[] = [Severity.Low, Severity.Medium, Severity.High, Severity.Critical];
    const highestSeverity = newAlerts.reduce((max, alert) => {
        return severityOrder.indexOf(alert.severity) > severityOrder.indexOf(max) ? alert.severity : max;
    }, Severity.Low);

    const newIncident: CorrelatedIncident = {
      id: uuidv4(),
      alerts: newAlerts,
      correlationKeys: { imported_log: new Date().toISOString() },
      highestSeverity,
      startTime: newAlerts[0].timestamp,
      endTime: newAlerts[newAlerts.length - 1].timestamp,
      status: IncidentStatus.Open,
    };
    
    // Immediately add the incident so it appears in the UI
    addIncidents([newIncident]);
    setIsImportLogOpen(false);

    // Then, fetch the AI summary and update it
    const summary = await generateIncidentSummary(newIncident.alerts);
    setIncidents(prev => prev.map(inc => inc.id === newIncident.id ? { ...inc, aiSummary: summary } : inc));
  };


  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <Header />
      <main>
        {isLoading && incidents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-96">
            <LoadingSpinner />
            <p className="mt-4 text-lg text-gray-400">Correlating security events and generating insights...</p>
          </div>
        ) : error ? (
          <div className="text-center text-red-400 bg-red-900/20 p-4 rounded-lg">
            <p className="font-bold">An error occurred:</p>
            <p>{error}</p>
          </div>
        ) : (
          <>
            <SummaryMetrics metrics={metrics} />
            <div className="mt-8">
               <div className="flex flex-col md:flex-row gap-4 items-center">
                  <div className="flex-grow w-full">
                    <FilterControls
                      onSearchChange={setSearchTerm}
                      onRegexToggle={setUseRegex}
                      onSeverityChange={setSeverityFilters}
                    />
                  </div>
                  {currentUser?.role === Role.Admin && (
                    <button 
                      onClick={() => setIsImportLogOpen(true)}
                      className="w-full md:w-auto flex-shrink-0 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2 rounded-lg transition-colors"
                    >
                      <DocumentPlusIcon className="h-5 w-5" />
                      Import Logs
                    </button>
                  )}
               </div>
              <h2 className="text-2xl font-semibold text-gray-200 mb-4 mt-6">Active Incidents ({filteredIncidents.length})</h2>
              <IncidentList 
                incidents={filteredIncidents} 
                onSelectIncident={handleSelectIncident}
                assetTags={assetTags}
              />
            </div>
          </>
        )}
      </main>
      {selectedIncident && (
        <IncidentDetailModal 
            incident={selectedIncident} 
            onClose={handleCloseModal}
            assetTags={assetTags}
            onUpdateTags={handleUpdateTags}
            onUpdateStatus={handleUpdateIncidentStatus}
        />
      )}
      
      <button 
        onClick={() => setIsCopilotOpen(true)}
        className="fixed bottom-6 right-6 bg-cyan-500 hover:bg-cyan-400 text-white rounded-full p-4 shadow-lg transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:ring-offset-2 focus:ring-offset-gray-900 z-40"
        aria-label="Open AI Copilot"
        >
            <ChatBubbleLeftRightIcon className="h-7 w-7" />
      </button>

      {isCopilotOpen && (
        <CopilotModal 
            isOpen={isCopilotOpen}
            onClose={() => setIsCopilotOpen(false)}
            incidents={incidents}
        />
      )}
      {isImportLogOpen && (
        <ImportLogsModal
          isOpen={isImportLogOpen}
          onClose={() => setIsImportLogOpen(false)}
          onImport={handleImportComplete}
        />
      )}
    </div>
  );
};

export default Dashboard;
