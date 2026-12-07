export type TeamRole = "manager" | "dev" | "qa" | "infra" | "sec";

export type GuideType = "hub" | "operational" | "playbook" | "architecture";

export type DeliveryProfile =
  | "high-surge-regulated-portal"
  | "sitecore-modernization"
  | "state-agency-portal"
  | "govramp-cloud-service";

export type ScannerSuite = "security" | "infra" | "sitecore" | "wcag";

export type Severity = "critical" | "high" | "medium" | "low";

export type WcagLevel = "a" | "aa" | "aaa";

export type OutputFormat = "text" | "json" | "markdown" | "sarif";

export type ReadinessGrade = "A+" | "A" | "B" | "C" | "D" | "F";

export interface MgdConfig {
  deliveryProfile: DeliveryProfile;
  telemetry: boolean;
  targetStandards: string[];
  teamSize: number;
  ignorePaths: string[];
  configPath?: string;
}

export interface GuideFrontmatter {
  name: string;
  description: string;
  category: string;
  guideType: GuideType;
  roles: TeamRole[];
  standards: string[];
  systems: string[];
  experimentalGuide: boolean;
  lastVerified: string;
}

export interface GuideDocument {
  id: string;
  filePath: string;
  title: string;
  frontmatter: GuideFrontmatter;
  body: string;
  headings: Array<{ level: number; text: string; slug: string }>;
  guideRefs: string[];
}

export interface IndexedDocRecord {
  id: string;
  title: string;
  category: string;
  description: string;
  roles: TeamRole[];
  standards: string[];
  systems: string[];
  guideType: GuideType;
  length: number;
  tf: Record<string, number>;
  tfidfNorm: number;
  excerpt: string;
  sections: Array<{ heading: string; content: string }>;
}

export interface HybridSearchIndex {
  schemaVersion: string;
  bm25: { k1: number; b: number; avgDocLength: number };
  rrfK: number;
  totalDocs: number;
  df: Record<string, number>;
  idf: Record<string, number>;
  docs: IndexedDocRecord[];
}

export interface SearchHit {
  id: string;
  title: string;
  category: string;
  description: string;
  roles: TeamRole[];
  standards: string[];
  rrfScore: number;
  bm25Score: number;
  tfidfScore: number;
  bm25Rank: number;
  tfidfRank: number;
  excerpt: string;
  matchedTerms: string[];
}

export interface RulePredicateContext {
  filePath: string;
  line: string;
  lineNumber: number;
  content: string;
  lines: string[];
}

export interface ScannerRuleDefinition {
  id: string;
  suite: ScannerSuite;
  title: string;
  severity: Severity;
  description: string;
  remediation: string;
  cwe?: string;
  owaspAsvs?: string;
  nist80053?: string[];
  wlaScs?: string;
  govRamp?: string;
  wcag?: string;
  wcagLevel?: WcagLevel;
  pourPrinciple?: "Perceivable" | "Operable" | "Understandable" | "Robust";
  guideId: string;
  fileExtensions: string[];
  keepWhenSummary: string;
  dropWhenSummary: string;
  mode?: "line" | "file" | "wcag";
  keepWhen?: (ctx: RulePredicateContext) => boolean;
  dropWhen?: (ctx: RulePredicateContext) => boolean;
}

export interface SerializedRuleMetadata {
  id: string;
  suite: ScannerSuite;
  title: string;
  severity: Severity;
  description: string;
  remediation: string;
  cwe?: string;
  owaspAsvs?: string;
  nist80053?: string[];
  wlaScs?: string;
  govRamp?: string;
  wcag?: string;
  wcagLevel?: WcagLevel;
  pourPrinciple?: "Perceivable" | "Operable" | "Understandable" | "Robust";
  guideId: string;
  keepWhenSummary: string;
  dropWhenSummary: string;
}

export interface ScanFinding {
  ruleId: string;
  suite: ScannerSuite;
  severity: Severity;
  title: string;
  message: string;
  remediation: string;
  filePath: string;
  line: number;
  column: number;
  snippet: string;
  cwe?: string;
  nist80053?: string[];
  wlaScs?: string;
  wcag?: string;
  wcagLevel?: WcagLevel;
  pourPrinciple?: "Perceivable" | "Operable" | "Understandable" | "Robust";
  guideId: string;
}

export interface PourBreakdown {
  perceivable: number;
  operable: number;
  understandable: number;
  robust: number;
  overall: number;
}

