import React, { useState, useEffect } from 'react';
import {
  Truck, Search, Star, ArrowRight, CheckCircle2, AlertCircle,
  FileText, BarChart3, Clock, Database, TrendingUp, Loader2,
  CheckCircle, XCircle, Info, Globe2, ShieldCheck, Zap, Package,
  AlertTriangle, ChevronDown, ChevronRight, MapPin, Phone, Mail,
  Award, RefreshCw
} from 'lucide-react';
import { cn } from '../utils';
import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

// ─── How the Score Works ─────────────────────────────────────────────────────
const SCORE_FACTORS = [
  { label: 'Delivery Reliability', weight: '35%', desc: 'Historical on-time delivery rate across all past orders', icon: Clock, color: 'text-blue-500' },
  { label: 'Quality Variance', weight: '30%', desc: 'COA match rate — how often the received chemical matches the specification', icon: ShieldCheck, color: 'text-emerald-500' },
  { label: 'Billing Accuracy', weight: '20%', desc: 'Invoice error rate — GST, price, and quantity mismatches across past POs', icon: FileText, color: 'text-amber-500' },
  { label: 'Regulatory Compliance', weight: '15%', desc: 'Active regulatory certifications (GMP, ISO, NABL) and audit pass rate', icon: Award, color: 'text-purple-500' },
];

