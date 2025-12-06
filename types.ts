export enum AnalysisMode {
  SINGLE = 'SINGLE',
  LIST = 'LIST',
  SECTOR = 'SECTOR',
  INDEX = 'INDEX'
}

export enum RiskLevel {
  LOW = 'Bajo',
  MEDIUM = 'Medio',
  HIGH = 'Alto',
  EXTREME = 'Extremo'
}

export interface TechnicalLevels {
  pivot: number;
  r1: number;
  r2: number;
  s1: number;
  s2: number;
}

export interface VolatilityStatus {
  price_trend: 'UP' | 'DOWN' | 'NEUTRAL';
  volatility_trend: 'UP' | 'DOWN' | 'NEUTRAL';
  interpretation: string;
}

export interface ChartPattern {
  name: string;
  signal: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  confidence: 'High' | 'Medium' | 'Low';
  description: string;
}

export interface StockAnalysis {
  ticker: string;
  nombre: string;
  valor_actual: string; // Keep as string to handle currency symbols if needed, or parse later
  indicador_tecnico: string;
  probabilidad_estimada: string;
  rango_precio_entrada: string;
  precio_salida_recomendada: string;
  precio_objetivo: string;
  riesgo_asociado: string;
  // Optional detailed levels for charting if the AI provides them
  niveles?: TechnicalLevels;
  rsi?: number; // Added RSI value
  stochastic?: {
    k: number;
    d: number;
  };
  atr?: number; // Added ATR value
  volatility_status?: VolatilityStatus; // Added Volatility/Price divergence analysis
  chart_pattern?: ChartPattern; // Added Chart Pattern Identification
  macd?: {
    value: number;
    signal: number;
    histogram: number;
  };
  source_urls?: string[]; // For grounding
}

export interface AnalysisResponse {
  results: StockAnalysis[];
  summary: string;
}