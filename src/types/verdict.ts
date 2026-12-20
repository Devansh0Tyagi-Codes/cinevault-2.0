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
  { tag: 'Masterpiece', color: 'text-cv-amber', bg: 'bg-cv-amber/12', border: 'border-cv-amber/35', barBg: 'bg-cv-amber' },
  { tag: 'Must Watch', color: 'text-emerald-400', bg: 'bg-emerald-500/12', border: 'border-emerald-500/35', barBg: 'bg-emerald-400' },
  { tag: 'Mind Blowing', color: 'text-blue-400', bg: 'bg-cv-cobalt/12', border: 'border-cv-cobalt/35', barBg: 'bg-cv-cobalt' },
  { tag: 'Banger', color: 'text-zinc-100', bg: 'bg-white/10', border: 'border-white/25', barBg: 'bg-zinc-200' },
  { tag: 'Worth It', color: 'text-teal-400', bg: 'bg-teal-500/12', border: 'border-teal-500/35', barBg: 'bg-teal-400' },
  { tag: 'One Time Watch', color: 'text-cv-text-secondary', bg: 'bg-cv-surface', border: 'border-cv-border-strong', barBg: 'bg-zinc-500' },
  { tag: 'Overrated', color: 'text-rose-400', bg: 'bg-rose-500/12', border: 'border-rose-500/35', barBg: 'bg-rose-400' },
  { tag: 'Disappointing', color: 'text-red-400', bg: 'bg-red-500/12', border: 'border-red-500/35', barBg: 'bg-red-400' },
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
