import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  Search, 
  Star, 
  MessageSquare, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  BarChart3, 
  Clock, 
  Database, 
  FlaskConical, 
  TrendingUp, 
  Info, 
  Loader2,
  Filter,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { cn } from '../utils';
import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

export function ProcurementHub() {
  const [activeTab, setActiveTab] = useState<'discovery' | 'matching'>('discovery');

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Supply Network Intelligence</h2>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest opacity-60">Procurement Strategy Hub • Live Discovery</p>
        </div>
        <div className="flex p-1 bg-muted/40 rounded-xl border border-border/50">
          <button 
            onClick={() => setActiveTab('discovery')}
            className={cn(
              "px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all",
              activeTab === 'discovery' ? "bg-white dark:bg-slate-800 text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            Vendor Discovery
          </button>
          <button 
            onClick={() => setActiveTab('matching')}
            className={cn(
              "px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all",
              activeTab === 'matching' ? "bg-white dark:bg-slate-800 text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            3-Way Analysis
          </button>
        </div>
      </div>

      <div className="animate-in slide-in-from-bottom-4 duration-500">
        {activeTab === 'discovery' ? <VendorDiscoveryView /> : <InvoiceMatchingView />}
      </div>
    </div>
  );
}

function VendorDiscoveryView() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [requestedVendors, setRequestedVendors] = useState<Record<string, boolean>>({});

  const fetchVendors = async (category = '') => {
    try {
      const res = await axios.get(`${API_BASE}/vendors${category ? `?category=${category}` : ''}`);
      setVendors(res.data);
    } catch (err) {
      console.error('Failed to fetch vendors', err);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    fetchVendors(searchTerm);
  };

  return (
    <div className="space-y-8">
      <div className="modern-card p-10 rounded-2xl relative overflow-hidden group border-none shadow-indigo-500/10 shadow-2xl">
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
          <div className="space-y-4 text-center lg:text-left max-w-lg">
            <div className="flex items-center gap-2 justify-center lg:justify-start">
               <span className="px-2 py-0.5 bg-primary/20 rounded-md text-[9px] font-bold uppercase tracking-widest border border-primary/20">Protocol Active</span>
               <TrendingUp size={14} className="text-primary" />
            </div>
            <h3 className="text-3xl font-bold tracking-tight">AI Discovery Agent</h3>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed">Access global pharmaceutical supply networks. Input CAS numbers to trigger real-time rank analytics.</p>
          </div>
          <form onSubmit={handleSearch} className="flex items-center gap-4 w-full lg:w-auto relative z-10">
             <div className="relative flex-1 lg:w-[400px]">
               <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={20} />
               <input 
                 type="text" 
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 placeholder="Search Chemicals, CAS Registry..." 
                 className="w-full pl-14 pr-6 py-4 bg-muted/20 border border-border/50 rounded-xl outline-none text-foreground focus:bg-muted/30 transition-all font-bold text-base placeholder:text-muted-foreground shadow-xl text-foreground"
               />
             </div>
             <button 
               type="submit"
               disabled={isSearching}
               className="bg-primary text-white px-8 py-4 rounded-xl font-bold text-base shadow-lg shadow-primary/20 hover:scale-[1.03] transition-all flex items-center gap-2"
             >
                {isSearching ? <Loader2 className="animate-spin" size={20} /> : 'Rank'}
             </button>
          </form>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] -mr-32 -mt-32 rounded-full pointer-events-none"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? (
          [1,2,3,4].map(i => <div key={i} className="h-80 w-full bg-muted/20 animate-pulse rounded-2xl" />)
        ) : vendors.length > 0 ? (
          vendors.map(v => (
            <div key={v.name} className="modern-card p-6 rounded-2xl bg-card space-y-6 group hover:border-primary/20 transition-all relative overflow-hidden">
               <div className="flex items-start justify-between">
                  <div className="w-12 h-12 bg-primary/5 rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform border border-primary/10">
                     <Truck size={24} />
                  </div>
                  <div className="text-right">
                     <div className="flex items-center justify-end gap-1.5 text-primary">
                        <Star size={16} fill="currentColor" />
                        <span className="font-bold text-xl tracking-tight">{v.score}%</span>
                     </div>
                     <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider mt-1 opacity-50">Score</p>
                  </div>
               </div>
               
               <div className="space-y-4">
                  <h4 className="font-bold text-foreground text-lg tracking-tight group-hover:text-primary transition-colors">{v.name}</h4>
                  <div className="flex flex-wrap gap-2">
                     <span className="text-[9px] font-bold bg-muted/50 text-muted-foreground px-3 py-1 rounded-md border border-border/50 uppercase tracking-wider">
                        {v.category}
                     </span>
                     <span className="text-[9px] font-bold bg-emerald-500/5 text-emerald-600 px-3 py-1 rounded-md border border-emerald-500/10 uppercase tracking-wider">
                        {v.score > 90 ? 'Preferred' : 'Verified'}
                     </span>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted/20 rounded-xl border border-border/10">
                     <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider mb-1 opacity-50">Delivery</p>
                     <p className="text-xs font-bold text-foreground">10-14 DAYS</p>
                  </div>
                  <div className="p-3 bg-muted/20 rounded-xl border border-border/10">
                     <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider mb-1 opacity-50">Quality</p>
                     <div className="flex items-center gap-1.5 mt-1">
                        <div className="h-1.5 w-full bg-muted-foreground/10 rounded-full overflow-hidden">
                           <div className="h-full bg-primary w-[94%]" />
                        </div>
                     </div>
                  </div>
               </div>

               <button 
                 onClick={() => setRequestedVendors(prev => ({...prev, [v.name]: true}))}
                 disabled={requestedVendors[v.name]}
                 className={cn(
                   "w-full flex items-center justify-center gap-3 py-3.5 font-bold transition-all text-foreground text-[10px] uppercase tracking-wider rounded-xl border",
                   requestedVendors[v.name] 
                     ? "bg-emerald-500 text-white border-emerald-500 hover:text-white" 
                     : "bg-muted/50 hover:bg-primary hover:text-white border-border/10"
                 )}
               >
                  {requestedVendors[v.name] ? <>RFQ Sent <CheckCircle size={14} /></> : <>Request RFQ <ArrowRight size={14} /></>}
               </button>
            </div>
          ))
        ) : (
          <div className="col-span-full py-24 modern-card rounded-2xl text-center space-y-4 opacity-30 border-dashed">
             <Database size={40} className="mx-auto" />
             <p className="font-bold uppercase tracking-widest text-xs">Awaiting supply query input...</p>
          </div>
        )}
      </div>
    </div>
  );
}

