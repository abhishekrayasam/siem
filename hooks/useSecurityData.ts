
import { useState, useEffect, useCallback } from 'react';
import type { CorrelatedIncident } from '../types';
import { fetchAndCorrelateAlerts } from '../services/securityDataService';
import { generateIncidentSummary } from '../services/geminiService';

export const useSecurityData = () => {
  const [incidents, setIncidents] = useState<CorrelatedIncident[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const sortIncidents = (incidents: CorrelatedIncident[]) => {
    const severityOrder = ['Low', 'Medium', 'High', 'Critical'];
    return [...incidents].sort((a, b) => {
      const severityDiff = severityOrder.indexOf(b.highestSeverity) - severityOrder.indexOf(a.highestSeverity);
      if (severityDiff !== 0) return severityDiff;
      return new Date(b.endTime).getTime() - new Date(a.endTime).getTime();
    });
  };

  const processIncidents = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const correlatedIncidents = await fetchAndCorrelateAlerts();
      const sorted = sortIncidents(correlatedIncidents);
      
      setIncidents(sorted);
      setIsLoading(false);

      // Asynchronously fetch AI summaries for each incident
      sorted.forEach(async (incident) => {
        try {
            const summary = await generateIncidentSummary(incident.alerts);
            setIncidents(prevIncidents => 
                prevIncidents.map(inc => 
                    inc.id === incident.id ? { ...inc, aiSummary: summary } : inc
                )
            );
        } catch (summaryError) {
            console.error(`Failed to generate summary for incident ${incident.id}`, summaryError);
            // Optionally set an error state on the specific incident
        }
      });

    } catch (e) {
      console.error("Failed to fetch or process security data:", e);
      setError("Could not load security incident data. Please try again later.");
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    processIncidents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addIncidents = useCallback((newIncidents: CorrelatedIncident[]) => {
    setIncidents(prevIncidents => {
        const combined = [...prevIncidents, ...newIncidents];
        return sortIncidents(combined);
    });
  }, []);

  return { incidents, isLoading, error, setIncidents, addIncidents };
};
