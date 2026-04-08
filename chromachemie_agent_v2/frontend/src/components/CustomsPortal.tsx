import React, { useState, useEffect } from 'react';
import { ShieldCheck, ClipboardList, CheckCircle2, AlertCircle, Search, Info, Package, FileCheck, FileX, Truck, Send, Loader2, Bell, BellOff, Plus, RefreshCw } from 'lucide-react';
import { cn } from '../utils';
import axios from 'axios';

import { API_BASE_URL } from '../api';

export function CustomsPortal() {
  const [selectedCategory, setSelectedCategory] = useState('Reference Standard');
  const [notifying, setNotifying] = useState(false);
  const [notified, setNotified] = useState(false);
  const [chaChanges, setChaChanges] = useState<any[]>([]);
  const [loadingCha, setLoadingCha] = useState(false);
  const [showAddAlert, setShowAddAlert] = useState(false);
  const [newAlert, setNewAlert] = useState({ product_category: 'Reference Standard', change_description: '', changed_by: 'CHA: Anil Deshmukh' });
  const [addingAlert, setAddingAlert] = useState(false);

  const fetchChaChanges = async () => {
    setLoadingCha(true);
    try {
      const res = await axios.get('http://localhost:8000/api/cha-changes');
      setChaChanges(res.data);
    } catch { }
    finally { setLoadingCha(false); }
  };

  useEffect(() => { fetchChaChanges(); }, []);

  const handleAcknowledge = async (id: number) => {
    await axios.patch(`http://localhost:8000/api/cha-changes/${id}/acknowledge`);
    fetchChaChanges();
  };

  const handleAddAlert = async () => {
    if (!newAlert.change_description.trim()) return;
    setAddingAlert(true);
    try {
      await axios.post('http://localhost:8000/api/cha-changes', newAlert);
      setNewAlert({ product_category: 'Reference Standard', change_description: '', changed_by: 'CHA: Anil Deshmukh' });
      setShowAddAlert(false);
      fetchChaChanges();
    } catch { } finally { setAddingAlert(false); }
  };

  const categories = [
    { name: 'Reference Standard', icon: Package, status: 'Standard' },
    { name: 'Controlled Substance', icon: ShieldCheck, status: 'Restricted' },
    { name: 'Dangerous Good', icon: AlertCircle, status: 'Hazard' },
    { name: 'Cold Chain', icon: Truck, status: 'Logistics' }
  ];

  const documentChecklistMap: Record<string, string[]> = {
    'Reference Standard': ['Certificate of Origin (COO)', 'Certificate of Analysis (COA)', 'MSDS / SDS', 'Commercial Invoice'],
    'Controlled Substance': ['Certificate of Origin (COO)', 'Certificate of Analysis (COA)', 'MSDS / SDS', 'Narcotic Import Permit', 'No Objection Certificate (NOC)'],
    'Dangerous Good': ['Certificate of Origin (COO)', 'MSDS / SDS', 'Dangerous Goods Declaration', 'IMDG/IATA Certificate'],
    'Cold Chain': ['Certificate of Origin (COO)', 'Temperature Log / Data Logger Report', 'Packaging Integrity Certificate']
  };

  const handleNotifyAgent = async () => {
    setNotifying(true);
    try {
      await axios.post(`${API_BASE_URL}/notify-agent`, {
        agent_name: "Mr. Anil Deshmukh",
        subject: `Urgent: ${selectedCategory} Documentation Review`,
        message: `Automated alert for ${selectedCategory} clearance processing.`
      });
      setNotified(true);
      setTimeout(() => setNotified(false), 3000);
    } catch (err) {
      console.error('Notification failed', err);
    } finally {
      setNotifying(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Customs Integrity Portal</h2>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest opacity-60">Regulatory Architecture • V2.0</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat) => (
          <button
            key={cat.name}
            onClick={() => setSelectedCategory(cat.name)}
            className={cn(
              "modern-card p-6 rounded-2xl text-left border relative overflow-hidden group",
              selectedCategory === cat.name 
                ? "border-primary bg-primary/5 shadow-primary/10" 
                : "border-border/50 hover:bg-muted/30"
            )}
          >
            <div className={cn(
              "w-10 h-10 rounded-lg flex items-center justify-center mb-6 transition-all",
              selectedCategory === cat.name ? "bg-primary text-white" : "bg-primary/5 text-primary"
            )}>
              <cat.icon size={20} />
            </div>
            <p className="font-bold text-sm text-foreground mb-1">{cat.name}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground opacity-60">{cat.status}</p>
            
            {selectedCategory === cat.name && (
               <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 blur-2xl -mr-8 -mt-8 rounded-full"></div>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="modern-card p-8 rounded-2xl bg-card relative overflow-hidden">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/5 rounded-lg flex items-center justify-center text-primary">
                   <ClipboardList size={22} />
                </div>
                <div>
                   <h3 className="font-bold text-foreground text-lg leading-none">Live Compliance Matrix</h3>
                   <p className="text-[10px] text-muted-foreground font-semibold mt-1 uppercase tracking-wider">{selectedCategory} Segment</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {documentChecklistMap[selectedCategory].map((doc, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-muted/10 border border-border/20 rounded-xl group hover:border-primary/30 transition-all cursor-default">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-background dark:bg-white/5 rounded-lg flex items-center justify-center text-emerald-500 border border-border/50 group-hover:scale-105 transition-all">
                      <FileCheck size={20} />
                    </div>
                    <span className="font-bold text-foreground tracking-tight text-sm">{doc}</span>
                  </div>
                  <div className="flex items-center gap-4">
                     <span className="text-[9px] font-bold text-emerald-600 bg-emerald-500/5 px-3 py-1 rounded-md tracking-wider">MANDATORY</span>
                     <Info size={16} className="text-muted-foreground/30 hover:text-primary transition-colors cursor-help" />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 p-6 bg-amber-500/5 border border-amber-500/10 rounded-xl flex gap-6 relative overflow-hidden group">
              <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center text-amber-600 flex-shrink-0 animate-pulse">
                <AlertCircle size={20} />
              </div>
              <div className="relative z-10">
                <p className="font-bold text-amber-700 dark:text-amber-400 text-[10px] tracking-wider mb-1 uppercase">Regulatory Protocol Notice</p>
                <p className="text-amber-800/80 dark:text-amber-400/70 text-xs leading-relaxed font-semibold">Attention: Shipments for {selectedCategory} now require validated COA hash sync.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="modern-card p-8 rounded-2xl bg-card h-full flex flex-col">
            <h4 className="font-bold text-foreground text-lg mb-8 flex items-center gap-3">
               <ShieldCheck size={22} className="text-primary" />
               Audit Flow
            </h4>
            <div className="space-y-8 flex-1">
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider opacity-40 ml-1">Live Intelligence</p>
                {[
                  { id: 'SH-2917', status: 'Cleared', date: '6m ago' },
                  { id: 'SH-8841', status: 'Pending', date: '21m ago' },
                  { id: 'SH-0021', status: 'Flagged', date: '1h ago' },
                ].map(ship => (
                  <div key={ship.id} className="flex items-center justify-between p-4 bg-muted/10 rounded-xl border border-border/20 hover:border-primary/20 transition-all cursor-pointer">
                     <div>
                       <p className="text-sm font-bold text-foreground tracking-tight">{ship.id}</p>
                       <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider mt-1 opacity-50">{ship.date}</p>
                     </div>
                     <span className={cn(
                       "text-[8px] font-bold px-3 py-1 rounded-md border tracking-wider uppercase",
                       ship.status === 'Cleared' ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-600" : 
                       ship.status === 'Pending' ? "bg-amber-500/5 border-amber-500/10 text-amber-600" : "bg-rose-500/5 border-rose-500/10 text-rose-600"
                     )}>{ship.status}</span>
                  </div>
                ))}
              </div>
              
              <div className="mt-auto p-6 rounded-xl relative overflow-hidden group shadow-lg shadow-primary/20 brand-gradient border border-primary/30 text-white">
                <div className="relative z-10 text-center space-y-4">
                  <p className="text-[9px] font-bold uppercase tracking-widest italic opacity-80">Compliance Manager</p>
                  <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mx-auto border border-white/30 group-hover:rotate-12 transition-transform">
                     <Truck size={22} className="text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-bold tracking-tight text-white">Anil Deshmukh</p>
                    <p className="text-[9px] font-bold tracking-widest uppercase mt-1 opacity-90">Lead Agent</p>
                  </div>
                  <button 
                    onClick={handleNotifyAgent}
                    disabled={notifying || notified}
                    className={cn(
                      "w-full py-3 rounded-lg font-bold text-[10px] uppercase tracking-widest transition-all shadow-md relative overflow-hidden",
                      notified ? "bg-emerald-500 text-white border-transparent" : "bg-white/10 hover:bg-white/20 border border-white/30 text-white"
                    )}
                  >
                    {notifying ? (
                      <div className="flex items-center justify-center gap-2">
                         <Loader2 size={12} className="animate-spin" />
                         NOTIFYING...
                      </div>
                    ) : notified ? (
                      <div className="flex items-center justify-center gap-2">
                         <CheckCircle2 size={12} />
                         NOTIFIED
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                         NOTIFY AGENT <Send size={10} />
                      </div>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CHA Change Management — BR-CC-15 */}
      <div className="modern-card rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-border/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell size={18} className={chaChanges.some(c => !c.acknowledged) ? "text-amber-500 animate-pulse" : "text-muted-foreground"} />
            <div>
              <h3 className="font-bold text-base tracking-tight">CHA Requirement Change Log</h3>
              <p className="text-[10px] text-muted-foreground opacity-60 uppercase tracking-widest mt-0.5">BR-CC-15 — CBEC Update Tracking</p>
            </div>
            {chaChanges.some(c => !c.acknowledged) && (
              <span className="px-2 py-0.5 bg-amber-500 text-white rounded-full text-[9px] font-bold">
                {chaChanges.filter(c => !c.acknowledged).length} NEW
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={fetchChaChanges} className="p-2 text-muted-foreground hover:text-primary transition-colors">
              {loadingCha ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
            </button>
            <button onClick={() => setShowAddAlert(!showAddAlert)}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity">
              <Plus size={14} /> Add Alert
            </button>
          </div>
        </div>

        {showAddAlert && (
          <div className="p-6 border-b border-border/50 bg-muted/5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground opacity-60">Product Category</label>
                <select value={newAlert.product_category}
                  onChange={e => setNewAlert(prev => ({ ...prev, product_category: e.target.value }))}
                  className="w-full p-3 bg-muted/20 border border-border/50 rounded-xl text-xs font-medium text-foreground outline-none focus:border-primary/30">
                  <option>Reference Standard</option>
                  <option>Controlled Substance</option>
                  <option>Dangerous Good</option>
                  <option>Cold Chain</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground opacity-60">Changed By</label>
                <input value={newAlert.changed_by}
                  onChange={e => setNewAlert(prev => ({ ...prev, changed_by: e.target.value }))}
                  className="w-full p-3 bg-muted/20 border border-border/50 rounded-xl text-xs font-medium text-foreground outline-none focus:border-primary/30 placeholder:text-muted-foreground"
                  placeholder="CHA agent name..."
                />
              </div>
              <div className="space-y-1.5 md:col-span-3">
                <label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground opacity-60">Change Description</label>
                <textarea value={newAlert.change_description}
                  onChange={e => setNewAlert(prev => ({ ...prev, change_description: e.target.value }))}
                  placeholder="Describe the regulatory change (e.g. CBEC Circular reference, updated document requirements)..."
                  className="w-full h-20 p-3 bg-muted/20 border border-border/50 rounded-xl text-xs font-medium text-foreground outline-none focus:border-primary/30 resize-none placeholder:text-muted-foreground"
                />
              </div>
              <div className="md:col-span-3 flex justify-end">
                <button onClick={handleAddAlert} disabled={addingAlert || !newAlert.change_description.trim()}
                  className="px-6 py-2.5 bg-amber-500 text-white rounded-xl font-bold text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-amber-600 transition-colors disabled:opacity-40">
                  {addingAlert ? <Loader2 size={13} className="animate-spin" /> : <Bell size={13} />}
                  Post CHA Alert
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="divide-y divide-border/50">
          {chaChanges.length === 0 && !loadingCha && (
            <div className="p-16 text-center opacity-40">
              <BellOff size={32} className="mx-auto mb-3" />
              <p className="font-bold uppercase tracking-widest text-xs">No CHA change alerts</p>
            </div>
          )}
          {chaChanges.map(change => (
            <div key={change.id} className={cn(
              "p-5 flex gap-4 transition-colors",
              change.acknowledged ? "opacity-50 bg-muted/5" : "bg-amber-500/[0.02] hover:bg-amber-500/5"
            )}>
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border flex-shrink-0 mt-0.5",
                change.acknowledged ? "bg-muted/20 border-border/30 text-muted-foreground" : "bg-amber-500/10 border-amber-500/20 text-amber-500"
              )}>
                {change.acknowledged ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 bg-primary/10 text-primary border border-primary/20 rounded text-[8px] font-bold uppercase tracking-wider">
                        {change.product_category}
                      </span>
                      {!change.acknowledged && (
                        <span className="px-2 py-0.5 bg-amber-500/10 text-amber-600 border border-amber-500/20 rounded text-[8px] font-bold uppercase tracking-wider">
                          ACTION REQUIRED
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-foreground leading-relaxed">{change.change_description}</p>
                    <p className="text-[10px] text-muted-foreground opacity-60 mt-1.5">
                      {change.changed_by} · {new Date(change.created_at).toLocaleString('en-IN')}
                    </p>
                  </div>
                  {!change.acknowledged && (
                    <button onClick={() => handleAcknowledge(change.id)}
                      className="flex-shrink-0 px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-[9px] font-bold uppercase tracking-widest hover:bg-emerald-600 transition-colors flex items-center gap-1.5">
                      <CheckCircle2 size={11} /> Acknowledge
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