function InvoiceMatchingView() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      <div className="lg:col-span-1 space-y-6">
        <div className="modern-card p-8 rounded-2xl bg-card space-y-8 relative overflow-hidden">
           <h4 className="font-bold text-foreground text-lg flex items-center gap-3">
              <Clock size={24} className="text-primary" />
              Batch History
           </h4>
           <div className="space-y-3 relative z-10">
              {[1, 2, 3].map(i => (
                <div key={i} onClick={() => alert("Batch " + i + " loaded")} className={cn(
                  "p-4 rounded-xl border transition-all cursor-pointer group",
                  i === 1 ? "bg-primary/10 border-primary shadow-lg shadow-primary/10" : "bg-muted/5 border-border/20 hover:bg-muted/10"
                )}>
                   <p className={cn("text-sm font-bold tracking-tight", i===1 && "text-primary")}>BATCH_OCT_0{i}</p>
                   <p className={cn("text-[9px] font-bold mt-1 uppercase tracking-wider text-muted-foreground opacity-60")}>55 Records • 8 Discrepancies</p>
                   <div className="flex items-center justify-between mt-4">
                      <span className={cn(
                        "text-[8px] font-bold px-2 py-1 rounded-md tracking-wider uppercase",
                        i === 2 ? "bg-emerald-500/10 text-emerald-500" : 
                        i === 1 ? "bg-primary text-white" : "bg-amber-500/10 text-amber-600"
                      )}>{i === 2 ? 'PASSED' : 'PENDING'}</span>
                      <span className={cn("text-[9px] font-bold uppercase text-muted-foreground opacity-40")}>OCT 2{i}</span>
                   </div>
                </div>
              ))}
           </div>
           <button onClick={() => alert("Initializing Neural Matrix...")} className="w-full py-4 brand-gradient text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all">
              New Intelligence Batch
           </button>
        </div>
      </div>

      <div className="lg:col-span-3 space-y-6">
        <div className="modern-card p-10 rounded-2xl bg-card relative overflow-hidden">
           <div className="flex items-center justify-between mb-12 pb-6 border-b border-border/50">
              <div className="flex items-center gap-6">
                 <div className="w-14 h-14 bg-primary/5 rounded-xl flex items-center justify-center text-primary border border-primary/10">
                    <BarChart3 size={28} />
                 </div>
                 <div>
                    <h3 className="font-bold text-foreground text-2xl tracking-tight mb-1">Batch_01 Analysis</h3>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">3-Way Match Pattern Recognition Engine</p>
                 </div>
              </div>
              <div className="flex gap-3">
                 <button className="p-3 bg-muted/30 border border-border/30 rounded-lg hover:bg-primary hover:text-white transition-all text-muted-foreground group">
                    <TrendingUp size={20} />
                 </button>
                 <button className="p-3 bg-muted/30 border border-border/30 rounded-lg hover:bg-primary hover:text-white transition-all text-muted-foreground group">
                    <MessageSquare size={20} />
                 </button>
              </div>
           </div>

           <div className="space-y-3">
              {[
                { po: 'PO-2024-001', grn: 'G-7721', inv: 'V-9172', status: 'MATCHED', val: '₹14.2L' },
                { po: 'PO-2024-002', grn: 'G-7722', inv: 'V-9173', status: 'DISCREPANCY', val: '₹8.7L' },
                { po: 'PO-2024-003', grn: 'G-7723', inv: 'V-9174', status: 'MATCHED', val: '₹22.1L' },
                { po: 'PO-2024-004', grn: 'G-7724', inv: 'V-9175', status: 'PENDING', val: '₹5.4L' },
              ].map((item, idx) => (
                <div key={idx} className="grid grid-cols-4 items-center p-5 bg-muted/5 border border-border/10 rounded-xl hover:bg-muted/10 transition-all group/row cursor-pointer">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-background dark:bg-white/5 rounded-lg border border-border/20 flex items-center justify-center text-muted-foreground group-hover/row:text-primary transition-colors shadow-sm">
                         <FileText size={18} />
                      </div>
                      <span className="text-sm font-bold text-foreground tracking-tight">{item.po}</span>
                   </div>
                   <div className="text-center">
                      <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider mb-0.5 opacity-50">Goods Receipt</p>
                      <p className="text-xs text-foreground font-bold">{item.grn}</p>
                   </div>
                   <div className="text-center">
                      <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider mb-0.5 opacity-50">Vendor Invoice</p>
                      <p className="text-xs text-foreground font-bold">{item.inv}</p>
                   </div>
                   <div className="flex justify-end gap-6 items-center">
                      <p className="text-sm font-bold text-foreground">{item.val}</p>
                      <span className={cn(
                        "text-[8px] font-bold px-4 py-1.5 rounded-lg border shadow-sm min-w-[110px] text-center uppercase tracking-wider",
                        item.status === 'MATCHED' ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-600" :
                        item.status === 'DISCREPANCY' ? "bg-rose-500/5 border-rose-500/10 text-rose-600" : "bg-amber-500/5 border-amber-500/10 text-amber-600"
                      )}>
                         {item.status}
                      </span>
                   </div>
                </div>
              ))}
           </div>

           <div className="mt-12 pt-8 border-t border-border/50 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex gap-12">
                 <div className="text-center">
                    <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest mb-2 opacity-50">Match Rate</p>
                    <p className="text-3xl font-bold text-emerald-500 tracking-tight">84%</p>
                 </div>
                 <div className="text-center">
                    <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest mb-2 opacity-50">Agent Alerts</p>
                    <p className="text-3xl font-bold text-primary tracking-tight">12</p>
                 </div>
                 <div className="text-center">
                    <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest mb-2 opacity-50">Risk Flux</p>
                    <p className="text-3xl font-bold text-rose-500 tracking-tight">4.2%</p>
                 </div>
              </div>
              <button className="px-10 py-4 brand-gradient text-white rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.03] transition-all">
                 Finalize Audit Policy
              </button>
           </div>
        </div>
      </div>
    </div>
  );
}
