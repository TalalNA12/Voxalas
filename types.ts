export interface SecurityFact {
  id: string;
  label: string;
  description: string;
}

export enum RiskLevel {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  UNKNOWN = 'UNKNOWN'
}

export interface AnalysisResult {
  riskLevel: RiskLevel;
  vulnerabilities: string[];
  recommendations: string[];
  rawText: string;
}
