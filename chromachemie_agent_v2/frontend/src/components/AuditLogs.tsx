import React, { useEffect, useState } from 'react';
import { getAuditLogs } from '../api';
import {
  FileText, CheckCircle2, AlertCircle,
  Search, Filter, Calendar, Building,
  Loader2, BadgeAlert, ShieldCheck, ExternalLink, FileBarChart2
} from 'lucide-react';
import { cn } from '../utils';
import { useAppContext } from '../context/AppContext';

export function AuditLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { selectedOrg } = useAppContext();

  useEffect(() => {
    fetchLogs();
  }, [selectedOrg]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const data = await getAuditLogs();
      if (selectedOrg === 'Global') {
        setLogs(data);
      } else {
        setLogs(data.filter((log: any) => log.organization_name?.includes(selectedOrg) || selectedOrg.includes('Global')));
      }
    } catch (error) {
      console.error("Failed to fetch audit logs", error);
    } finally {
      setLoading(false);
    }
  };

  const openPDF = async (filename: string) => {
    try {
      // Encode filename to handle spaces and special characters
      const encoded = encodeURIComponent(filename);
      const url = `http://localhost:8000/api/download/${encoded}`;
      // Fetch as blob and open inline in a new tab
      const res = await fetch(url);
      if (!res.ok) throw new Error('File not found');
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const tab = window.open(blobUrl, '_blank');
      if (!tab) {
        // Fallback: direct link if popup blocked
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        a.click();
      }
    } catch (err) {
      alert(`Could not open PDF: ${filename}\nThe file may not have been stored on the server.`);
    }
  };

  const openComplianceReport = async (logId: number, poNumber: string) => {
    try {
      const url = `http://localhost:8000/api/compliance-report/${logId}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to generate report');
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const tab = window.open(blobUrl, '_blank');
      if (!tab) {
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `compliance_report_${poNumber}.pdf`;
        a.click();
      }
    } catch (err) {
      alert('Could not generate compliance report. Please try again.');
    }
  };

  const filteredLogs = logs.filter(log =>
    log.po_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.organization_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.filename?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Global Audit Logs</h2>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest opacity-60">System-wide Extraction Records</p>
      </div>

      <div className="modern-card p-6 md:p-8 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-border/50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
            <FileText size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold tracking-tight">Compliance History</h3>
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-2 mt-1">
               <ShieldCheck size={14} className="text-emerald-500" />
               Immutable ledger of all verified POs
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Search PO, Vendor, File..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-muted/50 border border-border/50 rounded-lg py-2 pl-10 pr-6 text-sm w-full md:w-64 font-medium text-foreground focus:ring-2 focus:ring-primary/20 transition-all outline-none"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-muted/50 hover:bg-muted rounded-lg border border-border/50 transition-colors text-sm font-semibold">
            <Filter size={16} /> Filter
          </button>
        </div>
      </div>

      <div className="modern-card rounded-2xl overflow-hidden border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-muted/30 border-b border-border/50">
                <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Log Details</th>
                <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Organization</th>
                <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-center">Extraction Score</th>
                <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-center">Status</th>
                <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-right">Value</th>
                <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-right">Documents</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-10 text-center">
                    <Loader2 size={32} className="animate-spin text-primary mx-auto mb-4" />
                    <p className="text-sm font-semibold text-muted-foreground">Retrieving immutable logs...</p>
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-20 text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center text-muted-foreground/50 border border-border/50">
                        <AlertCircle size={24} />
                      </div>
                      <p className="font-bold text-sm text-foreground uppercase tracking-widest">No Data Available</p>
                      <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-widest">There are no matching extraction records.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log: any) => {
                  const totalChecks = (log.pass_count || 0) + (log.fail_count || 0) + (log.warning_count || 0);
                  const passScore = totalChecks > 0 ? Math.round(((log.pass_count || 0) / totalChecks) * 100) : 0;
                  
                  return (
                  <React.Fragment key={log.id}>
                  <tr className="hover:bg-muted/10 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/5 text-primary flex items-center justify-center">
                          <FileText size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground">PO #{log.po_number}</p>
                          <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                            <Calendar size={10} /> {new Date(log.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Building size={14} className="text-muted-foreground" />
                        <span className="text-xs font-semibold">{log.organization_name}</span>
                      </div>
                      <p className="text-[9px] text-muted-foreground mt-1 truncate max-w-[150px]">{log.filename}</p>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col items-center">
                        <div className="flex items-center gap-1 mb-1">
                          <span className="text-xs font-bold">{passScore}%</span>
                        </div>
                        <div className="h-1.5 w-20 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={cn(
                              "h-full transition-all duration-500",
                              passScore > 90 ? "bg-emerald-500" : passScore > 70 ? "bg-amber-500" : "bg-rose-500"
                            )}
                            style={{ width: `${passScore}%` }}
                          />
                        </div>
                        <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
                          {log.pass_count} / {totalChecks} checks
                        </p>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <div className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border",
                        log.overall_status === 'APPROVED' 
                           ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" 
                           : "bg-rose-500/10 text-rose-600 border-rose-500/20"
                      )}>
                        {log.overall_status === 'APPROVED' ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                        {log.overall_status === 'APPROVED' ? 'Cleared' : 'Flagged'}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <span className="text-sm font-bold text-foreground">
                        {log.total_value > 0 ? `₹${log.total_value.toLocaleString()}` : 'N/A'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {log.filename ? (
                          <button
                            onClick={() => openPDF(log.filename)}
                            title="Open original uploaded PO"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-muted/40 hover:bg-muted border border-border/50 rounded-lg text-[10px] font-bold transition-all text-muted-foreground hover:text-foreground"
                          >
                            <ExternalLink size={11} /> Source PO
                          </button>
                        ) : null}
                        <button
                          onClick={() => openComplianceReport(log.id, log.po_number)}
                          title="Generate AI Compliance Report with full validation breakdown"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-lg text-[10px] font-bold transition-all border border-primary/20"
                        >
                          <FileBarChart2 size={11} /> Compliance Report
                        </button>
                      </div>
                    </td>
                  </tr>
                  {log.overall_status === 'FLAGGED' && log.failed_parameters && log.failed_parameters.length > 0 && (
                    <tr key={`${log.id}-details`} className="bg-rose-500/5">
                       <td colSpan={6} className="p-4 px-10 border-l-2 border-rose-500">
                          <div className="flex items-start gap-4">
                             <div className="w-8 h-8 rounded-full bg-rose-500/10 flex items-center justify-center -ml-1">
                               <BadgeAlert size={16} className="text-rose-500" />
                             </div>
                             <div>
                                <p className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-widest mb-1">Failed Validations</p>
                                <p className="text-sm font-medium text-foreground">
                                   {log.failed_parameters.join(', ')}
                                </p>
                             </div>
                          </div>
                       </td>
                    </tr>
                  )}
                  </React.Fragment>
                )})
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