export interface ScanReport {
  target: string;
  suites: ScannerSuite[];
  filesScanned: number;
  rulesEvaluated: number;
  score: number;
  grade: ReadinessGrade;
  passed: boolean;
  summary: Record<Severity, number>;
  findings: ScanFinding[];
  pourScore?: PourBreakdown;
  wcagMode?: "mode-a-static" | "mode-b-cdp";
  wcagLevel?: WcagLevel;
  timestamp: string;
}

export type Discipline = "Dev" | "QA" | "Infra" | "Sec";

export interface PiRosterRow {
  discipline: Discipline;
  headcount: number;
  ptoPct: number;
  ktloPct: number;
  basePtsPerPerson: number;
  netSprintCapacity: number;
}

export interface PiFeatureRow {
  id: string;
  title: string;
  leadDiscipline: Discipline;
  sprint: number;
  points: Record<Discipline, number>;
  businessValue: number;
  timeCriticality: number;
  riskReduction: number;
  jobSize: number;
  wsjfScore: number;
  dependencies: string[];
  riskNote: string;
}

export interface SprintUtilizationCell {
  sprint: number;
  discipline: Discipline;
  assigned: number;
  capacity: number;
  utilizationPct: number;
  status: "healthy" | "caution" | "overloaded" | "critical";
}

export interface RoamRiskItem {
  id: string;
  statement: string;
  category: "Capacity" | "Dependency" | "Compliance" | "Delivery";
  severity: "High" | "Medium" | "Low";
  roamStatus: "Resolved" | "Owned" | "Accepted" | "Mitigated";
  owner: string;
  mitigation: string;
  targetSprint: string;
}

export interface PiPlanResult {
  roster: PiRosterRow[];
  rankedBacklog: PiFeatureRow[];
  sprintMatrix: SprintUtilizationCell[];
  bottlenecks: SprintUtilizationCell[];
  ipSprintViolations: PiFeatureRow[];
  roamBoard: RoamRiskItem[];
  executiveBriefMarkdown: string;
  totalHeadcount: number;
  healthStatus: "GREEN" | "AMBER" | "RED";
}

export interface ReleaseGateRow {
  gateId: string;
  discipline: string;
  checkName: string;
  status: "PASS" | "FAIL" | "WAIVED";
  blocking: boolean;
  owner: string;
  evidence: string;
  notes: string;
}

export interface ReleaseGateResult {
  verdict: "GO" | "CONDITIONAL" | "NO-GO";
  totalChecks: number;
  passedCount: number;
  failedCount: number;
  waivedCount: number;
  blockingFailures: ReleaseGateRow[];
  nonBlockingItems: ReleaseGateRow[];
  byDiscipline: Record<string, { passed: number; failed: number; waived: number }>;
  markdownSummary: string;
}

export interface SitecoreComponentRow {
  componentId: string;
  name: string;
  currentStack: string;
  usesMvc: boolean;
  usesGlassMapper: boolean;
  usesXConnect: boolean;
  usesLegacyJss: boolean;
  regulatedPii: boolean;
  peakSurgeCritical: boolean;
  monthlyViewsK: number;
  integrationCount: number;
  a11yDefects: number;
}

export interface ScoredSitecoreComponent extends SitecoreComponentRow {
  complexityScore: number;
  recommendedWave: 1 | 2 | 3 | 4;
  waveName: string;
  rationale: string;
}

export interface ModernizationScoreResult {
  components: ScoredSitecoreComponent[];
  averageComplexity: number;
  waveSummary: Array<{
    wave: 1 | 2 | 3 | 4;
    name: string;
    count: number;
    components: string[];
    exitCriteria: string;
  }>;
  urgentEolFlags: string[];
  executiveSummaryMarkdown: string;
}

export type ScaffoldType =
  | "adr"
  | "pi-plan"
  | "exec-brief"
  | "release-gate"
  | "poam-item"
  | "accessibility-evidence"
  | "load-test-plan"
  | "postmortem";

export interface ScaffoldInput {
  type: ScaffoldType;
  title: string;
  owner?: string;
  system?: string;
  piNumber?: string;
  date?: string;
  context?: string;
}

export interface ScaffoldOutput {
  type: ScaffoldType;
  fileName: string;
  markdown: string;
  wordHtmlDoc: string;
  copyForAiPrompt: string;
}

export interface DoctorFileInput {
  path: string;
  content?: string;
}

export interface DoctorReport {
  workspace: string;
  detectedStacks: string[];
  recommendedProfile: DeliveryProfile;
  riskSignals: string[];
  recommendedGuides: Array<{ id: string; reason: string }>;
  recommendedCommands: string[];
}
