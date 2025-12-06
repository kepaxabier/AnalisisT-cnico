import React, { useState } from 'react';
import { AnalysisMode } from '../types';
import { Search, Briefcase, List, Globe, Loader2 } from 'lucide-react';

interface AnalysisFormProps {
  onAnalyze: (input: string, mode: AnalysisMode) => Promise<void>;
  isLoading: boolean;
}

const AnalysisForm: React.FC<AnalysisFormProps> = ({ onAnalyze, isLoading }) => {
  const [mode, setMode] = useState<AnalysisMode>(AnalysisMode.SINGLE);
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onAnalyze(input, mode);
    }
  };

  const getPlaceholder = () => {
    switch (mode) {
      case AnalysisMode.SINGLE: return "Ej: AAPL, TSLA, NVDA";
      case AnalysisMode.LIST: return "Ej: AAPL, MSFT, GOOGL, AMZN";
      case AnalysisMode.SECTOR: return "Ej: Tecnología, Salud, Energía Renovable";
      case AnalysisMode.INDEX: return "Ej: SP500, Nasdaq100, IBEX35";
      default: return "";
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto mb-10">
      <div className="bg-slate-800 rounded-2xl p-6 shadow-xl border border-slate-700">
        
        {/* Mode Selector */}
        <div className="flex flex-wrap gap-2 mb-6 p-1 bg-slate-900/50 rounded-lg">
          <button
            onClick={() => setMode(AnalysisMode.SINGLE)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              mode === AnalysisMode.SINGLE ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Search className="w-4 h-4" /> Empresa
          </button>
          <button
            onClick={() => setMode(AnalysisMode.LIST)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              mode === AnalysisMode.LIST ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <List className="w-4 h-4" /> Lista
          </button>
          <button
            onClick={() => setMode(AnalysisMode.SECTOR)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              mode === AnalysisMode.SECTOR ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Briefcase className="w-4 h-4" /> Sector
          </button>
          <button
            onClick={() => setMode(AnalysisMode.INDEX)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              mode === AnalysisMode.INDEX ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Globe className="w-4 h-4" /> Índice
          </button>
        </div>

        {/* Input Area */}
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={getPlaceholder()}
            disabled={isLoading}
            className="w-full bg-slate-900 border border-slate-600 text-white text-lg rounded-xl py-4 pl-5 pr-32 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-slate-600"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-2 bottom-2 bg-blue-500 hover:bg-blue-400 text-white px-6 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Analizando
              </>
            ) : (
              'Analizar'
            )}
          </button>
        </form>
        
        <p className="mt-3 text-xs text-slate-500 text-center">
          * TradeSight utiliza IA avanzada para analizar datos de mercado en tiempo real. Los resultados son estimaciones basadas en análisis técnico.
        </p>
      </div>
    </div>
  );
};

export default AnalysisForm;
