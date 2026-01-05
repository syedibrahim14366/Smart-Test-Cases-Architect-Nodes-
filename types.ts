
export interface RequirementNode {
  id: string; // Hierarchical ID, e.g., "Input.Email"
  type: 'Feature' | 'Input' | 'Action' | 'Validation' | 'Response' | 'Error';
  description: string;
}

export interface TestCase {
  id: string; 
  title: string;
  testBasis: string;
  testCondition: string;
  preconditions: string;
  steps: string;
  testData: string;
  expectedResult: string;
  testType: string;
  priority: 'High' | 'Medium' | 'Low';
  nodesCovered: string[]; // List of Mapped Node IDs
  isProposed?: boolean; 
}

export interface ExpectedScenario {
  id: string;
  requirement: string;
  testScenario: string;
  complexity: 'High' | 'Medium' | 'Low';
  rationale: string;
}

export type DownloadFormat = 'doc' | 'csv' | 'pdf' | 'json' | 'analysis-pdf';

export type RequirementSource = 
  | { type: 'text'; content: string }
  | { type: 'file'; data: string; mimeType: string; fileName: string };

export interface RiskArea {
  area: string;
  level: 'High' | 'Medium' | 'Low';
  reasoning: string;
}

export interface UXPrediction {
  feature: string;
  prediction: string;
  frictionScore: number;
  suggestions: string[];
}

export interface HallucinationMetrics {
  integrityScore: number;
  ghostRequirements: number;
  dataMirage: number;
  logicConsistency: number;
}

export interface AnalysisData {
  summary: string;
  riskAreas: RiskArea[];
  smokeTestIds: string[];
  sanityTestIds: string[];
  priorityMaps: { id: string; priority: 'High' | 'Medium' | 'Low' }[];
  coverageMetrics: {
    functional: number;
    ui: number;
    edgeCases: number;
    security: number;
  };
  uxPredictions: UXPrediction[];
  hallucinationMetrics: HallucinationMetrics;
}

// Fix: Added missing types for AutomationDashboard component
export interface VirtualFile {
  name: string;
  path: string;
  content: string;
}

export interface AutomationProject {
  files: VirtualFile[];
  activeFilePath: string;
}
