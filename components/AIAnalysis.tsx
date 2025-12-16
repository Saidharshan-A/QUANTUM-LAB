import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Material, SimulationResult } from '../types';
import { Loader2, Sparkles, Terminal, Cpu, ChevronRight } from 'lucide-react';

interface AIAnalysisProps {
  material: Material;
  simulation: SimulationResult;
}

export const AIAnalysis: React.FC<AIAnalysisProps> = ({ material, simulation }) => {
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateAnalysis = async () => {
    if (!process.env.API_KEY) {
      setError("API Key is missing. Cannot generate analysis.");
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysis('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        You are a senior quantum physicist in a 2D materials lab.
        
        Analyze the following simulation data for the material: ${material.name} ${material.isHybrid ? '(Hybrid Material)' : ''}.
        
        Data:
        - Bandgap: ${material.bandgap} eV
        - Lattice Constant: ${material.latticeConstant} nm
        - Energy Levels (n=1 to 5): ${simulation.energyLevels.join(', ')} eV
        - Sustainability: Toxicity ${simulation.sustainabilityScore.toxicity}, Recyclability ${simulation.sustainabilityScore.recyclability}
        
        Task:
        1. Briefly explain the quantum confinement observed in the energy levels.
        2. Comment on the tunneling potential based on the bandgap.
        3. Evaluate its sustainability for real-world applications (e.g., flexible electronics, quantum sensors).
        
        Keep the tone professional, scientific, but accessible. concise (max 200 words). Format using simple markdown.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const text = response.text;
      if (text) {
        setAnalysis(text);
      } else {
        setError('No response received from AI.');
      }
    } catch (err) {
      setError('Failed to generate analysis. Please check your API key or connection.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 relative group font-mono">
       {/* Ambient Glow */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 rounded-xl opacity-50 group-hover:opacity-100 transition duration-1000 blur-sm"></div>
      
      <div className="relative bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col min-h-[250px]">
        {/* Terminal Header */}
        <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
            </div>
            <span className="ml-3 text-[10px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1">
              <Terminal className="w-3 h-3" />
              AI_SCIENTIST_MODULE_V2.5
            </span>
          </div>
          
          {!analysis && !loading && (
             <button
              onClick={generateAnalysis}
              className="flex items-center gap-2 px-3 py-1 bg-cyan-900/30 hover:bg-cyan-900/50 text-cyan-400 text-[10px] uppercase font-bold tracking-wider rounded border border-cyan-800 transition-colors"
            >
              <Sparkles className="w-3 h-3" />
              Run Analysis
            </button>
          )}
        </div>

        {/* Terminal Content */}
        <div className="flex-1 p-6 bg-slate-950/95 relative">
          
          {/* Scanline Effect */}
          <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px] opacity-10 pointer-events-none"></div>

          {loading && (
            <div className="flex flex-col items-start gap-2 text-cyan-500/90 h-full justify-center">
              <div className="flex items-center gap-2 text-sm">
                 <Loader2 className="w-4 h-4 animate-spin" />
                 <span>Initializing Gemini Core...</span>
              </div>
              <div className="text-xs text-slate-500 font-mono pl-6">
                <p>&gt; Connecting to neural network...</p>
                <p className="animate-pulse">&gt; Processing material parameters...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-950/30 border border-red-900/50 rounded text-red-400 flex gap-3 items-start text-xs font-mono">
              <span className="text-red-500 font-bold">[ERROR]</span>
              <p>{error}</p>
            </div>
          )}

          {analysis && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 relative z-10">
              <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed font-mono text-xs md:text-sm">
                <div className="whitespace-pre-wrap">{analysis}</div>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800/50 flex justify-between items-center text-[10px] uppercase tracking-wider text-slate-500">
                 <span className="flex items-center gap-1">
                   <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                   Analysis Complete
                 </span>
                 <button 
                   onClick={generateAnalysis}
                   className="text-cyan-600 hover:text-cyan-400 hover:underline flex items-center"
                 >
                   Re-run <ChevronRight className="w-3 h-3" />
                 </button>
              </div>
            </div>
          )}

          {!analysis && !loading && !error && (
            <div className="h-full flex flex-col items-center justify-center text-slate-700 select-none">
              <Cpu className="w-12 h-12 mb-4 opacity-20" />
              <p className="text-xs uppercase tracking-[0.2em] opacity-50">System Standby</p>
              <p className="text-[10px] opacity-40 mt-1">Awaiting user input command</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};