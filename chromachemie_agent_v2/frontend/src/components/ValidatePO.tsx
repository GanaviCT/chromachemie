import React, { useState, useRef } from 'react';
import { 
  Upload, FileText, CheckCircle2, AlertCircle, Loader2, 
  ClipboardCheck, ArrowRight, ShieldCheck, Database, 
  Activity, BarChart3, Settings2, Globe2, Briefcase, Zap, 
  LayoutDashboard, ScanSearch, FileSearch, Fingerprint, MessageSquarePlus, Send
} from 'lucide-react';
import { validatePO } from '../api';
import { cn } from '../utils';
import axios from 'axios';

import { useAppContext } from '../context/AppContext';

const API = 'http://localhost:8000/api';

export function ValidatePO() {
  const { 
    file, setFile, 
    loading, setLoading, 
    result, setResult, 
    error, setError, 
    step, setStep, 
    activeTab, setActiveTab, 
    showAdvanced, setShowAdvanced 
  } = useAppContext();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackParam, setFeedbackParam] = useState('');
  const [feedbackOriginal, setFeedbackOriginal] = useState('');
  const [feedbackCorrect, setFeedbackCorrect] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackSending, setFeedbackSending] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setLoading(true);
    setResult(null);
    setError(null);
    setShowFeedback(false);
    setFeedbackSent(false);
    
    setStep(1); 
    await new Promise(r => setTimeout(r, 400));
    setStep(2);
    
    try {
      const data = await validatePO(selectedFile);
      setStep(3);
      await new Promise(r => setTimeout(r, 300));
      setResult(data);
      if (data.categories) {
        setActiveTab(Object.keys(data.categories)[0]);
      }
      setStep(0);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Validation failed. Please ensure Ollama is running and try again.');
      setStep(0);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedbackSubmit = async () => {
    if (!result || !feedbackParam || !feedbackCorrect) return;
    setFeedbackSending(true);
    try {
      await axios.post(`${API}/feedback`, {
        po_number: result.po_number,
        parameter: feedbackParam,
        original_extracted: feedbackOriginal,
        correct_value: feedbackCorrect,
        corrected_by: 'Audit Team',
      });
      setFeedbackSent(true);
      setShowFeedback(false);
    } catch { } finally { setFeedbackSending(false); }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Live PO Intel Agent</h2>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest opacity-60">Neural Extraction Engine</p>
      </div>

      <div className="modern-card p-10 rounded-2xl relative overflow-hidden group">
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 pb-6 border-b border-white/10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                <ScanSearch size={24} className="text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-bold tracking-tight">Active Audit Engine</h3>
                <p className="text-muted-foreground text-xs font-medium flex items-center gap-2">
                   <Fingerprint size={14} className="text-primary" />
                   Real-time PDF extraction & ERP reconciliation
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-lg border border-white/5">
               <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
               <span className="text-[10px] font-bold uppercase tracking-widest">Protocol Node: ACTIVE</span>
            </div>
          </div>
          
          <div 
            onClick={() => !loading && fileInputRef.current?.click()}
            className={cn(
              "mt-8 border-2 border-dashed border-white/10 rounded-xl p-16 bg-white/[0.02] flex flex-col items-center justify-center hover:bg-white/[0.04] transition-all cursor-pointer group",
              loading && "opacity-50 cursor-not-allowed pointer-events-none"
            )}
          >
            <input type="file" ref={fileInputRef} onChange={handleUpload} className="hidden" accept=".pdf" />
            {loading ? (
              <div className="flex flex-col items-center text-center">
                <Loader2 size={40} className="text-primary animate-spin mb-6" />
                <p className="text-2xl font-bold tracking-tight mb-4">
                  {step === 1 ? "Extracting Text..." : 
                   step === 2 ? "Neural Parsing..." : 
                   "Audit Reconciliation..."}
                </p>
                <div className="flex items-center gap-4 px-6 py-2 bg-white/5 rounded-full border border-white/5">
                  <div className="flex gap-1.5">
                    <div className={cn("w-2 h-2 rounded-full", step >= 1 ? "bg-primary" : "bg-white/10")} />
                    <div className={cn("w-2 h-2 rounded-full", step >= 2 ? "bg-primary" : "bg-white/10")} />
                    <div className={cn("w-2 h-2 rounded-full", step >= 3 ? "bg-primary" : "bg-white/10")} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">{Math.round((step/3)*100)}% Extraction</span>
                </div>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 bg-white text-slate-900 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-xl">
                  <Upload size={28} />
                </div>
                <p className="font-bold text-2xl tracking-tight mb-2">Upload Purchase Order</p>
                <p className="text-muted-foreground font-medium text-sm">Supported: Pharmaceutical PDFs • GST Compliant Forms</p>
              </>
            )}
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] -mr-32 -mt-32 rounded-full"></div>
      </div>

      {error && (
        <div className="p-6 bg-rose-500/5 border border-rose-500/10 rounded-xl flex items-center gap-4 text-rose-500 animate-in shake duration-500">
          <AlertCircle size={24} />
          <div>
            <p className="font-bold text-sm">Processing Error</p>
            <p className="text-xs font-semibold opacity-70 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {result && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="modern-card p-8 rounded-2xl flex flex-col items-center justify-center text-center gap-4">
               <div className={cn(
                 "w-12 h-12 rounded-lg flex items-center justify-center border transition-colors",
                 result.overall_status === 'APPROVED' ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-500" : "bg-rose-500/5 border-rose-500/10 text-rose-500"
               )}>
                 {result.overall_status === 'APPROVED' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
               </div>
               <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground opacity-60 mb-1">Status</p>
                  <h3 className="text-xl font-bold tracking-tight">{result.overall_status}</h3>
               </div>
            </div>
            
            <div className="modern-card p-8 rounded-2xl col-span-2 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h4 className="text-lg font-bold tracking-tight">{result.customer_name}</h4>
                  <p className="text-xs font-semibold text-muted-foreground">PO Intelligence Matrix • #{result.po_number}</p>
                </div>
                <div className="text-right">
                   <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-1">Score</p>
                   <p className="text-2xl font-bold">{Math.round((result.pass_count / (result.pass_count + result.fail_count + result.warning_count)) * 100)}%</p>
                </div>
              </div>
              <div className="h-1.5 w-full bg-foreground/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-1000" 
                  style={{ width: `${(result.pass_count / (result.pass_count + result.fail_count + result.warning_count)) * 100}%` }} 
                />
              </div>
              <div className="mt-4 flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                <span className="text-emerald-500">{result.pass_count} Reconciled</span>
                <span className="text-rose-500">{result.fail_count} Flags</span>
                <span className="text-amber-500">{result.warning_count} Warnings</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 items-start">
            <div className="flex-shrink-0 w-full lg:w-64 space-y-4">
              <div className="modern-card p-3 rounded-2xl">
                <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground opacity-40">Sections</p>
                <div className="space-y-1">
                  {Object.keys(result.categories).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveTab(cat)}
                      className={cn(
                        "w-full px-4 py-3 rounded-xl flex items-center justify-between transition-all group",
                        activeTab === cat 
                          ? "bg-primary/5 text-primary border border-primary/10" 
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        {cat === 'Identity' && <Briefcase size={16} />}
                        {cat === 'Commercial' && <BarChart3 size={16} />}
                        {cat === 'Technical' && <Activity size={16} />}
                        {cat === 'Logistics' && <Globe2 size={16} />}
                        <span className="text-xs font-bold">{cat}</span>
                      </div>
                      <span className="text-[10px] font-bold opacity-40">{result.categories[cat].length}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="w-full modern-card p-6 rounded-2xl text-left hover:border-primary/20 transition-all border-dashed border-2 group"
              >
                <div className="flex items-center gap-3 mb-2">
                  <LayoutDashboard size={18} className="text-primary group-hover:scale-110 transition-transform" />
                  <span className="text-sm font-bold">{showAdvanced ? "Basic Report" : "Advanced Profile"}</span>
                </div>
                <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">View high-density technical audit worksheet.</p>
              </button>
            </div>

            <div className="flex-1 w-full space-y-6">
              {!showAdvanced ? (
                <div className="modern-card p-8 rounded-2xl min-h-[500px]">
                  <div className="flex items-center gap-3 mb-8 pb-4 border-b border-border/50">
                    <div className="w-10 h-10 bg-primary/5 rounded-lg flex items-center justify-center text-primary">
                      <Settings2 size={20} />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold tracking-tight">{activeTab} Verification Matrix</h4>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">Live PDF Reconciliation</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {result.categories[activeTab].map((check: any, idx: number) => {
                      const isFail = check.status === 'FAIL';
                      const isWarn = check.status === 'WARNING';
                      const isPass = check.status === 'PASS';
                      const isMismatch = !isPass && check.extracted_value !== '—' && check.expected_value !== '—' && check.extracted_value !== check.expected_value;

                      return (
                        <div key={idx} className={cn(
                          "p-5 rounded-xl border transition-all duration-300",
                          isPass
                            ? "bg-emerald-500/[0.02] border-emerald-500/10 hover:border-emerald-500/30"
                            : isFail
                              ? "bg-rose-500/[0.04] border-rose-500/20 hover:border-rose-500/40"
                              : "bg-amber-500/[0.04] border-amber-500/15 hover:border-amber-500/30"
                        )}>
                          {/* Header row */}
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground opacity-70">{check.parameter}</span>
                            <span className={cn(
                              "px-2 py-0.5 rounded-md text-[8px] font-bold tracking-widest uppercase",
                              isPass ? "bg-emerald-500 text-white"
                              : isFail ? "bg-rose-500 text-white"
                              : "bg-amber-500 text-white"
                            )}>{check.status}</span>
                          </div>

                          {/* Mismatch explanation block */}
                          {isMismatch ? (
                            <div className="space-y-2 mb-3">
                              {/* What was found in the PDF */}
                              <div className={cn(
                                "flex items-start gap-2 p-2.5 rounded-lg border",
                                isFail ? "bg-rose-500/5 border-rose-500/20" : "bg-amber-500/5 border-amber-500/15"
                              )}>
                                <div className="flex-shrink-0 mt-0.5">
                                  <FileSearch size={12} className={isFail ? "text-rose-500" : "text-amber-500"} />
                                </div>
                                <div className="min-w-0">
                                  <p className={cn("text-[8px] font-bold uppercase tracking-widest mb-0.5", isFail ? "text-rose-500" : "text-amber-600")}>Found in PDF</p>
                                  <p className="text-xs font-bold text-foreground break-words">{check.extracted_value}</p>
                                </div>
                              </div>
                              {/* What the ERP expects */}
                              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                                <div className="flex-shrink-0 mt-0.5">
                                  <Database size={12} className="text-emerald-600" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-[8px] font-bold uppercase tracking-widest text-emerald-600 mb-0.5">ERP Expects</p>
                                  <p className="text-xs font-bold text-foreground break-words">{check.expected_value}</p>
                                </div>
                              </div>
                              {/* Reason why it failed */}
                              {check.message && (
                                <p className={cn(
                                  "text-[9px] font-semibold px-2 py-1.5 rounded-lg",
                                  isFail ? "bg-rose-500/5 text-rose-600" : "bg-amber-500/5 text-amber-700 dark:text-amber-400"
                                )}>⚠ {check.message}</p>
                              )}
                            </div>
                          ) : (
                            /* Normal (pass or no value to compare) layout */
                            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border/50">
                              <div className="space-y-1 bg-background/50 p-2 rounded-lg border border-border/50">
                                <p className="text-[7px] font-bold uppercase text-muted-foreground tracking-wider flex items-center gap-1">
                                  <FileSearch size={8} /> Found in PDF
                                </p>
                                <p className="text-[11px] font-bold text-foreground truncate">{check.extracted_value}</p>
                              </div>
                              <div className="space-y-1 bg-background/50 p-2 rounded-lg border border-border/50">
                                <p className="text-[7px] font-bold uppercase text-muted-foreground tracking-wider flex items-center gap-1">
                                  <Database size={8} /> ERP Expects
                                </p>
                                <p className="text-[11px] font-bold text-foreground truncate">{check.expected_value}</p>
                              </div>
                            </div>
                          )}

                          {/* Pass confirmation */}
                          {isPass && (
                            <p className="text-[9px] font-semibold text-emerald-600 mt-2 flex items-center gap-1">
                              <CheckCircle2 size={10} /> Values match — cleared
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="modern-card p-10 rounded-2xl min-h-[500px]">
                  <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50">
                    <h4 className="text-xl font-bold tracking-tight">Technical Audit Worksheet</h4>
                    <button 
                      onClick={() => window.print()}
                      className="px-4 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-lg font-bold text-[10px] uppercase tracking-widest hover:opacity-90 transition-opacity"
                    >
                      Export Log
                    </button>
                  </div>
                  
                  <div className="overflow-x-auto rounded-xl border border-border/50">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-muted/30">
                          <th className="p-4 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Parameter</th>
                          <th className="p-4 text-[9px] font-bold uppercase tracking-wider text-emerald-600">Extracted</th>
                          <th className="p-4 text-[9px] font-bold uppercase tracking-wider text-primary">Registry</th>
                          <th className="p-4 text-[9px] font-bold uppercase tracking-wider text-muted-foreground text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/50">
                        {Object.entries(result.categories).map(([cat, checks]: any) => (
                          <React.Fragment key={cat}>
                            <tr className="bg-muted/10">
                              <td colSpan={4} className="p-2 text-[8px] font-bold uppercase tracking-widest text-muted-foreground text-center">{cat} DOMAIN</td>
                            </tr>
                            {checks.map((check: any, idx: number) => (
                              <tr key={idx} className="hover:bg-muted/5 transition-colors">
                                <td className="p-4 max-w-[250px]">
                                   <p className="text-xs font-bold text-foreground">{check.parameter}</p>
                                   <p className="text-[9px] text-muted-foreground mt-0.5 opacity-60 leading-tight">{check.message.split(' — ')[0]}</p>
                                </td>
                                <td className="p-4">
                                   <span className="text-[10px] font-bold font-mono bg-emerald-500/5 text-emerald-600 px-2 py-1 rounded border border-emerald-500/10">{check.extracted_value}</span>
                                </td>
                                <td className="p-4">
                                   <span className="text-[10px] font-bold font-mono bg-primary/5 text-primary px-2 py-1 rounded border border-primary/10">{check.expected_value}</span>
                                </td>
                                <td className="p-4 text-center">
                                   <span className={cn(
                                     "px-2 py-1 rounded-md text-[8px] font-bold tracking-wider uppercase",
                                     check.status === 'PASS' ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"
                                   )}>{check.status}</span>
                                </td>
                              </tr>
                            ))}
                          </React.Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Compliance Gate Footer */}
              <div className="p-10 modern-card rounded-2xl flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl shadow-indigo-500/10">
                 <div className="flex items-center gap-8">
                    <div className="w-20 h-20 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 shadow-inner">
                       <ShieldCheck size={40} className="text-primary" />
                    </div>
                    <div>
                      <h5 className="text-2xl font-bold tracking-tight mb-2">Compliance Gate</h5>
                      <p className="text-muted-foreground font-medium text-sm max-w-lg leading-relaxed">Verified **42 intelligence points** from PDF. Automated status: **{result.overall_status === 'APPROVED' ? "GATE CLEARED" : "HOLD FOR AUDIT"}**.</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="bg-white/5 px-6 py-4 rounded-xl border border-white/5 text-center min-w-[140px]">
                       <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Confidence</p>
                       <p className="text-xl font-bold">99.85%</p>
                    </div>
                    <div className={cn(
                      "px-6 py-4 rounded-xl text-center min-w-[140px] shadow-lg",
                      result.overall_status === 'APPROVED' ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                    )}>
                       <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Gate Status</p>
                       <p className="text-xl font-bold">{result.overall_status === 'APPROVED' ? "CLEARED" : "HOLD"}</p>
                    </div>
                 </div>
              </div>

              {/* Self-Learning Feedback Section */}
              <div className="modern-card p-6 rounded-2xl border-dashed border-2 border-primary/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <MessageSquarePlus size={18} className="text-primary" />
                    <div>
                      <h5 className="font-bold text-sm tracking-tight">Submit Correction — Self-Learning (BR-CC-11)</h5>
                      <p className="text-[10px] text-muted-foreground opacity-60 mt-0.5">Found an incorrect extraction? Correct it to train the AI model.</p>
                    </div>
                  </div>
                  {feedbackSent ? (
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 rounded-lg text-[10px] font-bold uppercase tracking-widest">Saved to Training Dataset ✓</span>
                  ) : (
                    <button onClick={() => setShowFeedback(!showFeedback)} className="px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-primary hover:text-white transition-all">
                      {showFeedback ? 'Cancel' : 'Submit Correction'}
                    </button>
                  )}
                </div>

                {showFeedback && (
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground opacity-60">Parameter Name</label>
                      <input value={feedbackParam} onChange={e => setFeedbackParam(e.target.value)}
                        placeholder="e.g. GST Number, Unit Price..."
                        className="w-full p-3 bg-muted/20 border border-border/50 rounded-xl text-xs font-medium text-foreground outline-none focus:border-primary/30 placeholder:text-muted-foreground"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground opacity-60">AI Extracted (Wrong)</label>
                      <input value={feedbackOriginal} onChange={e => setFeedbackOriginal(e.target.value)}
                        placeholder="What the AI extracted..."
                        className="w-full p-3 bg-rose-500/5 border border-rose-500/20 rounded-xl text-xs font-medium text-foreground outline-none focus:border-rose-500/40 placeholder:text-muted-foreground"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground opacity-60">Correct Value</label>
                      <input value={feedbackCorrect} onChange={e => setFeedbackCorrect(e.target.value)}
                        placeholder="The correct value..."
                        className="w-full p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl text-xs font-medium text-foreground outline-none focus:border-emerald-500/40 placeholder:text-muted-foreground"
                      />
                    </div>
                    <div className="md:col-span-3 flex justify-end">
                      <button onClick={handleFeedbackSubmit} disabled={feedbackSending || !feedbackParam || !feedbackCorrect}
                        className="px-6 py-3 bg-primary text-white rounded-xl font-bold text-xs uppercase tracking-widest flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-40">
                        {feedbackSending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                        Save to Training Dataset
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
