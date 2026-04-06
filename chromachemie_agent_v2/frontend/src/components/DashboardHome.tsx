import React, { useState, useEffect } from 'react';
import { 
  ClipboardCheck, 
  FileText, 
  ShieldCheck, 
  FlaskConical, 
  TrendingUp, 
  BarChart3, 
  AlertCircle, 
  CheckCircle2,
  ArrowRight,
  Activity
} from 'lucide-react';
import { cn } from '../utils';
import axios from 'axios';
import { useAppContext } from '../context/AppContext';

const API_BASE = 'http://localhost:8000/api';

export function DashboardHome() {
  const { selectedOrg } = useAppContext();
  const [stats, setStats] = useState({
    total_pos: 0,
    stp_rate: '0%',
    flagged_count: 0,
    compliance_score: '100%'
  });
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const params = selectedOrg !== 'Global' ? { organization: selectedOrg } : {};
        const [statsRes, activityRes] = await Promise.all([
          axios.get(`${API_BASE}/dashboard/stats`, { params }),
          axios.get(`${API_BASE}/dashboard/recent-activity`)
        ]);
        setStats(statsRes.data);
        // Note: For POC, recent-activity is not filtered, but stats are.
        setActivity(activityRes.data);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [selectedOrg]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          label="Total Extractions" 
          value={stats.total_pos.toString()} 
          delta="+12%" 
          type="info" 
          loading={loading} 
        />
        <MetricCard 
          label="STP Accuracy" 
          value={stats.stp_rate} 
          delta="+5.2%" 
          type="success" 
          loading={loading} 
        />
        <MetricCard 
          label="Risk Exceptions" 
          value={stats.flagged_count.toString()} 
          delta="-14%" 
          type="warning" 
          loading={loading} 
        />
        <MetricCard 
          label="Node Compliance" 
          value={stats.compliance_score} 
          delta="Stable" 
          type="success" 
          loading={loading} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Activity Feed */}
        <div className="lg:col-span-2">
          <div className="modern-card rounded-2xl p-8 relative overflow-hidden bg-card">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/5 rounded-lg flex items-center justify-center text-primary">
                  <Activity size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-foreground text-lg leading-none">Live Audit Stream</h2>
                  <p className="text-[11px] text-muted-foreground font-medium mt-1 uppercase tracking-wider">Multi-Org Verification Cycle</p>
                </div>
              </div>
              <button className="text-primary text-[11px] font-bold uppercase tracking-widest hover:text-brand-700 transition-colors flex items-center gap-2">
                All Logs <ArrowRight size={14} />
              </button>
            </div>

            <div className="space-y-3">
              {loading ? (
                [1,2,3].map(i => <div key={i} className="h-20 w-full bg-muted/20 animate-pulse rounded-xl" />)
              ) : activity.length > 0 ? (
                activity.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-muted/5 border border-border/20 rounded-xl hover:bg-muted/10 hover:scale-[1.01] hover:shadow-sm transition-all duration-300 cursor-pointer group/item">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-background dark:bg-white/5 rounded-lg border border-border/50 flex items-center justify-center text-muted-foreground group-hover/item:text-primary group-hover/item:border-primary/30 transition-colors shadow-sm">
                        <FileText size={20} className="group-hover/item:scale-110 transition-transform duration-300" />
                      </div>
                      <div>
                        <p className="font-bold text-foreground text-sm tracking-tight group-hover/item:text-primary transition-colors">{item.id}</p>
                        <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mt-0.5">
                          {item.customer} <span className="opacity-40">•</span> {item.time}
                        </p>
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-6">
                      <div className="hidden sm:block">
                        <p className="text-sm font-bold text-foreground">{item.amount}</p>
                        <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider mt-0.5 opacity-60">Value</p>
                      </div>
                      <span className={cn(
                        "text-[9px] font-bold px-4 py-1.5 rounded-lg shadow-sm min-w-[90px] text-center uppercase tracking-wider border",
                        item.status === 'APPROVED' 
                          ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
                          : "bg-rose-500/5 border-rose-500/10 text-rose-600 dark:text-rose-400"
                      )}>{item.status}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-16 text-center space-y-3">
                  <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto text-muted-foreground/50 border border-border/50">
                    <BarChart3 size={24} />
                  </div>
                  <p className="font-bold text-sm text-foreground uppercase tracking-widest">No Data Available</p>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-widest">There are no records for the selected organization.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Status Info */}
        <div className="space-y-8">
          <div className="modern-card rounded-2xl p-8 bg-card flex flex-col">
            <h2 className="font-bold text-foreground text-lg mb-8 flex items-center gap-3">
               <ShieldCheck size={22} className="text-primary" />
               Node Health
            </h2>
            <div className="space-y-6 flex-1">
              <StatusItem label="LLM Intelligence" status="Deep Learning V3" />
              <StatusItem label="Vision OCR Engine" status="Optimized Node" />
              <StatusItem label="ERP Connectivity" status="SECURE_ID: 9x21" />
              <StatusItem label="Compliance Logic" status="V4.2 Protocol" />
            </div>
            
            <div className="mt-10 p-6 brand-gradient-soft border border-primary/20 rounded-xl relative overflow-hidden group cursor-pointer hover:bg-primary/5 transition-all">
               <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-3">
                     <FlaskConical size={14} className="text-primary" />
                     <p className="text-[10px] font-bold uppercase tracking-wider text-primary">Insight Alert</p>
                  </div>
                  <p className="text-sm font-bold leading-snug text-foreground">Efficiency improved by 34% this cycle across all validation nodes.</p>
               </div>
            </div>
          </div>

          <div className="modern-card rounded-2xl p-6 relative overflow-hidden group items-center flex justify-center text-center">
             <div className="relative z-10">
                <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-[0.2em] mb-2">System Version</p>
                <p className="text-foreground font-black text-2xl tracking-tighter italic">V2.0 ENTERPRISE DYNAMIC</p>
             </div>
             <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, delta, type, loading }: { label: string, value: string, delta: string, type: 'success' | 'warning' | 'info', loading: boolean }) {
  const colors = {
    success: 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20',
    warning: 'text-rose-600 bg-rose-500/10 border-rose-500/20',
    info: 'text-primary bg-primary/10 border-primary/20'
  };

  return (
    <div className="modern-card p-6 rounded-xl group relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between mb-4">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{label}</p>
        <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded-md border uppercase tracking-widest transition-colors", colors[type])}>{delta}</span>
      </div>
      {loading ? (
        <div className="h-8 w-24 bg-muted animate-pulse rounded" />
      ) : (
        <p className="text-3xl font-extrabold text-foreground tracking-tighter">{value}</p>
      )}
      {/* Decorative gradient blur */}
      <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-primary/5 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
    </div>
  );
}

function StatusItem({ label, status }: { label: string, status: string }) {
  return (
    <div className="flex items-center justify-between group/status">
      <span className="text-[11px] font-semibold text-muted-foreground group-hover/status:text-foreground transition-colors">{label}</span>
      <span className="text-[10px] font-bold text-foreground tabular-nums bg-muted/30 px-3 py-1 rounded-md border border-border/50">{status}</span>
    </div>
  );
}
