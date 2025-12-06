import React from 'react';
import { StockAnalysis } from '../types';
import { TrendingUp, TrendingDown, Target, ShieldAlert, ExternalLink, ScanLine, Info } from 'lucide-react';
import StockChart from './StockChart';

interface StockCardProps {
  stock: StockAnalysis;
  rank: number;
}

const StockCard: React.FC<StockCardProps> = ({ stock, rank }) => {
  const probability = parseInt(stock.probabilidad_estimada) || 0;
  
  // Dynamic color for probability ring
  const probColor = probability >= 80 ? 'text-green-400' : probability >= 60 ? 'text-yellow-400' : 'text-red-400';
  const borderColor = probability >= 80 ? 'border-green-500/50' : probability >= 60 ? 'border-yellow-500/50' : 'border-red-500/50';

  const pattern = stock.chart_pattern;
  const hasPattern = pattern && pattern.name && pattern.name !== "None" && pattern.name !== "Sin patrón claro";

  return (
    <div className={`bg-slate-800 border ${borderColor} rounded-xl p-6 shadow-lg transition-transform hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden group`}>
      {/* Rank Badge */}
      <div className="absolute top-0 right-0 bg-slate-700 text-slate-300 text-xs font-bold px-3 py-1 rounded-bl-xl border-b border-l border-slate-600">
        Rank #{rank}
      </div>

      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">{stock.ticker}</h2>
          <p className="text-slate-400 text-sm">{stock.nombre}</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-mono text-white">{stock.valor_actual}</p>
        </div>
      </div>

      {/* Chart Pattern Badge (High Priority Display) */}
      {hasPattern && (
        <div className={`mb-4 p-3 rounded-lg border flex flex-col gap-1 relative overflow-hidden ${
          pattern.signal === 'BULLISH' 
            ? 'bg-green-900/20 border-green-500/40' 
            : pattern.signal === 'BEARISH' 
            ? 'bg-red-900/20 border-red-500/40' 
            : 'bg-slate-700/30 border-slate-600'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold uppercase flex items-center gap-1 ${
              pattern.signal === 'BULLISH' ? 'text-green-400' : pattern.signal === 'BEARISH' ? 'text-red-400' : 'text-slate-300'
            }`}>
              <ScanLine className="w-4 h-4" /> Patrón Gráfico
            </span>
            <span className="text-[10px] bg-slate-900/50 px-2 py-0.5 rounded text-slate-300 border border-slate-700">
              Fiabilidad: {pattern.confidence}
            </span>
          </div>
          <p className="text-white font-bold text-lg leading-tight">{pattern.name}</p>
          <p className="text-xs text-slate-300 opacity-90">{pattern.description}</p>
        </div>
      )}

      {/* Main Signal */}
      <div className="mb-6 bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
        <p className="text-sm text-slate-400 uppercase font-semibold mb-1 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-blue-400" /> Señal Técnica Principal
        </p>
        <p className="text-blue-100 italic">"{stock.indicador_tecnico}"</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-700/30 p-3 rounded-lg">
          <p className="text-xs text-slate-500 uppercase">Probabilidad</p>
          <p className={`text-xl font-bold ${probColor}`}>{stock.probabilidad_estimada}</p>
        </div>
        <div className="bg-slate-700/30 p-3 rounded-lg">
          <p className="text-xs text-slate-500 uppercase">Riesgo</p>
          <p className="text-white font-medium text-sm flex items-center gap-1">
             <ShieldAlert className="w-3 h-3 text-orange-400"/> {stock.riesgo_asociado}
          </p>
        </div>
      </div>

      {/* Action Levels */}
      <div className="space-y-3 border-t border-slate-700 pt-4">
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-400">Entrada:</span>
          <span className="text-white font-mono">{stock.rango_precio_entrada}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-400 text-red-300 flex items-center gap-1">
             <TrendingDown className="w-3 h-3"/> Stop Loss:
          </span>
          <span className="text-red-300 font-mono font-bold">{stock.precio_salida_recomendada}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-400 text-green-300 flex items-center gap-1">
             <Target className="w-3 h-3"/> Objetivo:
          </span>
          <span className="text-green-300 font-mono font-bold">{stock.precio_objetivo}</span>
        </div>
      </div>

      {/* Chart */}
      <StockChart data={stock} />

      {/* Source Links */}
      {stock.source_urls && stock.source_urls.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-700/50">
           <p className="text-xs text-slate-500 mb-2">Fuentes de análisis:</p>
           <div className="flex flex-wrap gap-2">
             {stock.source_urls.slice(0, 3).map((url, idx) => (
               <a 
                 key={idx} 
                 href={url} 
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 truncate max-w-[150px]"
               >
                 <ExternalLink className="w-3 h-3" /> Fuente {idx + 1}
               </a>
             ))}
           </div>
        </div>
      )}
    </div>
  );
};

export default StockCard;