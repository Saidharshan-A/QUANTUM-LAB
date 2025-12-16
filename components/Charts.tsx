import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area
} from 'recharts';
import { SimulationResult } from '../types';
import { Activity, Maximize2 } from 'lucide-react';

// Reusable Card Component for Graphs
const ChartCard: React.FC<{ title: string; subtitle?: string; code?: string; children: React.ReactNode }> = ({ title, subtitle, code, children }) => (
  <div className="relative group flex flex-col h-80 overflow-hidden rounded-xl glass-panel transition-all duration-300 hover:border-cyan-500/30 hover:shadow-[0_0_20px_rgba(6,182,212,0.1)]">
    {/* Tech Header */}
    <div className="flex items-center justify-between px-5 py-3 border-b border-white/5 bg-slate-900/30">
      <div className="flex items-center gap-2">
         <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_5px_rgba(34,211,238,0.8)]"></div>
         <div>
            <h3 className="text-slate-200 text-xs font-bold uppercase tracking-wider">
              {title}
            </h3>
         </div>
      </div>
      {code && <span className="text-[10px] font-mono text-slate-600 uppercase">{code}</span>}
    </div>
    
    {/* Subtitle / Legend Area */}
    {subtitle && (
      <div className="px-5 pt-3">
         <p className="text-[11px] text-slate-500 font-medium">{subtitle}</p>
      </div>
    )}

    {/* Chart Area */}
    <div className="flex-1 w-full min-h-0 p-4 pt-2">
      {children}
    </div>

    {/* Decorative corner glow */}
    <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-cyan-500/5 blur-2xl rounded-full group-hover:bg-cyan-500/10 transition-all duration-500 pointer-events-none"></div>
  </div>
);

interface EnergyChartProps {
  levels: number[];
}

export const EnergyChart: React.FC<EnergyChartProps> = ({ levels }) => {
  const data = levels.map((energy, index) => ({
    n: `n=${index + 1}`,
    energy,
  }));

  return (
    <ChartCard title="Energy States" subtitle="Quantum Confinement (Infinite Well)" code="SIM_E_LVL">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} vertical={false} />
          <XAxis 
            dataKey="n" 
            stroke="#64748b" 
            tick={{fontSize: 11, fontFamily: 'JetBrains Mono'}} 
            axisLine={false} 
            tickLine={false} 
          />
          <YAxis 
            stroke="#64748b" 
            tick={{fontSize: 11, fontFamily: 'JetBrains Mono'}} 
            axisLine={false} 
            tickLine={false}
          />
          <Tooltip 
            cursor={{fill: '#38bdf8', opacity: 0.05}}
            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
            itemStyle={{ color: '#38bdf8', fontSize: '12px', fontFamily: 'JetBrains Mono' }}
            formatter={(value: number) => [`${value} eV`, 'Energy']}
          />
          <defs>
            <linearGradient id="energyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.9}/>
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.4}/>
            </linearGradient>
          </defs>
          <Bar 
            dataKey="energy" 
            fill="url(#energyGradient)" 
            radius={[4, 4, 0, 0]} 
            barSize={32}
            name="Energy (eV)" 
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

interface TunnelingChartProps {
  data: { barrierHeight: number; probability: number }[];
}

export const TunnelingChart: React.FC<TunnelingChartProps> = ({ data }) => {
  return (
    <ChartCard title="Tunneling Prob." subtitle="Probability T(E) vs Barrier Height V" code="SIM_TUN_PROB">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorProb" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#c084fc" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#c084fc" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} vertical={false} />
          <XAxis 
            dataKey="barrierHeight" 
            stroke="#64748b" 
            tick={{fontSize: 11, fontFamily: 'JetBrains Mono'}} 
            axisLine={false} 
            tickLine={false}
          />
          <YAxis 
            stroke="#64748b" 
            tick={{fontSize: 11, fontFamily: 'JetBrains Mono'}} 
            axisLine={false} 
            tickLine={false}
          />
          <Tooltip 
             contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
             itemStyle={{ color: '#c084fc', fontSize: '12px', fontFamily: 'JetBrains Mono' }}
             formatter={(value: number) => [value.toFixed(4), 'Probability']}
          />
          <Area 
            type="monotone" 
            dataKey="probability" 
            stroke="#c084fc" 
            strokeWidth={2} 
            fillOpacity={1} 
            fill="url(#colorProb)" 
            name="Probability T"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

interface SustainabilityChartProps {
  metrics: SimulationResult['sustainabilityScore'];
  labels: SimulationResult['sustainabilityLabels'];
}

export const SustainabilityChart: React.FC<SustainabilityChartProps> = ({ metrics, labels }) => {
  const data = [
    { name: 'Toxicity', value: metrics.toxicity, fill: '#f87171', label: labels.toxicity },
    { name: 'Water', value: metrics.waterUsage, fill: '#60a5fa', label: labels.waterUsage },
    { name: 'Energy', value: metrics.energyConsumption, fill: '#fbbf24', label: labels.energyConsumption },
    { name: 'Recycle', value: metrics.recyclability, fill: '#4ade80', label: labels.recyclability },
  ];

  return (
    <ChartCard title="Sustainability" subtitle="Environmental Impact Metrics (0-1)" code="METRICS_ENV">
       <div className="flex h-full">
         <div className="flex-1 h-full">
          <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.3} />
                <XAxis type="number" domain={[0, 1]} hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={80} 
                  stroke="#94a3b8" 
                  tick={{fontSize: 11, fontWeight: 500, fontFamily: 'Inter'}} 
                  axisLine={false} 
                  tickLine={false} 
                />
                <Tooltip 
                  cursor={{fill: '#334155', opacity: 0.2}}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Bar 
                  dataKey="value" 
                  radius={[0, 4, 4, 0]} 
                  barSize={12} 
                  background={{ fill: '#1e293b', radius: [0, 4, 4, 0] }} 
                />
              </BarChart>
          </ResponsiveContainer>
         </div>
       </div>
    </ChartCard>
  );
};