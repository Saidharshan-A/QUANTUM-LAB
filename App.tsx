import React, { useState, useEffect, useMemo } from 'react';
import { Material } from './types';
import { PREDEFINED_MATERIALS } from './constants';
import { inferSustainability, runSimulation } from './utils/physics';
import { EnergyChart, TunnelingChart, SustainabilityChart } from './components/Charts';
import { AIAnalysis } from './components/AIAnalysis';
import { Atom, Zap, Layers, Activity, Hexagon, Fingerprint, Box, ArrowRight } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(PREDEFINED_MATERIALS[0].id);
  const [hybridMaterials, setHybridMaterials] = useState<string[]>([]);

  // Derived State
  const isHybridMode = selectedMaterialId === 'hybrid';

  // Calculate current material properties
  const currentMaterial: Material = useMemo(() => {
    if (isHybridMode) {
      const components = PREDEFINED_MATERIALS.filter(m => hybridMaterials.includes(m.id));
      if (components.length === 0) {
        return {
          id: 'hybrid-placeholder',
          name: 'Undefined Hybrid',
          bandgap: 0,
          latticeConstant: 0,
          sustainability: { toxicity: 0, waterUsage: 0, energyConsumption: 0, recyclability: 0 }
        };
      }
      
      const avgBandgap = components.reduce((sum, m) => sum + m.bandgap, 0) / components.length;
      const avgLattice = components.reduce((sum, m) => sum + m.latticeConstant, 0) / components.length;
      const sustainability = inferSustainability(components);
      
      return {
        id: 'hybrid-custom',
        name: `Hybrid: ${components.map(c => c.name.split(' ')[0]).join('-')}`,
        bandgap: parseFloat(avgBandgap.toFixed(2)),
        latticeConstant: parseFloat(avgLattice.toFixed(3)),
        sustainability,
        isHybrid: true
      };
    } else {
      return PREDEFINED_MATERIALS.find(m => m.id === selectedMaterialId) || PREDEFINED_MATERIALS[0];
    }
  }, [selectedMaterialId, hybridMaterials]);

  // Run Simulation
  const simulationResults = useMemo(() => {
    return runSimulation(currentMaterial);
  }, [currentMaterial]);

  // Handlers
  const toggleHybridComponent = (id: string) => {
    setHybridMaterials(prev => 
      prev.includes(id) ? prev.filter(mid => mid !== id) : [...prev, id]
    );
  };

  return (
    <div className="flex flex-col md:flex-row h-screen overflow-hidden font-sans text-slate-200">
      
      {/* Glass Sidebar */}
      <aside className="w-full md:w-80 flex-shrink-0 bg-slate-950/80 backdrop-blur-xl border-r border-white/5 flex flex-col z-20 shadow-2xl relative">
        {/* Decorative top border */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>

        {/* Brand Area */}
        <div className="p-6 pb-4">
          <div className="flex items-center gap-3 text-cyan-400 mb-2">
            <div className="p-2 bg-cyan-950/50 rounded-lg border border-cyan-800/50 shadow-[0_0_15px_rgba(8,145,178,0.2)]">
              <Atom className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white block leading-none">Quantum<span className="text-cyan-400">Lab</span></span>
              <span className="text-[10px] text-cyan-500/60 uppercase tracking-widest">Sim v2.5.0</span>
            </div>
          </div>
        </div>

        {/* Material Selector */}
        <div className="flex-1 overflow-y-auto px-4 py-2 scrollbar-thin scrollbar-thumb-slate-800">
          <div className="mb-8">
            <h3 className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-4 pl-2 flex items-center gap-2">
              <Box className="w-3 h-3" /> Material Selection
            </h3>
            
            <div className="space-y-1">
              {PREDEFINED_MATERIALS.map(mat => (
                <button
                  key={mat.id}
                  onClick={() => setSelectedMaterialId(mat.id)}
                  className={`group w-full text-left px-4 py-3 rounded-lg text-sm transition-all duration-200 relative overflow-hidden flex items-center justify-between ${
                    selectedMaterialId === mat.id 
                      ? 'bg-cyan-950/30 text-cyan-300 border border-cyan-800/50 shadow-[0_0_10px_rgba(6,182,212,0.1)]' 
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <span className="font-medium relative z-10">{mat.name}</span>
                  {selectedMaterialId === mat.id && (
                     <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)] animate-pulse"></div>
                  )}
                </button>
              ))}

              <div className="pt-4 mt-2 border-t border-dashed border-slate-800/50">
                <button
                  onClick={() => setSelectedMaterialId('hybrid')}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all border ${
                    selectedMaterialId === 'hybrid'
                      ? 'bg-purple-900/20 text-purple-300 border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.1)]'
                      : 'bg-slate-900/30 text-slate-400 hover:text-purple-300 border-slate-800 hover:border-purple-900/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Layers className="w-4 h-4" />
                      Create Hybrid
                    </span>
                    <ArrowRight className={`w-3 h-3 transition-transform ${selectedMaterialId === 'hybrid' ? 'translate-x-0' : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'}`} />
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Hybrid Controls */}
          {isHybridMode && (
            <div className="animate-in fade-in slide-in-from-left-4 duration-500 bg-slate-900/50 rounded-xl p-4 border border-slate-800 mb-4">
              <h3 className="text-[10px] uppercase tracking-widest text-purple-400 font-bold mb-3 flex items-center gap-2">
                 <Hexagon className="w-3 h-3" /> Heterostructure
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {PREDEFINED_MATERIALS.map(mat => (
                  <label key={`hybrid-${mat.id}`} className={`
                    flex items-center gap-3 p-2.5 rounded-md border cursor-pointer transition-all
                    ${hybridMaterials.includes(mat.id) 
                      ? 'bg-purple-900/20 border-purple-500/40' 
                      : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'}
                  `}>
                    <div className={`w-4 h-4 rounded-sm flex items-center justify-center border transition-colors ${
                      hybridMaterials.includes(mat.id) ? 'bg-purple-500 border-purple-500' : 'border-slate-600 bg-slate-800'
                    }`}>
                      {hybridMaterials.includes(mat.id) && <Layers className="w-2.5 h-2.5 text-white" />}
                    </div>
                    <input 
                      type="checkbox" 
                      className="hidden"
                      checked={hybridMaterials.includes(mat.id)}
                      onChange={() => toggleHybridComponent(mat.id)}
                    />
                    <span className={`text-xs font-medium ${hybridMaterials.includes(mat.id) ? 'text-purple-200' : 'text-slate-500'}`}>
                      {mat.name}
                    </span>
                  </label>
                ))}
              </div>
              {hybridMaterials.length < 2 && (
                <div className="mt-3 text-[10px] text-yellow-500/80 bg-yellow-950/20 p-2 rounded border border-yellow-900/30 flex items-center gap-2">
                  <Zap className="w-3 h-3" /> Select at least 2 layers
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/5 bg-slate-950/80">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-600">
            <span>Server Status</span>
            <span className="text-emerald-500 flex items-center gap-1.5 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"></span>
              Operational
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 md:p-10 scrollbar-thin scrollbar-thumb-slate-800/50">
          <div className="max-w-7xl mx-auto">
            
            {/* Header */}
            <header className="mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                     <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider border ${
                       currentMaterial.isHybrid 
                       ? 'bg-purple-900/20 text-purple-400 border-purple-800/50' 
                       : 'bg-cyan-900/20 text-cyan-400 border-cyan-800/50'
                     }`}>
                       {currentMaterial.isHybrid ? 'Hybrid Configuration' : 'Single Layer'}
                     </span>
                  </div>
                   <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-white mb-2 drop-shadow-2xl">
                    {currentMaterial.name}
                  </h1>
                  <p className="text-slate-400 text-sm max-w-2xl font-light leading-relaxed">
                    {currentMaterial.isHybrid 
                      ? 'Simulating van der Waals heterostructure properties. Analyzing interfacial band alignment and composite sustainability profile.'
                      : 'Standard monolayer simulation. Rendering quantum confinement states, tunneling probabilities, and environmental impact metrics.'}
                  </p>
                </div>

                {/* Key Metrics Cards */}
                <div className="flex gap-4">
                  <div className="group relative overflow-hidden rounded-xl bg-slate-900/50 border border-white/10 backdrop-blur-sm p-4 min-w-[140px] transition-all hover:border-yellow-500/30">
                     <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-yellow-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                     <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-1 block">Bandgap</span>
                     <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-mono font-bold text-yellow-400">{currentMaterial.bandgap}</span>
                        <span className="text-xs text-yellow-500/60 font-medium">eV</span>
                     </div>
                  </div>
                  
                  <div className="group relative overflow-hidden rounded-xl bg-slate-900/50 border border-white/10 backdrop-blur-sm p-4 min-w-[140px] transition-all hover:border-blue-500/30">
                     <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                     <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-1 block">Lattice Const.</span>
                     <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-mono font-bold text-blue-400">{currentMaterial.latticeConstant}</span>
                        <span className="text-xs text-blue-500/60 font-medium">nm</span>
                     </div>
                  </div>
                </div>
              </div>
            </header>

            {/* Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div className="lg:col-span-1 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
                <EnergyChart levels={simulationResults.energyLevels} />
              </div>
              <div className="lg:col-span-1 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
                <TunnelingChart data={simulationResults.tunnelingData} />
              </div>
              <div className="lg:col-span-1 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
                <SustainabilityChart 
                  metrics={simulationResults.sustainabilityScore} 
                  labels={simulationResults.sustainabilityLabels}
                />
              </div>
            </div>

            {/* AI Section */}
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300 pb-10">
              <AIAnalysis material={currentMaterial} simulation={simulationResults} />
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default App;