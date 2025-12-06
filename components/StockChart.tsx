import React from 'react';
import {
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Scatter,
  ReferenceLine
} from 'recharts';
import { StockAnalysis } from '../types';
import { ArrowUp, ArrowDown, Minus, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface StockChartProps {
  data: StockAnalysis;
}

// Custom Shape for Buy Signal (Green Up Arrow)
const BuySignalShape = (props: any) => {
  const { cx, cy, payload } = props;
  if (payload.BuySignal === null || cx === undefined || cy === undefined) return null;
  
  return (
    <g transform={`translate(${cx}, ${cy})`}>
       {/* Arrow pointing up located below the point */}
       <path d="M0 15 L-6 25 L6 25 Z" fill="#4ade80" stroke="#22c55e" strokeWidth="1" />
       <text x="0" y="38" textAnchor="middle" fill="#4ade80" fontSize="10" fontWeight="bold">BUY</text>
    </g>
  );
};

// Custom Shape for Sell Signal (Red Down Arrow)
const SellSignalShape = (props: any) => {
  const { cx, cy, payload } = props;
  if (payload.SellSignal === null || cx === undefined || cy === undefined) return null;

  return (
    <g transform={`translate(${cx}, ${cy})`}>
       {/* Arrow pointing down located above the point */}
       <path d="M0 -15 L-6 -25 L6 -25 Z" fill="#f87171" stroke="#ef4444" strokeWidth="1" />
       <text x="0" y="-30" textAnchor="middle" fill="#f87171" fontSize="10" fontWeight="bold">SELL</text>
    </g>
  );
};

const StockChart: React.FC<StockChartProps> = ({ data }) => {
  const levels = data.niveles;

  if (!levels) {
    return <div className="text-gray-500 text-sm italic p-4">Datos de niveles técnicos no disponibles para gráfico.</div>;
  }

  // Parse current value string to number (remove currency symbols and commas)
  const currentValStr = data.valor_actual.replace(/[^0-9.-]+/g, "");
  const currentVal = parseFloat(currentValStr);

  // Prepare Indicators Data
  const rsiValue = data.rsi;
  const macd = data.macd;
  const atrValue = data.atr;
  const stochastic = data.stochastic;
  const volatilityStatus = data.volatility_status;

  // Validate MACD data to ensure all required components are numbers
  const hasValidMacd = macd && 
    typeof macd.value === 'number' && 
    typeof macd.signal === 'number' && 
    typeof macd.histogram === 'number';
  
  // Validate Stochastic data
  const hasValidStoch = stochastic &&
    typeof stochastic.k === 'number' &&
    typeof stochastic.d === 'number';

  // Ensure levels are numbers to avoid errors if API returns strings
  const safeLevels = {
    s2: Number(levels.s2),
    s1: Number(levels.s1),
    pivot: Number(levels.pivot),
    r1: Number(levels.r1),
    r2: Number(levels.r2),
  };

  // --- Signal Calculation Logic ---
  let isBuy = false;
  let isSell = false;

  // 1. RSI Extremes
  if (typeof rsiValue === 'number') {
    if (rsiValue < 30) isBuy = true;
    if (rsiValue > 70) isSell = true;
  }

  // 2. Trend/Momentum Confirmation (if no extreme RSI signal yet)
  if (hasValidMacd && !isBuy && !isSell) {
    const isBullishTrend = currentVal > safeLevels.pivot;
    const isBearishTrend = currentVal < safeLevels.pivot;
    
    // Bullish: Positive Momentum (Hist > 0) + Price above Pivot
    if (macd!.histogram > 0 && isBullishTrend) isBuy = true;
    
    // Bearish: Negative Momentum (Hist < 0) + Price below Pivot
    if (macd!.histogram < 0 && isBearishTrend) isSell = true;
  }
  // --------------------------------

  const priceChartData = [
    {
      name: 'Niveles',
      S2: safeLevels.s2,
      S1: safeLevels.s1,
      Pivot: safeLevels.pivot,
      R1: safeLevels.r1,
      R2: safeLevels.r2,
      Current: isNaN(currentVal) ? safeLevels.pivot : currentVal,
      BuySignal: isBuy ? currentVal : null,
      SellSignal: isSell ? currentVal : null
    }
  ];

  const rsiChartData = typeof rsiValue === 'number' ? [
    { name: 'RSI', value: rsiValue }
  ] : [];

  const atrChartData = typeof atrValue === 'number' ? [
    { name: 'ATR', value: atrValue }
  ] : [];

  const macdChartData = hasValidMacd ? [
    { 
      name: 'MACD', 
      value: macd!.value, 
      signal: macd!.signal, 
      histogram: macd!.histogram 
    }
  ] : [];
  
  const stochChartData = hasValidStoch ? [
    {
      name: 'Stoch',
      k: stochastic!.k,
      d: stochastic!.d
    }
  ] : [];

  let macdDomain = [0, 0];
  if (hasValidMacd) {
     const vals = [macd!.value, macd!.signal, macd!.histogram, 0];
     const min = Math.min(...vals);
     const max = Math.max(...vals);
     const padding = (Math.abs(max - min) * 0.1) || 0.5;
     macdDomain = [min - padding, max + padding];
  }

  // Calculate domain for Y-axis for the Price Chart
  const allValues = [safeLevels.s2, safeLevels.s1, safeLevels.pivot, safeLevels.r1, safeLevels.r2, currentVal].filter(v => !isNaN(v));
  const min = Math.min(...allValues) * 0.98;
  const max = Math.max(...allValues) * 1.02;

  // Formatting helper
  const formatValue = (val: any) => {
    const num = Number(val);
    return !isNaN(num) ? num.toFixed(2) : val;
  };

  // Helper to render trend icons
  const renderTrendIcon = (trend?: 'UP' | 'DOWN' | 'NEUTRAL') => {
    switch (trend) {
      case 'UP': return <ArrowUp className="w-4 h-4 text-green-400" />;
      case 'DOWN': return <ArrowDown className="w-4 h-4 text-red-400" />;
      default: return <Minus className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="w-full mt-4 bg-slate-800 rounded-lg p-2">
      
      {/* Price Levels Chart */}
      <div className="h-64 w-full mb-4">
        <div className="flex justify-between items-center ml-2 mb-2">
           <h4 className="text-slate-400 text-xs uppercase font-bold">Niveles de Precio</h4>
           {isBuy && <span className="text-green-400 text-xs font-bold px-2 py-0.5 bg-green-900/30 rounded border border-green-500/30">SEÑAL COMPRA</span>}
           {isSell && <span className="text-red-400 text-xs font-bold px-2 py-0.5 bg-red-900/30 rounded border border-red-500/30">SEÑAL VENTA</span>}
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            layout="vertical"
            data={priceChartData}
            margin={{ top: 30, right: 30, left: 20, bottom: 30 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis type="number" domain={[min, max]} stroke="#94a3b8" />
            <YAxis dataKey="name" type="category" hide />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
              formatter={(value: any, name: string) => [formatValue(value), name === 'Current' ? 'Precio Actual' : name]}
            />
            <Legend wrapperStyle={{ fontSize: '12px', color: '#cbd5e1' }}/>
            
            <Bar dataKey="S2" fill="#ef4444" stackId="a" barSize={20} fillOpacity={0.3} name="S2" />
            <Bar dataKey="S1" fill="#f87171" stackId="a" barSize={20} fillOpacity={0.6} name="S1" />
            <Bar dataKey="Pivot" fill="#fbbf24" stackId="a" barSize={20} name="Pivote" />
            <Bar dataKey="R1" fill="#4ade80" stackId="a" barSize={20} fillOpacity={0.6} name="R1" />
            <Bar dataKey="R2" fill="#22c55e" stackId="a" barSize={20} fillOpacity={0.3} name="R2" />
            
            <Scatter name="Precio" dataKey="Current" fill="#38bdf8" shape="star" r={8} />
            
            {/* Signal Markers */}
            <Scatter name="Señal Compra" dataKey="BuySignal" shape={<BuySignalShape />} legendType="none" />
            <Scatter name="Señal Venta" dataKey="SellSignal" shape={<SellSignalShape />} legendType="none" />

          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* RSI Indicator Chart */}
      {typeof rsiValue === 'number' && (
        <div className="h-24 w-full border-t border-slate-700 pt-2">
          <div className="flex justify-between items-center px-2">
             <h4 className="text-slate-400 text-xs uppercase font-bold">RSI (Relative Strength Index)</h4>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              layout="vertical"
              data={rsiChartData}
              margin={{ top: 10, right: 30, left: 20, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
              <XAxis 
                type="number" 
                domain={[0, 100]} 
                stroke="#94a3b8" 
                ticks={[0, 30, 50, 70, 100]}
                tick={{fontSize: 10}}
              />
              <YAxis dataKey="name" type="category" hide />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                formatter={(value: any) => [formatValue(value), "RSI"]}
              />
              
              <ReferenceLine x={30} stroke="#4ade80" strokeDasharray="3 3" label={{ position: 'top', value: 'Oversold', fontSize: 10, fill: '#4ade80' }} />
              <ReferenceLine x={70} stroke="#f87171" strokeDasharray="3 3" label={{ position: 'top', value: 'Overbought', fontSize: 10, fill: '#f87171' }} />
              <ReferenceLine x={50} stroke="#64748b" strokeDasharray="2 2" />
              
              <ReferenceLine 
                x={rsiValue} 
                stroke={rsiValue > 70 ? '#ef4444' : rsiValue < 30 ? '#22c55e' : '#a855f7'} 
                strokeWidth={4} 
                isFront={true}
                label={{ 
                  position: 'bottom', 
                  value: rsiValue.toFixed(1), 
                  fill: '#e2e8f0', 
                  fontSize: 12, 
                  fontWeight: 'bold',
                  dy: 10
                }} 
              />
              <Bar dataKey="value" barSize={0} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* MACD Indicator Chart */}
      {hasValidMacd && (
        <div className="h-28 w-full border-t border-slate-700 pt-2 mt-2">
          <div className="flex justify-between items-center px-2 mb-1">
             <h4 className="text-slate-400 text-xs uppercase font-bold">MACD (12, 26, 9)</h4>
             <div className="flex gap-3 text-xs font-mono">
               <span className="text-blue-400 font-bold">MACD: {Number(macd!.value).toFixed(2)}</span>
               <span className="text-orange-400 font-bold">Signal: {Number(macd!.signal).toFixed(2)}</span>
               <span className={macd!.histogram >= 0 ? 'text-green-400' : 'text-red-400'}>
                 Hist: {Number(macd!.histogram).toFixed(2)}
               </span>
             </div>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              layout="vertical"
              data={macdChartData}
              margin={{ top: 10, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
              <XAxis 
                type="number" 
                domain={macdDomain} 
                stroke="#94a3b8" 
                tick={{fontSize: 10}}
              />
              <YAxis dataKey="name" type="category" hide />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                formatter={(value: any) => [formatValue(value)]}
              />
              <ReferenceLine x={0} stroke="#64748b" />
              
              <Bar 
                dataKey="histogram" 
                barSize={20} 
                fill={macd!.histogram >= 0 ? "#4ade80" : "#ef4444"} 
                name="Histogram"
                fillOpacity={0.5}
              />
              
              <Scatter name="MACD" dataKey="value" fill="#3b82f6" shape="diamond" r={6} />
              <Scatter name="Signal" dataKey="signal" fill="#f97316" shape="circle" r={5} />

            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Stochastic Oscillator Chart */}
      {hasValidStoch && (
        <div className="h-28 w-full border-t border-slate-700 pt-2 mt-2">
          <div className="flex justify-between items-center px-2 mb-1">
             <h4 className="text-slate-400 text-xs uppercase font-bold">Stochastic (14, 3, 3)</h4>
             <div className="flex gap-3 text-xs font-mono">
               <span className="text-blue-400 font-bold">%K: {stochastic!.k.toFixed(2)}</span>
               <span className="text-orange-400 font-bold">%D: {stochastic!.d.toFixed(2)}</span>
             </div>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              layout="vertical"
              data={stochChartData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
              <XAxis 
                type="number" 
                domain={[0, 100]} 
                stroke="#94a3b8" 
                ticks={[0, 20, 50, 80, 100]}
                tick={{fontSize: 10}}
              />
              <YAxis dataKey="name" type="category" hide />
              <Tooltip 
                 cursor={{ fill: 'transparent' }}
                 contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                 formatter={(value: any, name: string) => [formatValue(value), name === 'k' ? '%K' : '%D']}
              />
              <ReferenceLine x={20} stroke="#4ade80" strokeDasharray="3 3" />
              <ReferenceLine x={80} stroke="#f87171" strokeDasharray="3 3" />
              <ReferenceLine x={50} stroke="#64748b" strokeDasharray="2 2" />
              
              {/* Enhanced Markers for Clarity */}
              <Scatter name="%K" dataKey="k" fill="#3b82f6" shape="diamond" r={6} />
              <Scatter name="%D" dataKey="d" fill="#f97316" shape="triangle" r={6} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ATR & Volatility Divergence Chart */}
      {typeof atrValue === 'number' && (
        <div className="h-28 w-full border-t border-slate-700 pt-2 mt-2">
          <div className="flex justify-between items-start px-2 mb-1">
             <div>
                <h4 className="text-slate-400 text-xs uppercase font-bold">ATR (Volatilidad)</h4>
                <span className="text-purple-400 font-mono font-bold text-xs">Val: {atrValue.toFixed(2)}</span>
             </div>
             
             {/* Divergence Visualization */}
             {volatilityStatus && (
               <div className="flex flex-col items-end">
                 <div className="flex items-center gap-3 bg-slate-900/50 px-2 py-1 rounded border border-slate-600/50">
                    <div className="flex items-center gap-1 text-xs" title="Tendencia Precio">
                      <span className="text-slate-500">Precio</span>
                      {renderTrendIcon(volatilityStatus.price_trend)}
                    </div>
                    <div className="w-px h-3 bg-slate-600"></div>
                    <div className="flex items-center gap-1 text-xs" title="Tendencia Volatilidad">
                      <span className="text-slate-500">Vol</span>
                      {renderTrendIcon(volatilityStatus.volatility_trend)}
                    </div>
                 </div>
                 <div className="mt-1 flex items-center gap-1">
                    {volatilityStatus.interpretation.includes("tensión") || volatilityStatus.interpretation.includes("miedo") ? (
                      <AlertTriangle className="w-3 h-3 text-yellow-500" />
                    ) : (
                      <CheckCircle2 className="w-3 h-3 text-blue-500" />
                    )}
                    <span className={`text-[10px] font-bold uppercase ${
                      volatilityStatus.interpretation.includes("tensión") ? "text-yellow-400" :
                      volatilityStatus.interpretation.includes("miedo") ? "text-red-400" :
                      "text-blue-300"
                    }`}>
                      {volatilityStatus.interpretation}
                    </span>
                 </div>
               </div>
             )}
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              layout="vertical"
              data={atrChartData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
              <XAxis 
                type="number" 
                stroke="#94a3b8" 
                tick={{fontSize: 10}}
                domain={[0, 'auto']}
              />
              <YAxis dataKey="name" type="category" hide />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                formatter={(value: any) => [formatValue(value), "ATR"]}
              />
              <Bar dataKey="value" barSize={15} fill="#a855f7" name="ATR" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default StockChart;