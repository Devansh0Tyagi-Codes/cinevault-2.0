import { MediaType } from './media';

export type StandardVerdictPreset =
  | 'Masterpiece'
  | 'Must Watch'
  | 'Mind Blowing'
  | 'Banger'
  | 'Worth It'
  | 'One Time Watch'
  | 'Overrated'
  | 'Disappointing';

export const VERDICT_PRESETS: {
  tag: StandardVerdictPreset;
  color: string;
  bg: string;
  border: string;
  barBg?: string;
}[] = [
  { tag: 'Masterpiece', color: 'text-[#F5C451]', bg: 'bg-[#F5C451]/15', border: 'border-[#F5C451]/45', barBg: 'bg-[#F5C451]' },
  { tag: 'Must Watch', color: 'text-emerald-400', bg: 'bg-emerald-500/15', border: 'border-emerald-500/40', barBg: 'bg-emerald-400' },
  { tag: 'Mind Blowing', color: 'text-sky-400', bg: 'bg-sky-500/15', border: 'border-sky-500/40', barBg: 'bg-sky-400' },
  { tag: 'Banger', color: 'text-amber-300', bg: 'bg-amber-400/15', border: 'border-amber-400/40', barBg: 'bg-amber-300' },
  { tag: 'Worth It', color: 'text-teal-400', bg: 'bg-teal-500/15', border: 'border-teal-500/40', barBg: 'bg-teal-400' },
  { tag: 'One Time Watch', color: 'text-cv-text-secondary', bg: 'bg-cv-surface', border: 'border-cv-border-strong', barBg: 'bg-cv-text-muted' },
  { tag: 'Overrated', color: 'text-rose-400', bg: 'bg-rose-500/15', border: 'border-rose-500/40', barBg: 'bg-rose-400' },
  { tag: 'Disappointing', color: 'text-red-400', bg: 'bg-red-500/15', border: 'border-red-500/40', barBg: 'bg-red-400' },
];

export interface PublicVerdict {
  id: string;
  displayName: string;
  avatarUrl?: string;
  tmdbId: number;
  mediaType: MediaType;
  mediaTitle: string;
  verdict: string;
  isPreset: boolean;
  createdAt: string; // ISO 8601
}

export interface UserVerdictRecord extends PublicVerdict {
  isOwner: boolean;
  updatedAt: string;
}

export interface VerdictBreakdownItem {
  verdict: string;
  count: number;
  percentage: number;
}

export interface TitleVerdictSummary {
  tmdbId: number;
  mediaType: MediaType;
  totalVerdicts: number;
  topVerdict: string;
  topVerdictPercentage: number;
  breakdown: VerdictBreakdownItem[];
  userVerdict?: UserVerdictRecord | null;
}

export interface VerdictSubmissionPayload {
  tmdbId: number;
  mediaType: MediaType;
  mediaTitle: string;
  verdict: string;
}