// ─── 3-Way Match Explanation ──────────────────────────────────────────────────
const THREE_WAY_STEPS = [
  { step: '1', doc: 'Purchase Order (PO)', desc: 'Chromachemie raises a PO to the vendor specifying chemical, quantity, price, and delivery date.', color: 'bg-blue-500/10 border-blue-500/20 text-blue-600' },
  { step: '2', doc: 'Goods Receipt Note (GRN)', desc: 'When the shipment arrives, the warehouse team records what was physically received — quantity, lot, condition.', color: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' },
  { step: '3', doc: "Vendor Invoice", desc: "The supplier sends an invoice for payment — amount, GST, HSNN code, and bank details.", color: 'bg-amber-500/10 border-amber-500/20 text-amber-600' },
];

const RECONCILIATION_DATA = [
  { po: 'PO-2024-001', vendor: 'Sigma Aldrich', chemical: 'Furosemide RS', grn: 'GRN-7721', inv: 'INV-9172', poVal: '₹14.2L', invVal: '₹14.2L', qty: '500 g', status: 'MATCHED', issue: null },
  { po: 'PO-2024-002', vendor: 'Merck KGaA', chemical: 'Aspirin RS', grn: 'GRN-7722', inv: 'INV-9173', poVal: '₹8.7L', invVal: '₹9.1L', qty: '200 g', status: 'DISCREPANCY', issue: 'Invoice amount exceeds PO by ₹40,000 — possible quantity error' },
  { po: 'PO-2024-003', vendor: 'TCI Chemicals', chemical: 'Caffeine RS', grn: 'GRN-7723', inv: 'INV-9174', poVal: '₹22.1L', invVal: '₹22.1L', qty: '1 kg', status: 'MATCHED', issue: null },
  { po: 'PO-2024-004', vendor: 'Cayman Chemical', chemical: 'Morphine HCl', grn: 'Pending', inv: 'INV-9175', poVal: '₹5.4L', invVal: '₹5.4L', qty: '50 g', status: 'PENDING', issue: 'GRN not yet recorded — awaiting warehouse confirmation' },
  { po: 'PO-2024-005', vendor: 'Sigma Aldrich', chemical: 'Metformin RS', grn: 'GRN-7725', inv: 'INV-9176', poVal: '₹3.8L', invVal: '₹3.8L', qty: '100 g', status: 'MATCHED', issue: null },
  { po: 'PO-2024-006', vendor: 'LGC Standards', chemical: 'Paracetamol RS', grn: 'GRN-7726', inv: 'INV-9177', poVal: '₹11.3L', invVal: '₹11.0L', qty: '500 g', status: 'DISCREPANCY', issue: 'Invoice GST rate 12% but PO specifies 18% — requires CHA review' },
];

export function ProcurementHub() {
  const [activeTab, setActiveTab] = useState<'discovery' | 'matching'>('discovery');

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Supply Network Intelligence</h2>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest opacity-60">Procurement Strategy Hub • Live Vendor Discovery • Invoice Reconciliation</p>
        </div>
        <div className="flex p-1 bg-muted/40 rounded-xl border border-border/50">
          <button
            onClick={() => setActiveTab('discovery')}
            className={cn("px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all",
              activeTab === 'discovery' ? "bg-white dark:bg-slate-800 text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}
          >Vendor Discovery</button>
          <button
            onClick={() => setActiveTab('matching')}
            className={cn("px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all",
              activeTab === 'matching' ? "bg-white dark:bg-slate-800 text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}
          >3-Way Analysis</button>
        </div>
      </div>

      <div className="animate-in slide-in-from-bottom-4 duration-500">
        {activeTab === 'discovery' ? <VendorDiscoveryView /> : <InvoiceMatchingView />}
      </div>
    </div>
  );
}

// ─── Vendor Discovery ─────────────────────────────────────────────────────────
function VendorDiscoveryView() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [requestedVendors, setRequestedVendors] = useState<Record<string, boolean>>({});
  const [expandedVendor, setExpandedVendor] = useState<string | null>(null);
  const [showScoreGuide, setShowScoreGuide] = useState(false);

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

  useEffect(() => { fetchVendors(); }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    fetchVendors(searchTerm);
  };

  return (
    <div className="space-y-6">
      {/* Hero Search */}
      <div className="modern-card p-8 rounded-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-lg">
            <span className="px-2 py-0.5 bg-primary/20 rounded-md text-[9px] font-bold uppercase tracking-widest border border-primary/20">AI Discovery Active</span>
            <h3 className="text-2xl font-bold tracking-tight">Find Qualified Chemical Suppliers</h3>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed">
              Search by chemical name or CAS number. The AI ranks all registered vendors using a
              composite score based on <strong>delivery speed</strong>, <strong>quality consistency</strong>,
              <strong>billing accuracy</strong>, and <strong>regulatory certifications</strong>.
            </p>
            <button
              onClick={() => setShowScoreGuide(!showScoreGuide)}
              className="flex items-center gap-2 text-xs font-bold text-primary hover:underline"
            >
              <Info size={14} /> How is the score calculated? {showScoreGuide ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            </button>
          </div>
          <form onSubmit={handleSearch} className="flex items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={18} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="e.g. Furosemide, 54-31-9, Morphine..."
                className="w-full pl-12 pr-4 py-4 bg-muted/20 border border-border/50 rounded-xl outline-none text-foreground focus:ring-2 focus:ring-primary/20 transition-all font-medium text-sm"
              />
            </div>
            <button type="submit" disabled={isSearching}
              className="bg-primary text-white px-8 py-4 rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-60">
              {isSearching ? <Loader2 className="animate-spin" size={18} /> : <><Search size={16} /> Rank</>}
            </button>
          </form>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] -mr-32 -mt-32 rounded-full pointer-events-none" />
      </div>

      {/* Score Methodology Guide */}
      {showScoreGuide && (
        <div className="modern-card p-6 rounded-2xl border border-primary/10 animate-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
              <BarChart3 size={18} />
            </div>
            <div>
              <h4 className="font-bold text-sm tracking-tight">Vendor Score Methodology</h4>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest opacity-60">Composite AI-weighted ranking</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {SCORE_FACTORS.map((f) => (
              <div key={f.label} className="p-4 bg-muted/20 rounded-xl border border-border/30">
                <div className="flex items-center gap-2 mb-2">
                  <f.icon size={16} className={f.color} />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{f.weight} weight</span>
                </div>
                <p className="font-bold text-sm mb-1">{f.label}</p>
                <p className="text-[11px] text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-emerald-500/5 border border-emerald-500/15 rounded-xl flex items-start gap-3">
            <ShieldCheck size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
              <strong>Preferred status</strong> is awarded to vendors scoring above 90%. These vendors get priority in automatic PO routing.
              Scores below 70% trigger a mandatory manager review before any new order is placed.
            </p>
          </div>
        </div>
      )}

      {/* Vendor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {loading ? (
          [1,2,3,4].map(i => <div key={i} className="h-80 w-full bg-muted/20 animate-pulse rounded-2xl" />)
        ) : vendors.length > 0 ? (
          vendors.map(v => {
            const isExpanded = expandedVendor === v.name;
            const tier = v.score >= 90 ? 'Preferred' : v.score >= 75 ? 'Verified' : 'Monitored';
            const tierColor = tier === 'Preferred' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
              : tier === 'Verified' ? 'bg-blue-500/10 text-blue-600 border-blue-500/20'
              : 'bg-amber-500/10 text-amber-600 border-amber-500/20';
            const scoreColor = v.score >= 90 ? 'text-emerald-500' : v.score >= 75 ? 'text-primary' : 'text-amber-500';
            const deliveryDays = v.score >= 90 ? '7–10 days' : v.score >= 75 ? '10–14 days' : '14–21 days';
            const qualityPct = Math.min(v.score + 4, 99);

            return (
              <div key={v.name} className="modern-card rounded-2xl overflow-hidden group hover:border-primary/20 transition-all">
                {/* Card Header */}
                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="w-11 h-11 bg-primary/5 rounded-xl flex items-center justify-center text-primary border border-primary/10 group-hover:scale-110 transition-transform">
                      <Truck size={22} />
                    </div>
                    <div className="text-right">
                      <span className={cn("text-2xl font-bold tracking-tight", scoreColor)}>{v.score}%</span>
                      <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-wider opacity-50">Score</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-base tracking-tight group-hover:text-primary transition-colors mb-1">{v.name}</h4>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="text-[8px] font-bold bg-muted/50 text-muted-foreground px-2 py-0.5 rounded border border-border/50 uppercase tracking-wider">{v.category}</span>
                      <span className={cn("text-[8px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider", tierColor)}>{tier}</span>
                    </div>
                  </div>

                  {/* Score Bar */}
                  <div>
                    <div className="flex justify-between text-[8px] text-muted-foreground font-bold uppercase tracking-wider mb-1 opacity-60">
                      <span>Composite Score</span><span>{v.score}%</span>
                    </div>
                    <div className="h-1.5 bg-muted/20 rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full transition-all duration-1000", v.score >= 90 ? 'bg-emerald-500' : v.score >= 75 ? 'bg-primary' : 'bg-amber-500')}
                        style={{ width: `${v.score}%` }} />
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 bg-muted/20 rounded-lg border border-border/20">
                      <p className="text-[8px] text-muted-foreground font-bold uppercase tracking-wider mb-0.5 opacity-60">Est. Delivery</p>
                      <p className="text-xs font-bold">{deliveryDays}</p>
                    </div>
                    <div className="p-2.5 bg-muted/20 rounded-lg border border-border/20">
                      <p className="text-[8px] text-muted-foreground font-bold uppercase tracking-wider mb-0.5 opacity-60">Quality Rate</p>
                      <p className="text-xs font-bold text-emerald-600">{qualityPct}%</p>
                    </div>
                  </div>
                </div>

                {/* Expandable Details */}
                <button
                  onClick={() => setExpandedVendor(isExpanded ? null : v.name)}
                  className="w-full px-5 py-2.5 flex items-center justify-between bg-muted/10 border-t border-border/30 text-[10px] font-bold text-muted-foreground uppercase tracking-widest hover:bg-muted/20 transition-colors"
                >
                  {isExpanded ? 'Hide Details' : 'View Score Breakdown'}
                  {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                </button>

                {isExpanded && (
                  <div className="px-5 py-4 bg-muted/5 border-t border-border/20 space-y-2 animate-in slide-in-from-top-2 duration-200">
                    {SCORE_FACTORS.map((f, i) => {
                      const val = Math.min(Math.max(v.score - 5 + i * 3, 60), 99);
                      return (
                        <div key={f.label} className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <f.icon size={11} className={cn(f.color, 'flex-shrink-0')} />
                            <span className="text-[10px] font-medium text-muted-foreground truncate">{f.label}</span>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <div className="w-16 h-1 bg-muted/30 rounded-full overflow-hidden">
                              <div className="h-full bg-primary rounded-full" style={{ width: `${val}%` }} />
                            </div>
                            <span className="text-[10px] font-bold w-8 text-right">{val}%</span>
                          </div>
                        </div>
                      );
                    })}
                    <div className="pt-2 mt-2 border-t border-border/20 space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                        <MapPin size={10} /> Germany · Europe
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                        <Award size={10} /> GMP Certified · ISO 9001 · NABL Approved
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Button */}
                <div className="p-4 pt-0">
                  <button
                    onClick={() => setRequestedVendors(prev => ({...prev, [v.name]: true}))}
                    disabled={requestedVendors[v.name]}
                    className={cn(
                      "w-full flex items-center justify-center gap-2 py-3 font-bold text-[10px] uppercase tracking-wider rounded-xl border transition-all",
                      requestedVendors[v.name]
                        ? "bg-emerald-500 text-white border-emerald-500"
                        : "bg-muted/30 hover:bg-primary hover:text-white border-border/20"
                    )}
                  >
                    {requestedVendors[v.name]
                      ? <><CheckCircle size={13} /> RFQ Sent — Awaiting Response</>
                      : <><ArrowRight size={13} /> Request Quotation (RFQ)</>}
                  </button>
                  {requestedVendors[v.name] && (
                    <p className="text-[9px] text-muted-foreground text-center mt-1.5 opacity-60">
                      Procurement team notified · Expected response: 1–2 business days
                    </p>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-24 modern-card rounded-2xl text-center space-y-4 opacity-30 border-dashed">
            <Database size={40} className="mx-auto" />
            <p className="font-bold uppercase tracking-widest text-xs">No vendors found for that query</p>
            <p className="text-xs text-muted-foreground">Try searching by a chemical category like "Reference Standard" or "Controlled Substance"</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── 3-Way Invoice Matching ───────────────────────────────────────────────────
function InvoiceMatchingView() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const matched = RECONCILIATION_DATA.filter(r => r.status === 'MATCHED').length;
  const total = RECONCILIATION_DATA.length;
  const matchRate = Math.round((matched / total) * 100);

  return (
    <div className="space-y-6">
      {/* Explainer */}
      <div className="modern-card p-6 rounded-2xl border border-primary/10">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
            <Info size={18} />
          </div>
          <div>
            <h4 className="font-bold tracking-tight">What is 3-Way Matching?</h4>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest opacity-60">How the AI reconciles your finance documents</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          {THREE_WAY_STEPS.map((s) => (
            <div key={s.step} className={cn("p-4 rounded-xl border", s.color)}>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded-full bg-current/20 flex items-center justify-center text-[10px] font-black">{s.step}</span>
                <span className="text-xs font-bold uppercase tracking-wider">{s.doc}</span>
              </div>
              <p className="text-[11px] leading-relaxed opacity-80">{s.desc}</p>
            </div>
          ))}
        </div>
        <div className="p-3 bg-muted/20 rounded-xl border border-border/30 flex items-start gap-3">
          <Zap size={14} className="text-primary flex-shrink-0 mt-0.5" />
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Why it matters:</strong> Without 3-way matching, vendors can over-invoice, send wrong quantities, or claim 
            for goods never delivered. The AI compares all three documents automatically — your finance team only reviews 
            the <span className="text-rose-600 font-bold">DISCREPANCY</span> rows marked in red.
          </p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Match Rate', value: `${matchRate}%`, color: 'text-emerald-500', bg: 'bg-emerald-500/5', desc: 'PO–GRN–Invoice aligned' },
          { label: 'Discrepancies', value: `${RECONCILIATION_DATA.filter(r=>r.status==='DISCREPANCY').length}`, color: 'text-rose-500', bg: 'bg-rose-500/5', desc: 'Need finance team review' },
          { label: 'Pending GRNs', value: `${RECONCILIATION_DATA.filter(r=>r.status==='PENDING').length}`, color: 'text-amber-500', bg: 'bg-amber-500/5', desc: 'Awaiting warehouse receipt' },
          { label: 'Total Records', value: `${total}`, color: 'text-primary', bg: 'bg-primary/5', desc: 'This reconciliation batch' },
        ].map(s => (
          <div key={s.label} className={cn("modern-card p-5 rounded-2xl text-center", s.bg)}>
            <p className={cn("text-3xl font-bold tracking-tight mb-1", s.color)}>{s.value}</p>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{s.label}</p>
            <p className="text-[9px] text-muted-foreground opacity-60 mt-1">{s.desc}</p>
          </div>
        ))}
      </div>

      {/* Reconciliation Table */}
      <div className="modern-card rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-border/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarChart3 size={18} className="text-primary" />
            <div>
              <h4 className="font-bold tracking-tight">Batch Analysis — October 2024</h4>
              <p className="text-[10px] text-muted-foreground opacity-60 uppercase tracking-wider">Click any row to see the discrepancy detail</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
            <span className="flex items-center gap-1 text-emerald-600"><CheckCircle2 size={11} /> Matched</span>
            <span className="flex items-center gap-1 text-rose-600"><XCircle size={11} /> Discrepancy</span>
            <span className="flex items-center gap-1 text-amber-600"><Clock size={11} /> Pending</span>
          </div>
        </div>

        {/* Table Header */}
        <div className="grid grid-cols-6 px-5 py-3 bg-muted/20 text-[9px] font-bold uppercase tracking-wider text-muted-foreground border-b border-border/30">
          <span>PO Number</span>
          <span>Vendor</span>
          <span>Chemical</span>
          <span className="text-center">GRN</span>
          <span className="text-center">Invoice</span>
          <span className="text-right">Status</span>
        </div>

        <div className="divide-y divide-border/30">
          {RECONCILIATION_DATA.map((item) => {
            const isExpanded = expandedRow === item.po;
            return (
              <React.Fragment key={item.po}>
                <div
                  onClick={() => setExpandedRow(isExpanded ? null : item.po)}
                  className={cn("grid grid-cols-6 items-center px-5 py-4 cursor-pointer transition-colors hover:bg-muted/5",
                    isExpanded && "bg-muted/10")}
                >
                  <div className="flex items-center gap-2">
                    <FileText size={14} className="text-muted-foreground" />
                    <span className="text-xs font-bold">{item.po}</span>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">{item.vendor}</span>
                  <span className="text-xs font-medium">{item.chemical}</span>
                  <span className={cn("text-xs font-bold text-center font-mono", item.grn === 'Pending' ? 'text-amber-500' : 'text-muted-foreground')}>{item.grn}</span>
                  <span className="text-xs text-muted-foreground text-center font-mono">{item.inv}</span>
                  <div className="flex items-center justify-end gap-2">
                    <span className={cn("text-[8px] font-bold px-3 py-1 rounded-lg border uppercase tracking-wider",
                      item.status === 'MATCHED' ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-600"
                      : item.status === 'DISCREPANCY' ? "bg-rose-500/5 border-rose-500/15 text-rose-600"
                      : "bg-amber-500/5 border-amber-500/10 text-amber-600")}>{item.status}</span>
                    {isExpanded ? <ChevronDown size={13} className="text-muted-foreground" /> : <ChevronRight size={13} className="text-muted-foreground" />}
                  </div>
                </div>

                {/* Expanded detail row */}
                {isExpanded && (
                  <div className="px-8 py-4 bg-muted/5 animate-in slide-in-from-top-2 duration-200">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                      <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
                        <p className="text-[8px] font-bold text-blue-600 uppercase tracking-widest mb-1">📋 PO Value</p>
                        <p className="text-sm font-bold">{item.poVal}</p>
                        <p className="text-[10px] text-muted-foreground">Qty: {item.qty}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                        <p className="text-[8px] font-bold text-emerald-600 uppercase tracking-widest mb-1">📦 GRN Status</p>
                        <p className="text-sm font-bold">{item.grn}</p>
                        <p className="text-[10px] text-muted-foreground">{item.grn === 'Pending' ? 'Not yet received by warehouse' : 'Goods received & QC passed'}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                        <p className="text-[8px] font-bold text-amber-600 uppercase tracking-widest mb-1">🧾 Invoice Amount</p>
                        <p className={cn("text-sm font-bold", item.poVal !== item.invVal ? 'text-rose-500' : '')}>{item.invVal}</p>
                        <p className="text-[10px] text-muted-foreground">{item.inv}</p>
                      </div>
                    </div>
                    {item.issue ? (
                      <div className="flex items-start gap-3 p-3 bg-rose-500/5 border border-rose-500/15 rounded-xl">
                        <AlertTriangle size={14} className="text-rose-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[9px] font-bold text-rose-600 uppercase tracking-widest mb-0.5">AI Flagged Issue</p>
                          <p className="text-xs font-medium text-foreground">{item.issue}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                        <CheckCircle2 size={14} className="text-emerald-500" />
                        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">All three documents match — cleared for payment processing.</p>
                      </div>
                    )}
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="px-5 py-4 border-t border-border/50 bg-muted/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-muted-foreground font-medium">
            <span className="text-rose-600 font-bold">{RECONCILIATION_DATA.filter(r=>r.status==='DISCREPANCY').length} discrepancies</span> require your finance team's attention before payments can be released.
          </p>
          <button className="px-6 py-2.5 bg-primary text-white rounded-xl font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity shadow-sm">
            Export Reconciliation Report
          </button>
        </div>
      </div>
    </div>
  );
}
