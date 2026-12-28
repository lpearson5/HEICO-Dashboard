export type Action = "New Position" | "Bought" | "Sold" | "Sell Out" | "No Change" | "Not Filed Yet" | "Confidential";

export interface Holding {
  filerName: string;
  filerCik: string;
  currentShares: number | null;
  priorShares: number | null;
  change: number | null;
  pctChange: number | null;
  currentValue: number | null; // USD (normalized: $-thousands reporters are scaled up)
  action: Action;
  fileDate: string;
  firstSeen?: string | null;   // date this holder first appeared (week-over-week tracking)
  newThisWeek?: boolean;       // new to the list or changed within the last 7 days
  // 13F-NT filers whose prior-quarter position is now reported by this manager
  // (folded into priorShares so the pair reads as one continuing holder).
  mergedFrom?: { name: string; cik: string; priorShares: number }[];
  noticeReportedBy?: string[]; // this filer filed a 13F-NT; holdings reported by these managers
  valueScaled?: boolean;       // filer reported value in $ thousands; scaled to dollars
  missedDeadline?: boolean;    // "Not Filed Yet" past the 13F filing deadline
}

export interface TickerData {
  ticker: string;
  cusip: string;
  currentPeriod: string;
  priorPeriod: string;
  filingDeadline?: string;     // SEC 13F deadline for currentPeriod (YYYY-MM-DD)
  lastUpdated: string;
  holdings: Holding[];
}

// ── Monthly snapshot (Phase 1: 13F, 4-quarter history) ──
export type MonthlyAction = "New" | "Bought" | "Sold" | "Sellout" | "No Change" | "Confidential" | "Missed Deadline";

export interface MonthlyHolding {
  filerName: string;
  filerCik: string;
  shares: (number | null)[];   // [current, -1q, -2q, -3q]
  netChg: number | null;       // current minus prior quarter
  currentValue: number | null; // USD (normalized: $-thousands reporters are scaled up)
  pctOut: number | null;       // % of shares outstanding
  mergedFrom?: { name: string; cik: string; priorShares: number }[]; // 13F-NT filers folded in
  valueScaled?: boolean;       // filer reported value in $ thousands; scaled to dollars
  action: MonthlyAction;
  discretion?: string | null;  // investment discretion: SOLE / DFND / OTR
  voteSole?: number | null;    // voting authority — sole
  voteShared?: number | null;  // voting authority — shared
  voteNone?: number | null;    // voting authority — none
}

export interface MonthlySummary {
  institutions: number;
  totalShares: number;
  pctOut: number;
  newHolders: number;
  sellouts: number;
  bought: number;
  sold: number;
  held: number;
  missedDeadline?: number;
}

export interface MonthlyData {
  ticker: string;
  cusip: string;
  quarters: string[];          // 4 period-end dates, [current, -1q, -2q, -3q]
  sharesOutstanding: number;
  lastUpdated: string;
  summary: MonthlySummary;
  top10: MonthlyHolding[];
  newHolders: MonthlyHolding[];
  sellouts: MonthlyHolding[];
  missedDeadline?: MonthlyHolding[]; // held last quarter, no 13F by the deadline
  filingDeadline?: string;     // SEC 13F deadline for quarters[0] (YYYY-MM-DD)
  holdings: MonthlyHolding[];
}

// ── Mutual-fund holders (Phase 2: N-PORT) ──
export type FundAction = "New" | "Bought" | "Sold" | "No Change";

export interface FundHolder {
  fundName: string;
  registrant: string;
  manager: string;             // parent 13F manager (empty if unmatched)
  cik: string;
  shares: number;
  value: number | null;
  reportDate: string;          // the fund's N-PORT period-end (funds report on their own calendar)
  priorShares: number | null;
  change: number | null;
  pctOut: number;
  action: FundAction;
}

export interface FundManager {
  manager: string;
  fundCount: number;
  shares: number;
  funds: { fundName: string; shares: number }[];
}

export interface FundSellout {
  fundName: string;
  registrant: string;
  manager: string;
  lastShares: number;
  lastReport: string;
}

export interface FundData {
  ticker: string;
  cusip: string;
  sharesOutstanding: number;
  lastUpdated: string;
  summary: { funds: number; totalShares: number; pctOut: number; newFunds: number; sellouts: number; linkedManagers: number; linkedShares: number };
  newHolders: FundHolder[];
  sellouts: FundSellout[];
  managers: FundManager[];
  holders: FundHolder[];
}

// ── §11 Beneficial-ownership filings (13G/13D/14D) ──
export interface BeneficialOwner {
  filer: string;
  form: string;
  fileDate: string;
  shares: number | null;
  pctClass: number | null;
  url: string;
}

export interface BeneficialData {
  lastUpdated: string;
  filers: BeneficialOwner[];
}

// ── §12/§13 Peer reports ──
export interface PeerHolder { filer: string; shares: number; value: number }
export interface PeerFund { fund: string; manager: string; shares: number; value: number }
export interface Peer {
  name: string;
  ticker: string;
  top13F: PeerHolder[];
  topFunds: PeerFund[];
}
export interface PeersData {
  lastUpdated: string;
  peers: Peer[];
}

