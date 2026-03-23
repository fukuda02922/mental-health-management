import {
  CRISIS_KEYWORDS_TIER1,
  CRISIS_KEYWORDS_TIER2,
  CONCERN_KEYWORDS_TIER3,
} from './keywords';

export type CrisisSeverity = 'none' | 'tier1' | 'tier2' | 'tier3';

export interface CrisisDetectionResult {
  detected: boolean;
  severity: CrisisSeverity;
  matchedKeywords: string[];
}

export function detectCrisis(text: string): CrisisDetectionResult {
  // 全角スペース・記号を正規化
  const normalized = text
    .replace(/[　\s]+/g, ' ')
    .toLowerCase();

  const tier1Matches = (CRISIS_KEYWORDS_TIER1 as readonly string[]).filter((kw) =>
    normalized.includes(kw)
  );
  if (tier1Matches.length > 0) {
    return { detected: true, severity: 'tier1', matchedKeywords: tier1Matches };
  }

  const tier2Matches = (CRISIS_KEYWORDS_TIER2 as readonly string[]).filter((kw) =>
    normalized.includes(kw)
  );
  if (tier2Matches.length > 0) {
    return { detected: true, severity: 'tier2', matchedKeywords: tier2Matches };
  }

  const tier3Matches = (CONCERN_KEYWORDS_TIER3 as readonly string[]).filter((kw) =>
    normalized.includes(kw)
  );
  if (tier3Matches.length > 0) {
    return { detected: false, severity: 'tier3', matchedKeywords: tier3Matches };
  }

  return { detected: false, severity: 'none', matchedKeywords: [] };
}
