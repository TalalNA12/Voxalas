import React, { useState, useRef } from 'react';
import { Shield, Terminal, Play, RefreshCw, Lock, Unlock, Server, Wifi, Activity, CheckCircle, AlertOctagon, Zap, Database, Globe, ArrowRight, AlertTriangle } from 'lucide-react';
import { analyzeSystem } from './services/geminiService';
import { AnalysisResult, RiskLevel } from './types';
import { AVAILABLE_FACTS } from './constants';

const SCENARIO_GROUPS = [
  {
    title: "High Severity Risks",
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/20",
    items: [
      {
        name: 'RDP Exposed to Internet',
        description: 'Public server with Remote Desktop (3389) open',
        facts: "public_facing_server\nport_3389_open\nno_firewall_enabled",
        icon: <Server className="w-4 h-4" />
      },
      {
        name: 'SSH Brute Force Target',
        description: 'SSH open with weak passwords',
        facts: "public_facing_server\nport_22_open\nweak_password_policy\nuses_default_credentials",
        icon: <Terminal className="w-4 h-4" />
      },
      {
        name: 'Total Security Failure',
        description: 'Many ports open, no firewall, public access',
        facts: "many_ports_open\nno_firewall_enabled\npublic_facing_server\nweak_password_policy",
        icon: <AlertOctagon className="w-4 h-4" />
      }
    ]
  },
  {
    title: "Medium Severity Risks",
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/20",
    items: [
      {
        name: 'Legacy FTP Server',
        description: 'Cleartext file transfer service detected',
        facts: "port_21_open\nservice_ftp_detected\nfirewall_enabled",
        icon: <Database className="w-4 h-4" />
      },
      {
        name: 'Unencrypted Web App',
        description: 'HTTP service running without TLS/SSL',
        facts: "port_80_open\nservice_http_without_tls\npublic_facing_server",
        icon: <Globe className="w-4 h-4" />
      },
      {
        name: 'Public Wi-Fi Risk',
        description: 'Device on shared network without firewall',
        facts: "shared_wifi_network\nno_firewall_enabled",
        icon: <Wifi className="w-4 h-4" />
      }
    ]
  },
  {
    title: "Low Risk / Secure",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    items: [
       {
        name: 'Hardened Bastion',
        description: 'Minimal ports, firewall active',
        facts: "firewall_enabled\nport_22_open", 
        icon: <Shield className="w-4 h-4" />
      },
      {
        name: 'Standard Secure Node',
        description: 'Firewall active, unnecessary ports closed',
        facts: "firewall_enabled\nport_443_open",
        icon: <Lock className="w-4 h-4" />
      }
    ]
  }
];

