
export enum Severity {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
  Critical = 'Critical',
}

export enum TagImportance {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
  Critical = 'Critical',
}

export enum IncidentStatus {
  Open = 'Open',
  Investigating = 'Investigating',
  Resolved = 'Resolved',
  Closed = 'Closed',
}

export enum AlertSource {
  EDR = 'Endpoint Detection & Response',
  Firewall = 'Next-Gen Firewall',
  CloudSecurity = 'Cloud Security Posture',
  IDS = 'Intrusion Detection System',
  Imported = 'Imported Log',
}

export enum Priority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
  Critical = 'Critical',
}

export interface SecurityAlert {
  id: string;
  timestamp: string;
  source: AlertSource;
  severity: Severity;
  description: string;
  device_id?: string;
  /** The identifier for the user associated with the alert, if available. */
  user_id?: string;
  /** A list of groups the associated user belongs to. */
  user_groups?: string[];
  source_ip?: string;
  destination_ip?: string;
  details: Record<string, any>;
}

export enum SoarActionType {
  IsolateDevice = 'Isolate Device',
  BlockIp = 'Block IP Address',
  SuspendUser = 'Suspend User Account',
}

export enum SoarActionStatus {
  Ready = 'Ready',
  Pending = 'Pending',
  Success = 'Success',
  Failed = 'Failed',
}

export interface SoarAction {
  id: string;
  type: SoarActionType;
  target: string; // The specific device, IP, or user to action
  status: SoarActionStatus;
}

export interface CorrelatedIncident {
  id: string;
  correlationKeys: Record<string, string>;
  alerts: SecurityAlert[];
  highestSeverity: Severity;
  startTime: string;
  endTime: string;
  status: IncidentStatus;
  aiSummary?: IncidentAiSummary;
  soarActions?: SoarAction[];
  priority?: Priority;
  priorityScore?: number;
}

export interface IncidentAiSummary {
  incidentTitle: string;
  summary: string;
  potentialImpact: string;
  recommendedActions: string[];
}

// Updated Types for Asset Tagging
export interface AssetTag {
  name: string;
  importance: TagImportance;
}
export type AssetIdentifier = string; // e.g., "device_id:dev-workstation-05"
export type AssetTags = Record<AssetIdentifier, AssetTag[]>;


// New Types for Auth and RBAC
export enum Role {
  Admin = 'Administrator',
  Analyst = 'Analyst',
  Observer = 'Observer',
}

export interface User {
  username: string;
  role: Role;
}
