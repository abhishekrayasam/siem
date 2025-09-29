

import type { SecurityAlert, CorrelatedIncident, SoarAction } from '../types';
import { Severity, AlertSource, IncidentStatus, SoarActionType, SoarActionStatus } from '../types';
import { v4 as uuidv4 } from 'uuid';

const generateMockAlerts = (): SecurityAlert[] => {
  const now = new Date();
  const alerts: SecurityAlert[] = [];

  const addAlert = (alert: Omit<SecurityAlert, 'id' | 'timestamp'>, minutesAgo: number) => {
    alerts.push({
      id: uuidv4(),
      timestamp: new Date(now.getTime() - minutesAgo * 60 * 1000).toISOString(),
      ...alert,
    });
  };

  // Incident 1: Potential Ransomware on dev-workstation-05
  addAlert({
    source: AlertSource.EDR,
    severity: Severity.High,
    description: "Unusual process execution: 'powershell.exe' spawned by a Word document.",
    device_id: 'dev-workstation-05',
    user_id: 'j.doe',
    user_groups: ['Developers', 'VPN-Users'],
    source_ip: '192.168.1.101',
    details: { process: 'powershell.exe', parent: 'WINWORD.EXE' },
  }, 30);
  addAlert({
    source: AlertSource.Firewall,
    severity: Severity.Medium,
    description: "Outbound connection to known C2 server from 192.168.1.101.",
    device_id: 'dev-workstation-05',
    source_ip: '192.168.1.101',
    destination_ip: '123.45.67.89',
    details: { port: 443, protocol: 'TCP' },
  }, 28);
  addAlert({
    source: AlertSource.EDR,
    severity: Severity.Critical,
    description: "File encryption activity detected in user directories.",
    device_id: 'dev-workstation-05',
    user_id: 'j.doe',
    user_groups: ['Developers', 'VPN-Users'],
    details: { files_encrypted: 542 },
  }, 25);

  // Incident 2: Brute force login attempt on prod-db-01
  addAlert({
    source: AlertSource.IDS,
    severity: Severity.Medium,
    description: "Multiple failed login attempts for user 'admin' from 203.0.113.55.",
    destination_ip: '10.0.0.50', // prod-db-01 internal IP
    source_ip: '203.0.113.55',
    user_id: 'admin',
    user_groups: ['DB-Admins', 'Admins-Global'],
    details: { attempt_count: 150 },
  }, 120);
  addAlert({
    source: AlertSource.Firewall,
    severity: Severity.High,
    description: "Successful login for user 'admin' from 203.0.113.55 after multiple failed attempts.",
    destination_ip: '10.0.0.50',
    source_ip: '203.0.113.55',
    user_id: 'admin',
    user_groups: ['DB-Admins', 'Admins-Global'],
    details: { service: 'SSH' },
  }, 115);
  addAlert({
      source: AlertSource.CloudSecurity,
      severity: Severity.High,
      description: "Impossible travel alert: Successful login for 'admin' from 203.0.113.55 (DE) followed by a login from 198.51.100.1 (US) within 10 minutes.",
      user_id: 'admin',
      user_groups: ['DB-Admins', 'Admins-Global'],
      source_ip: '198.51.100.1',
      details: { previous_location: 'DE', current_location: 'US' }
  }, 110);

  // Incident 3: Data Exfiltration
  addAlert({
    source: AlertSource.EDR,
    severity: Severity.High,
    description: "Suspicious process 'data_mover.exe' accessed a large number of sensitive files.",
    device_id: 'finance-ws-02',
    user_id: 'c.smith',
    user_groups: ['Finance', 'VPN-Users'],
    source_ip: '192.168.2.55',
    details: { files_accessed: 1250, process_hash: 'abc123def456' }
  }, 65)
  addAlert({
    source: AlertSource.Firewall,
    severity: Severity.Medium,
    description: "Anomalous large data transfer outbound from 192.168.2.55 to external IP 54.123.45.67.",
    device_id: 'finance-ws-02',
    user_id: 'c.smith',
    user_groups: ['Finance', 'VPN-Users'],
    source_ip: '192.168.2.55',
    destination_ip: '54.123.45.67',
    details: { data_transferred_gb: 2.5 }
  }, 62);

  // Standalone low severity alert
  // FIX: Completed the alert object with description and details.
  addAlert({
      source: AlertSource.CloudSecurity,
      severity: Severity.Low,
      description: "Infrequent login from a new country for marketing-user.",
      user_id: "marketing-user",
      source_ip: "45.133.193.84",
      details: {
          location: "Nigeria",
          usual_locations: ["United States", "United Kingdom"]
      }
    }, 45);

  // FIX: Added return statement to the function.
  return alerts;
};