const App: React.FC = () => {
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleAddFact = (factId: string) => {
    setInput((prev) => {
      const newLine = prev.endsWith('\n') || prev === '' ? '' : '\n';
      return prev + newLine + factId;
    });
    // Optional: focus text area after adding, but don't auto-scroll excessively
    // textareaRef.current?.focus(); 
  };

  const performAnalysis = async (textToAnalyze: string) => {
    if (!textToAnalyze.trim()) {
      setError("Please input system facts to analyze.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const analysis = await analyzeSystem(textToAnalyze);
      setResult(analysis);
    } catch (err: any) {
      setError(err.message || "An error occurred during analysis.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeClick = () => {
    performAnalysis(input);
  };

  const runSimulation = (facts: string) => {
    setInput(facts);
    performAnalysis(facts);
  };

  const clearAll = () => {
    setInput('');
    setResult(null);
    setError(null);
  };

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.HIGH: return 'text-red-500 border-red-500 shadow-red-500/20 bg-red-950/20';
      case RiskLevel.MEDIUM: return 'text-yellow-400 border-yellow-400 shadow-yellow-400/20 bg-yellow-950/20';
      case RiskLevel.LOW: return 'text-emerald-500 border-emerald-500 shadow-emerald-500/20 bg-emerald-950/20';
      default: return 'text-gray-400 border-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-[#050b14] text-gray-200 font-sans selection:bg-cyan-500/30 pb-20">
      {/* Background Matrix Effect Placeholder */}
      <div className="fixed inset-0 pointer-events-none opacity-5 bg-[linear-gradient(rgba(0,255,100,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,100,0.05)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#050b14]/90 backdrop-blur-md border-b border-cyan-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded bg-cyan-950 flex items-center justify-center border border-cyan-500/30 shadow-[0_0_15px_rgba(8,145,178,0.2)]">
              <Shield className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wider text-white font-mono">
                VOXALAS<span className="text-cyan-500">_SYSTEM</span>
              </h1>
              <p className="text-[10px] text-cyan-600 font-mono tracking-[0.2em] uppercase">Cybersecurity Expert Agent</p>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-6 text-xs font-mono text-cyan-700">
             <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>SYSTEM_ONLINE</span>
             <span>BUILD: 2.5.0</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input & Controls */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Quick Simulations Groups */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-lg p-5 shadow-lg">
              <h2 className="text-sm font-bold text-cyan-400 mb-4 flex items-center uppercase tracking-widest font-mono">
                <Zap className="w-4 h-4 mr-2" />
                Quick Simulations
              </h2>
              
              <div className="space-y-4">
                {SCENARIO_GROUPS.map((group) => (
                  <div key={group.title}>
                    <h3 className={`text-[10px] font-mono uppercase tracking-wider mb-2 ${group.color} opacity-80 pl-1`}>
                      {group.title}
                    </h3>
                    <div className="grid grid-cols-1 gap-2">
                      {group.items.map((scenario) => (
                        <button
                          key={scenario.name}
                          onClick={() => runSimulation(scenario.facts)}
                          className={`flex items-center p-2.5 text-left bg-slate-900/50 hover:bg-slate-800 border border-slate-800 hover:border-slate-600 rounded transition-all group relative overflow-hidden`}
                        >
                          <div className={`absolute left-0 top-0 bottom-0 w-1 ${group.color.replace('text-', 'bg-')} opacity-50`}></div>
                          <div className={`p-2 rounded bg-slate-950 mr-3 ${group.color}`}>
                            {scenario.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold text-slate-200 group-hover:text-white font-mono flex items-center justify-between">
                              {scenario.name}
                              <Play className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-cyan-400" />
                            </div>
                            <div className="text-[10px] text-slate-500 truncate">{scenario.description}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Fact Selector */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-lg p-5 shadow-lg">
              <h2 className="text-sm font-bold text-cyan-400 mb-4 flex items-center uppercase tracking-widest font-mono">
                <Activity className="w-4 h-4 mr-2" />
                Manual Fact Entry
              </h2>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_FACTS.map((fact) => (
                  <button
                    key={fact.id}
                    onClick={() => handleAddFact(fact.id)}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-slate-400 hover:text-cyan-200 text-[10px] rounded transition-all duration-200 font-mono uppercase"
                    title={fact.description}
                  >
                    + {fact.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Terminal */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-lg p-1 shadow-lg relative group">
              <div className="absolute top-0 left-0 w-full h-9 bg-slate-900 rounded-t-lg flex items-center px-3 border-b border-slate-800 justify-between z-10">
                <div className="flex items-center">
                  <Terminal className="w-4 h-4 text-slate-500 mr-2" />
                  <span className="text-xs text-slate-500 font-mono">input_stream.log</span>
                </div>
                <button
                  onClick={clearAll}
                  className="text-[10px] bg-slate-800 hover:bg-red-900/30 text-slate-400 hover:text-red-400 px-2 py-1 rounded border border-slate-700 hover:border-red-800 flex items-center font-mono transition-colors"
                >
                  <RefreshCw className="w-3 h-3 mr-1" /> CLEAR
                </button>
              </div>
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="w-full h-48 bg-[#080c14] text-emerald-500 font-mono text-xs p-4 pt-12 rounded-lg outline-none resize-none focus:ring-1 focus:ring-cyan-500/30 border-0 leading-relaxed"
                spellCheck={false}
                placeholder={`// SELECT A SIMULATION OR ENTER FACTS...
public_facing_server
port_3389_open`}
              />
              <div className="absolute bottom-4 right-4 z-10">
                <button
                  onClick={handleAnalyzeClick}
                  disabled={loading}
                  className={`flex items-center space-x-2 px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs tracking-wider rounded font-bold transition-all shadow-[0_0_20px_rgba(8,145,178,0.4)] hover:shadow-[0_0_30px_rgba(8,145,178,0.6)] ${loading ? 'opacity-80 cursor-wait' : ''}`}
                >
                  {loading ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>PROCESSING...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      <span>RUN ANALYSIS</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {error && (
               <div className="p-4 bg-red-950/50 border border-red-500/30 text-red-400 rounded-lg flex items-center animate-pulse">
                 <AlertOctagon className="w-5 h-5 mr-3 flex-shrink-0" />
                 <span className="text-xs font-mono">{error}</span>
               </div>
            )}
          </div>

          {/* Right Column: Output */}
          <div className="lg:col-span-7">
            {result ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                {/* Header Card */}
                <div className={`p-8 rounded-lg border backdrop-blur-sm relative overflow-hidden transition-all duration-500 ${getRiskColor(result.riskLevel)}`}>
                   <div className="absolute top-0 right-0 p-8 opacity-5 transform scale-150 pointer-events-none">
                      <Shield className="w-48 h-48" />
                   </div>
                   <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                     <div>
                       <h3 className="text-xs font-bold opacity-70 font-mono tracking-widest uppercase mb-2 flex items-center">
                         <Activity className="w-3 h-3 mr-2" />
                         Assessment Complete
                       </h3>
                       <div className="flex items-center gap-3">
                         <span className="text-5xl font-black tracking-tighter">
                           {result.riskLevel}
                         </span>
                         <span className="text-xl font-light opacity-60">RISK</span>
                       </div>
                     </div>
                     <div className="text-right">
                       <div className="text-xs font-mono opacity-60 mb-1">VULNERABILITIES DETECTED</div>
                       <div className="text-2xl font-bold font-mono">{result.vulnerabilities.length}</div>
                     </div>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Vulnerabilities */}
                  <div className="bg-[#0f172a] border border-slate-800 rounded-lg flex flex-col shadow-lg overflow-hidden">
                    <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
                      <h4 className="text-red-400 font-bold flex items-center font-mono uppercase tracking-wider text-xs">
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Vulnerabilities
                      </h4>
                      <span className="text-[10px] bg-red-900/30 text-red-400 px-2 py-0.5 rounded border border-red-900/50">
                        {result.vulnerabilities.length} Found
                      </span>
                    </div>
                    <div className="p-6 flex-1 bg-[#0b111e]">
                      {result.vulnerabilities.length > 0 ? (
                        <ul className="space-y-4">
                          {result.vulnerabilities.map((vuln, idx) => (
                            <li key={idx} className="flex items-start text-sm font-mono text-slate-300 group">
                              <span className="text-red-500 mr-3 mt-0.5 text-xs">ERR_0{idx + 1}</span>
                              <span className="group-hover:text-red-300 transition-colors leading-relaxed">{vuln}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-2 opacity-50 py-8">
                          <CheckCircle className="w-8 h-8" />
                          <span className="text-xs font-mono">NO THREATS DETECTED</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="bg-[#0f172a] border border-slate-800 rounded-lg flex flex-col shadow-lg overflow-hidden">
                    <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
                      <h4 className="text-cyan-400 font-bold flex items-center font-mono uppercase tracking-wider text-xs">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Action Plan
                      </h4>
                      <span className="text-[10px] bg-cyan-900/30 text-cyan-400 px-2 py-0.5 rounded border border-cyan-900/50">
                        Remediation
                      </span>
                    </div>
                    <div className="p-6 flex-1 bg-[#0b111e]">
                      {result.recommendations.length > 0 ? (
                        <ul className="space-y-4">
                           {result.recommendations.map((rec, idx) => (
                            <li key={idx} className="flex items-start text-sm text-slate-300">
                               <ArrowRight className="w-4 h-4 mr-3 text-cyan-500 mt-0.5 flex-shrink-0" />
                               <span className="leading-relaxed">{rec}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-2 opacity-50 py-8">
                          <CheckCircle className="w-8 h-8" />
                          <span className="text-xs font-mono">SYSTEM SECURE</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Raw Output Toggle */}
                <div className="pt-4 border-t border-slate-800/50">
                  <details className="group">
                    <summary className="list-none flex items-center cursor-pointer text-[10px] text-slate-600 font-mono hover:text-cyan-500 transition-colors w-fit uppercase tracking-widest">
                      <span className="mr-2 group-open:rotate-90 transition-transform">▶</span> View_System_Logs
                    </summary>
                    <div className="mt-4 p-4 bg-black rounded border border-slate-800 text-xs text-emerald-600/80 font-mono whitespace-pre-wrap max-h-60 overflow-y-auto shadow-inner">
                      {result.rawText}
                    </div>
                  </details>
                </div>

              </div>
            ) : (
              // Empty State
              <div className="h-full flex flex-col items-center justify-center text-center p-12 border border-dashed border-slate-800 rounded-lg bg-[#0f172a]/30">
                <div className="w-24 h-24 rounded-full bg-slate-900/80 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(0,0,0,0.5)] border border-slate-800 relative group">
                  <Lock className="w-10 h-10 text-slate-700 group-hover:text-cyan-600 transition-colors" />
                  <div className="absolute inset-0 border border-cyan-500/20 rounded-full animate-ping opacity-0 group-hover:opacity-100 duration-1000"></div>
                </div>
                <h3 className="text-lg font-bold text-slate-300 mb-2 font-mono tracking-wide">SYSTEM READY</h3>
                <p className="text-slate-500 max-w-sm text-sm mb-8 leading-relaxed">
                  Initiate a diagnostic scan by selecting a <span className="text-cyan-400">Simulation Scenario</span> or manually entering system parameters.
                </p>
                <div className="grid grid-cols-2 gap-3 max-w-xs w-full">
                   <div className="h-1 bg-slate-800 rounded overflow-hidden">
                     <div className="h-full bg-cyan-900/50 w-2/3 animate-pulse"></div>
                   </div>
                   <div className="h-1 bg-slate-800 rounded overflow-hidden">
                     <div className="h-full bg-cyan-900/50 w-1/3 animate-pulse"></div>
                   </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="fixed bottom-0 w-full z-40 bg-[#050b14]/90 border-t border-slate-900 py-3 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center text-slate-600 text-[10px] font-mono">
          <p>VOXALAS SECURITY SYSTEMS // CLASSIFIED</p>
          <div className="flex space-x-6">
             <span className="text-emerald-900">ENCRYPTION: AES-256</span>
             <span>SERVER: US-EAST-1</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;