import type { Faction } from './role';

export type DeckAllocation = Record<string, number>;

export interface DeckValidationIssue {
  code: string;
  severity: 'error' | 'warning';
  message: string;
  roleIds?: string[];
}

export interface DeckValidationResult {
  valid: boolean;
  totalCards: number;
  errors: DeckValidationIssue[];
  warnings: DeckValidationIssue[];
}

export interface BalanceBreakdown {
  rawBalanceScore: number;
  balancePointsScore: number;
  interactionScore: number;
  factionRatioScore: number;
  experienceFitScore: number;
  diversityScore: number;
  compositeScore: number;
  verdict: 'Cân bằng tốt' | 'Hơi nghiêng phe Dân' | 'Hơi nghiêng phe Sói' | 'Mất cân bằng';
  wolfCount: number;
  villagerCount: number;
  thirdPartyCount: number;
}

export interface DeckRecommendation {
  id: string;
  name: string;
  description: string;
  allocation: DeckAllocation;
  hash: string;
  balance: BalanceBreakdown;
  averageDifficulty: number;
  estimatedMinutes: number;
  nightRoundCount: 1 | 2;
  highlightedInteractions: string[];
  warnings: string[];
  factionCounts: Record<Faction, number>;
}