// FIX: Added the missing fetchAndCorrelateAlerts function to generate and correlate incidents.
// This function simulates fetching alerts and correlating them into incidents.
export const fetchAndCorrelateAlerts = async (): Promise<CorrelatedIncident[]> => {
    const allAlerts = generateMockAlerts();

    // In a real system, this would be a complex correlation engine.
    // Here, we manually group them based on the mock data structure.
    const incidentAlertGroups: SecurityAlert[][] = [
        allAlerts.slice(0, 3), // Incident 1: Potential Ransomware
        allAlerts.slice(3, 6), // Incident 2: Brute force login
        allAlerts.slice(6, 8), // Incident 3: Data Exfiltration
        allAlerts.slice(8),    // Standalone alerts
    ];
    
    const severityOrder: Severity[] = [Severity.Low, Severity.Medium, Severity.High, Severity.Critical];

    const incidents: CorrelatedIncident[] = incidentAlertGroups.map((alertGroup) => {
        if (alertGroup.length === 0) return null;

        // Sort alerts within the incident by timestamp
        alertGroup.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        
        const highestSeverity = alertGroup.reduce((max, alert) => {
            return severityOrder.indexOf(alert.severity) > severityOrder.indexOf(max) ? alert.severity : max;
        }, Severity.Low);

        const correlationKeys: Record<string, string> = {};
        const firstAlert = alertGroup[0];

        // Create a primary correlation key
        if (firstAlert.device_id) correlationKeys['device_id'] = firstAlert.device_id;
        else if (firstAlert.destination_ip) correlationKeys['destination_ip'] = firstAlert.destination_ip;
        else if (firstAlert.user_id) correlationKeys['user_id'] = firstAlert.user_id;
        else if (firstAlert.source_ip) correlationKeys['source_ip'] = firstAlert.source_ip;
        
        let soarActions: SoarAction[] | undefined = undefined;

        // Add specific SOAR actions based on incident characteristics
        if (correlationKeys.device_id === 'dev-workstation-05') { // Ransomware
          soarActions = [
              { id: uuidv4(), type: SoarActionType.IsolateDevice, target: 'dev-workstation-05', status: SoarActionStatus.Ready },
              { id: uuidv4(), type: SoarActionType.BlockIp, target: '123.45.67.89', status: SoarActionStatus.Ready },
              { id: uuidv4(), type: SoarActionType.SuspendUser, target: 'j.doe', status: SoarActionStatus.Ready },
          ];
        } else if (correlationKeys.destination_ip === '10.0.0.50') { // Brute force
          soarActions = [
              { id: uuidv4(), type: SoarActionType.BlockIp, target: '203.0.113.55', status: SoarActionStatus.Ready },
              { id: uuidv4(), type: SoarActionType.SuspendUser, target: 'admin', status: SoarActionStatus.Ready },
          ];
        } else if (correlationKeys.device_id === 'finance-ws-02') { // Data exfil
          soarActions = [
              { id: uuidv4(), type: SoarActionType.BlockIp, target: '54.123.45.67', status: SoarActionStatus.Ready }
          ];
        }

        // FIX: Explicitly type the returned object as CorrelatedIncident to ensure type compatibility with the filter's type predicate.
        const incident: CorrelatedIncident = {
            id: uuidv4(),
            alerts: alertGroup,
            correlationKeys,
            highestSeverity,
            startTime: alertGroup[0].timestamp,
            endTime: alertGroup[alertGroup.length - 1].timestamp,
            status: IncidentStatus.Open,
            soarActions: soarActions,
        };
        return incident;
    }).filter((inc): inc is CorrelatedIncident => inc !== null);

    return new Promise(resolve => setTimeout(() => resolve(incidents), 1500)); // Simulate network delay
}