// ── Market prices & performance (Yahoo chart feed) ──
export interface PriceRow {
  key?: string;
  symbol: string;
  name: string;
  last: number;
  asOfDate: string;
  prevClose: number;
  dayPct: number | null;
  weekPct: number | null;
  ytdPct: number | null;
  high52: number;
  low52: number;
  volume: number;
  avgVol: number | null;
  dma50?: number | null;
  dma100?: number | null;
  dma200?: number | null;
}
export interface PricesData {
  asOf: string;
  asOfDate: string;
  main: PriceRow[];
  peers: PriceRow[];
  indices: PriceRow[];
  sectors?: PriceRow[];
  series: { labels: string[] } & Record<string, (number | null)[]>; // indexed to 100 at Jan 1
  priceSeries?: Record<string, (number | null)[]>;                   // actual closing prices ($), aligned to series.labels
}

// ── Geographic ownership (EDGAR filer locations) ──
export interface GeoRegion { name: string; shares: number; holders: number; pct: number }
export interface GeographyData {
  ticker: string;
  asOf: string;
  coverage: { resolvedHolders: number; requested: number; sharesCovered: number; totalInstitutional: number; pctOfInstitutional: number };
  usPct: number;
  intlPct: number;
  unknownPct: number;
  states: GeoRegion[];
  countries: GeoRegion[];
  metros: GeoRegion[];
}

// ── Short interest (FINRA) ──
export interface ShortReading { date: string; si: number; avgVol: number | null; daysToCover: number | null; changePct: number | null }
export interface ShortTicker {
  sym: string; name: string; main: boolean;
  shares: number | null;
  latest: ShortReading | null;
  pctFloat: number | null;
  history: ShortReading[];
}
export interface ShortInterestData { asOf: string; tickers: ShortTicker[] }

// ── Fundamentals for the Valuation page (SEC XBRL, TTM) ──
export interface FundamentalRow {
  sym: string; name: string; main: boolean;
  shares: number | null;
  revenueTTM: number | null;
  netIncomeTTM: number | null;
  ebitdaTTM: number | null;
  cash: number | null;
  totalDebt: number | null;
  dividendPerShareTTM: number | null;
}
export interface FundamentalsData { asOf: string; companies: FundamentalRow[] }

// ── Peer earnings calendar (estimated from SEC filing cadence) ──
export interface EarningsRow {
  sym: string; name: string; main: boolean;
  lastReport: { period: string; filed: string } | null;
  nextEstimated: { date: string; daysAway: number } | null;
}
export interface EarningsData { asOf: string; companies: EarningsRow[] }

// ── Options positions (13F put/call) ──
export interface OptionHolder {
  filer: string; cik: string;
  heiPut: number; heiCall: number; heiaPut: number; heiaCall: number;
}
export interface OptionsData {
  asOf: string;
  currentPeriod: string;
  totals: { HEI: { put: number; call: number }; HEIA: { put: number; call: number } };
  holders: OptionHolder[];
}

// ── Investor style classification (Growth/Value/Momentum/Income/Blend) ──
export interface StyleMember { name: string; shares: number; est?: boolean }
export interface StyleCategory {
  style: string;
  holders: number;
  holderPct: number;
  shares: number;
  sharePct: number;
  estCount?: number;   // how many members are best-effort estimates
  examples: string[];
  members: StyleMember[];
}
export interface StyleBlock {
  total: number;
  totalShares: number;
  categories: StyleCategory[];
  coverage: { curated: number; heuristic: number; estimated: number; unknown: number };
}
export interface InvestorStylesData {
  asOf: string;
  period: string | null;
  hei: StyleBlock;
  heia: StyleBlock;
  combined: StyleBlock;
}

// ── ESG ownership ──
export interface EsgMember { name: string; shares: number; tier: string }
export interface EsgBlock {
  total: number;
  totalShares: number;
  esgHolders: number;
  esgShares: number;
  holderPct: number;
  sharePct: number;
  tiers: Record<string, number>;
  members: EsgMember[];
}
export interface EsgData {
  asOf: string;
  period: string | null;
  hei: EsgBlock;
  heia: EsgBlock;
  combined: EsgBlock;
}

// ── Peer overlap (who owns our peers) ──
export interface PeerOverlapPeer {
  ticker: string; name: string; period: string;
  holders: number; overlap: number;
  pctOfHeicoHolders: number; pctOfPeerHolders: number;
  sharesKnownForAll: boolean;
}
export interface PeerOverlapHolder { cik: string; name: string; heicoShares: number; peers: string[] }
export interface PeerTarget {
  cik: string; name: string;
  peers: { t: string; shares: number | null; value: number | null }[];
  peerCount: number; knownValue: number; soldHeico: boolean;
}
export interface PeerOverlapData {
  asOf: string; period: string | null;
  heicoHolderCount: number;
  peers: PeerOverlapPeer[];
  distribution: { peers: number; holders: number }[];
  holders: PeerOverlapHolder[];
  targets: PeerTarget[];
  targetCount: number;
  target3Plus: number;
  soldHeicoCount: number;
}

// ── Self-audit / data-integrity status ──
export interface AuditFinding { level: string; check: string; detail: string }
export interface SelfAuditData {
  asOf: string;
  status: "OK" | "WARN" | "CRITICAL";
  counts?: Record<string, number>;
  findings: AuditFinding[];
}
