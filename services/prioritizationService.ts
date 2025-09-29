
import type { CorrelatedIncident, AssetTag, Severity, TagImportance, Priority } from '../types';
import { Severity as SeverityEnum, TagImportance as TagImportanceEnum, Priority as PriorityEnum } from '../types';

const severityScoreMap: Record<Severity, number> = {
  [SeverityEnum.Low]: 1,
  [SeverityEnum.Medium]: 2,
  [SeverityEnum.High]: 3,
  [SeverityEnum.Critical]: 4,
};

const tagImportanceScoreMap: Record<TagImportance, number> = {
  [TagImportanceEnum.Low]: 1,
  [TagImportanceEnum.Medium]: 2,
  [TagImportanceEnum.High]: 3,
  [TagImportanceEnum.Critical]: 4,
};

const SEVERITY_WEIGHT = 2;
const TAG_WEIGHT = 1.5; // Make tags slightly more impactful than a single severity level jump

/**
 * Calculates a priority score and level for a given incident based on its severity and asset tags.
 * @param incident - The security incident to prioritize.
 * @param tags - An array of asset tags associated with the incident.
 * @returns An object containing the calculated priority level and a numerical score.
 */
export const calculateIncidentPriority = (
  incident: CorrelatedIncident,
  tags: AssetTag[] = []
): { priority: Priority; score: number } => {
  const severityScore = severityScoreMap[incident.highestSeverity] || 0;

  const maxTagScore = tags.reduce((max, tag) => {
    const score = tagImportanceScoreMap[tag.importance] || 0;
    return Math.max(max, score);
  }, 0);

  // The core scoring logic
  const score = (severityScore * SEVERITY_WEIGHT) + (maxTagScore * TAG_WEIGHT);

  let priority: Priority;
  if (score >= 11) { // e.g., Critical Sev (4*2=8) + Critical Tag (4*1.5=6) = 14
    priority = PriorityEnum.Critical;
  } else if (score >= 8) { // e.g., Critical Sev (4*2=8) + No Tag
    priority = PriorityEnum.High;
  } else if (score >= 5) { // e.g., High Sev (3*2=6) + No Tag
    priority = PriorityEnum.Medium;
  } else {
    priority = PriorityEnum.Low;
  }

  return { priority, score };
};
