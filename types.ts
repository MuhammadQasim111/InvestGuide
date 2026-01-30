
export enum Recommendation {
  BUY = 'BUY',
  SELL = 'SELL',
  HOLD = 'HOLD',
  UNKNOWN = 'UNKNOWN'
}

export type UserPersona = 'analyst' | 'simple';

export interface PortfolioItem {
  symbol: string;
  shares: number;
  avgPrice: number;
}

export interface UserIntent {
  asset: string;
  horizon: '7d' | '30d' | '90d';
  riskPreference: 'conservative' | 'balanced' | 'aggressive';
  depth: 'summary' | 'deep';
  confidence: number;
  persona: UserPersona;
}

export interface DocIntelligence {
  summary: string;
  confidence: number;
  citations: { doc: string; section: string }[];
  sources?: { title: string; uri: string }[];
}

export interface MarketForecast {
  days: number;
  predictedPrice: number;
  confidenceInterval: [number, number];
  modelUsed: 'Prophet' | 'Random Forest' | 'Linear Regression';
}

export interface SentimentAnalysis {
  score: number;
  label: 'positive' | 'negative' | 'neutral';
  signals: string[];
}

export interface FinalDecision {
  recommendation: Recommendation;
  confidence: number;
  rationale: string;
  riskSummary: string;
  timestamp: string;
  isRealtime?: boolean;
  modelAgreement: 'High' | 'Medium' | 'Low';
  dataFreshness: string;
  portfolioImpact?: string;
  weights: {
    fundamentals: number;
    technical: number;
    forecast: number;
    sentiment: number;
  };
}

export interface ScenarioImpact {
  scenario: string;
  impactScore: number; // -1 to 1
  description: string;
}

export interface AnalysisState {
  isAnalyzing: boolean;
  isPro: boolean;
  stage: 'idle' | 'parsing' | 'documents' | 'market' | 'sentiment' | 'deciding' | 'complete' | 'error';
  persona: UserPersona;
  portfolio: PortfolioItem[];
  intent?: UserIntent;
  docIntel?: DocIntelligence;
  marketData?: any[];
  forecasts?: MarketForecast[];
  sentiment?: SentimentAnalysis;
  decision?: FinalDecision;
  scenarios?: ScenarioImpact[];
  error?: string;
}
