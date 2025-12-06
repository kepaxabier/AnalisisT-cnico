import React, { useState } from 'react';
import { AnalysisMode, StockAnalysis } from './types';
import { analyzeStocks } from './services/geminiService';
import AnalysisForm from './components/AnalysisForm';
import StockCard from './components/StockCard';
import { LineChart, BarChart3, TrendingUp, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [results, setResults] = useState<StockAnalysis[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (input: string, mode: AnalysisMode) => {
    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const data = await analyzeStocks(input, mode);
      setResults(data);
    } catch (err: any) {
      setError(err.message || "Ocurrió un error inesperado durante el análisis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans selection:bg-blue-500 selection:text-white pb-20">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/95 sticky top-0 z-50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-blue-600 to-cyan-500 p-2 rounded-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              TradeSight <span className="text-blue-500">AI</span>
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
            <span className="hover:text-white cursor-pointer flex items-center gap-1"><LineChart className="w-4 h-4"/> Dashboard</span>
            <span className="hover:text-white cursor-pointer flex items-center gap-1"><BarChart3 className="w-4 h-4"/> Screener</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Análisis Técnico Inteligente
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Descubre oportunidades de inversión analizadas por IA utilizando Pivotes, MACD, RSI y Volatilidad.
          </p>
        </div>

        <AnalysisForm onAnalyze={handleAnalyze} isLoading={loading} />

        {/* Error Message */}
        {error && (
          <div className="max-w-4xl mx-auto mb-8 bg-red-900/20 border border-red-500/50 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-red-400 font-bold">Error de Análisis</h3>
              <p className="text-red-200/80 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State - Skeletons */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-slate-800 rounded-xl p-6 h-96 border border-slate-700">
                <div className="h-8 bg-slate-700 rounded w-1/3 mb-4"></div>
                <div className="h-4 bg-slate-700 rounded w-1/2 mb-8"></div>
                <div className="h-24 bg-slate-700/50 rounded-lg mb-4"></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-16 bg-slate-700 rounded"></div>
                  <div className="h-16 bg-slate-700 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results Grid */}
        {!loading && results.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-white">Resultados del Análisis ({results.length})</h3>
              <span className="text-sm text-slate-500">Ordenado por Oportunidad</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((stock, index) => (
                <StockCard key={stock.ticker + index} stock={stock} rank={index + 1} />
              ))}
            </div>
          </div>
        )}

        {/* Empty State / Welcome */}
        {!loading && !error && results.length === 0 && (
          <div className="text-center py-20 opacity-50">
            <BarChart3 className="w-20 h-20 mx-auto text-slate-700 mb-4" />
            <p className="text-slate-500">Introduce un ticker o lista para comenzar el análisis.</p>
          </div>
        )}

      </main>
    </div>
  );
};

export default App;
