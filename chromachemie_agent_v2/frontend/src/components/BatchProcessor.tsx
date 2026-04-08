import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Upload, FileText, CheckCircle2, AlertCircle, Loader2, BarChart3,
  RefreshCw, Clock, Zap, Layers, Play, FolderOpen, Wifi, WifiOff,
  ChevronRight, Database, Activity
} from 'lucide-react';
import { cn } from '../utils';
import axios from 'axios';

const API = 'http://localhost:8000/api';

// ─── Types ────────────────────────────────────────────────────────────────────
interface BatchResult { filename: string; status: string; po_number: string; }
interface BatchJob {
  job_id: string; total_files: number; processed_files: number;
  approved_count: number; flagged_count: number; status: string;
  results: BatchResult[] | null; created_at: string;
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function BatchProcessor() {
  const [activeTab, setActiveTab] = useState<'upload' | 'jobs' | 'inbox'>('upload');

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Batch Processing Engine</h2>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest opacity-60">
            Multi-Document Validation • Folder Sync Simulator • BR-CC-09 / BR-CC-10
          </p>
        </div>
        <div className="flex p-1 bg-muted/40 rounded-xl border border-border/50">
          {(['upload', 'jobs', 'inbox'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all capitalize",
                activeTab === tab ? "bg-white dark:bg-slate-800 text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab === 'upload' ? 'Batch Upload' : tab === 'jobs' ? 'Job History' : 'Inbox Sync'}
            </button>
          ))}
        </div>
      </div>

      <div className="animate-in slide-in-from-bottom-4 duration-500">
        {activeTab === 'upload' && <BatchUploadView />}
        {activeTab === 'jobs' && <JobHistoryView />}
        {activeTab === 'inbox' && <InboxSyncView />}
      </div>
    </div>
  );
}

// ─── Batch Upload Tab ─────────────────────────────────────────────────────────
function BatchUploadView() {
  const [files, setFiles] = useState<File[]>([]);
  const [jobId, setJobId] = useState<string | null>(null);
  const [job, setJob] = useState<BatchJob | null>(null);
  const [polling, setPolling] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files).filter(f => f.name.endsWith('.pdf'));
    setFiles(prev => [...prev, ...dropped]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []).filter(f => f.name.endsWith('.pdf'));
    setFiles(prev => [...prev, ...selected]);
  };

  const handleSubmit = async () => {
    if (files.length === 0) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const formData = new FormData();
      files.forEach(f => formData.append('files', f));
      const res = await axios.post(`${API}/batch-validate`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setJobId(res.data.job_id);
      setPolling(true);
      setJob(res.data);
    } catch (err: any) {
      setSubmitError(err?.response?.data?.detail || 'Upload failed. Please check the backend is running.');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!jobId || !polling) return;
    const interval = setInterval(async () => {
      const res = await axios.get(`${API}/batch-status/${jobId}`);
      setJob(res.data);
      if (res.data.status === 'COMPLETE' || res.data.status === 'FAILED') {
        setPolling(false);
        clearInterval(interval);
      }
    }, 1500);
    return () => clearInterval(interval);
  }, [jobId, polling]);

  const progress = job ? Math.round((job.processed_files / Math.max(job.total_files, 1)) * 100) : 0;

  if (job) {
    return (
      <div className="space-y-6">
        {/* Progress Card */}
        <div className="modern-card p-8 rounded-2xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border",
                job.status === 'COMPLETE' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                : job.status === 'FAILED' ? "bg-rose-500/10 border-rose-500/20 text-rose-500"
                : "bg-primary/10 border-primary/20 text-primary")}>
                {job.status === 'PROCESSING' || job.status === 'QUEUED'
                  ? <Loader2 size={24} className="animate-spin" />
                  : job.status === 'COMPLETE' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
              </div>
              <div>
                <h3 className="font-bold text-lg tracking-tight">Batch Job Processing</h3>
                <p className="text-xs font-mono text-muted-foreground opacity-60">{job.job_id.slice(0, 18)}...</p>
              </div>
            </div>
            <span className={cn("px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest border",
              job.status === 'COMPLETE' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
              : "bg-primary/10 border-primary/20 text-primary"
            )}>{job.status}</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-muted-foreground">
              <span>{job.processed_files} / {job.total_files} files processed</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 bg-muted/20 rounded-full overflow-hidden">
              <div className="h-full bg-primary transition-all duration-500 rounded-full" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-muted/10 rounded-xl text-center border border-border/50">
              <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground opacity-60 mb-1">Total Files</p>
              <p className="text-2xl font-bold">{job.total_files}</p>
            </div>
            <div className="p-4 bg-emerald-500/5 rounded-xl text-center border border-emerald-500/10">
              <p className="text-[9px] font-bold uppercase tracking-widest text-emerald-600 mb-1">Approved</p>
              <p className="text-2xl font-bold text-emerald-500">{job.approved_count}</p>
            </div>
            <div className="p-4 bg-rose-500/5 rounded-xl text-center border border-rose-500/10">
              <p className="text-[9px] font-bold uppercase tracking-widest text-rose-600 mb-1">Flagged</p>
              <p className="text-2xl font-bold text-rose-500">{job.flagged_count}</p>
            </div>
          </div>
        </div>

        {/* Per-File Results */}
        {job.results && job.results.length > 0 && (
          <div className="modern-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-border/50">
              <h4 className="font-bold text-base tracking-tight flex items-center gap-2">
                <BarChart3 size={18} className="text-primary" /> Per-File Results
              </h4>
            </div>
            <div className="divide-y divide-border/50">
              {job.results.map((r, i) => (
                <div key={i} className="flex items-center justify-between p-4 hover:bg-muted/5 transition-colors">
                  <div className="flex items-center gap-3">
                    <FileText size={16} className="text-muted-foreground" />
                    <div>
                      <p className="text-sm font-bold">{r.filename}</p>
                      <p className="text-[10px] text-muted-foreground font-mono opacity-60">{r.po_number}</p>
                    </div>
                  </div>
                  <span className={cn("px-3 py-1 rounded-md text-[9px] font-bold uppercase tracking-widest",
                    r.status === 'APPROVED' ? "bg-emerald-500/10 text-emerald-600"
                    : r.status === 'FLAGGED' ? "bg-rose-500/10 text-rose-600"
                    : "bg-amber-500/10 text-amber-600"
                  )}>{r.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {job.status === 'COMPLETE' && (
          <button onClick={() => { setJob(null); setJobId(null); setFiles([]); }}
            className="w-full py-4 bg-primary text-white rounded-xl font-bold text-sm hover:opacity-90 transition-opacity">
            Start New Batch
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Drop Zone */}
      <div className="modern-card p-10 rounded-2xl relative overflow-hidden">
        <div
          onDragOver={e => e.preventDefault()}
          onDrop={handleFileDrop}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-white/10 rounded-xl p-16 flex flex-col items-center justify-center hover:bg-white/[0.02] transition-all cursor-pointer group"
        >
          <input ref={fileInputRef} type="file" multiple accept=".pdf" className="hidden" onChange={handleFileSelect} />
          <div className="w-16 h-16 bg-white text-slate-900 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-xl">
            <Layers size={28} />
          </div>
          <p className="font-bold text-2xl tracking-tight mb-2">Drop Multiple Purchase Orders</p>
          <p className="text-muted-foreground text-sm font-medium">Supports bulk PDF upload — up to 200+ files per batch</p>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] -mr-32 -mt-32 rounded-full pointer-events-none" />
      </div>

      {files.length > 0 && (
        <div className="modern-card rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-border/50 flex items-center justify-between">
            <h4 className="font-bold tracking-tight flex items-center gap-2">
              <FileText size={16} className="text-primary" /> {files.length} files queued
            </h4>
            <button onClick={() => setFiles([])} className="text-[10px] text-rose-500 font-bold uppercase tracking-widest hover:opacity-70 transition-opacity">
              Clear All
            </button>
          </div>
          <div className="max-h-64 overflow-y-auto divide-y divide-border/50">
            {files.map((f, i) => (
              <div key={i} className="flex items-center gap-3 p-4 hover:bg-muted/5 transition-colors">
                <FileText size={15} className="text-primary flex-shrink-0" />
                <span className="text-sm font-medium truncate">{f.name}</span>
                <span className="ml-auto text-[10px] text-muted-foreground opacity-60 flex-shrink-0">
                  {(f.size / 1024).toFixed(1)} KB
                </span>
              </div>
            ))}
          </div>
          <div className="p-6 border-t border-border/50 space-y-3">
            {submitError && (
              <div className="p-3 bg-rose-500/5 border border-rose-500/20 rounded-xl flex items-center gap-2">
                <AlertCircle size={16} className="text-rose-500 flex-shrink-0" />
                <p className="text-xs font-bold text-rose-600">{submitError}</p>
              </div>
            )}
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full py-4 bg-primary text-white rounded-xl font-bold text-sm flex items-center justify-center gap-3 hover:opacity-90 transition-opacity shadow-lg shadow-primary/20 disabled:opacity-60"
            >
              {submitting
                ? <><Loader2 size={18} className="animate-spin" /> Uploading &amp; queuing batch...</>
                : <><Play size={18} /> Process {files.length} Files Now</>
              }
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Job History Tab ──────────────────────────────────────────────────────────
function JobHistoryView() {
  const [jobs, setJobs] = useState<BatchJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/batch-jobs`).then(r => setJobs(r.data)).catch(() => setJobs([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-24"><Loader2 size={32} className="animate-spin text-primary" /></div>;

  if (jobs.length === 0) return (
    <div className="modern-card rounded-2xl p-24 text-center opacity-40 border-dashed border-2">
      <Database size={40} className="mx-auto mb-4" />
      <p className="font-bold uppercase tracking-widest text-xs">No batch jobs processed yet</p>
    </div>
  );

  return (
    <div className="space-y-4">
      {jobs.map(job => {
        const progress = Math.round((job.processed_files / Math.max(job.total_files, 1)) * 100);
        return (
          <div key={job.job_id} className="modern-card p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-sm tracking-tight font-mono">{job.job_id.slice(0, 20)}...</p>
                <p className="text-[10px] text-muted-foreground opacity-60 mt-0.5">
                  {new Date(job.created_at).toLocaleString('en-IN')} · {job.total_files} files
                </p>
              </div>
              <span className={cn("px-3 py-1 rounded-lg text-[9px] font-bold uppercase tracking-widest border",
                job.status === 'COMPLETE' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600"
                : job.status === 'PROCESSING' ? "bg-primary/10 border-primary/20 text-primary"
                : "bg-amber-500/10 border-amber-500/20 text-amber-600"
              )}>{job.status}</span>
            </div>
            <div className="h-1.5 bg-muted/20 rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }} />
            </div>
            <div className="flex gap-6 text-xs font-bold">
              <span className="text-emerald-500">{job.approved_count} Approved</span>
              <span className="text-rose-500">{job.flagged_count} Flagged</span>
              <span className="text-muted-foreground ml-auto">{progress}% complete</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Inbox Sync Simulator Tab ────────────────────────────────────────────────
function InboxSyncView() {
  const [syncing, setSyncing] = useState(false);
  const [countdown, setCountdown] = useState(900); // 15 minutes
  const [syncLog, setSyncLog] = useState<{ time: string; message: string; type: string }[]>([
    { time: '08:45', message: 'Sync cycle initiated — scanning shared folder /PO_INBOX/', type: 'info' },
    { time: '08:45', message: '3 new PDF files detected: lupin_po_march.pdf, biocon_april.pdf, cipla_q2.pdf', type: 'success' },
    { time: '08:45', message: 'Files queued for batch validation (Job ID: b8f2-e1c9...)', type: 'info' },
    { time: '08:45', message: 'Batch complete: 2 APPROVED, 1 FLAGGED — exception ticket raised.', type: 'warning' },
    { time: '09:00', message: 'Sync cycle initiated — scanning shared folder /PO_INBOX/', type: 'info' },
    { time: '09:00', message: 'No new files detected. Next sync in 15 minutes.', type: 'muted' },
  ]);

  useEffect(() => {
    if (!syncing) return;
    const interval = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
          setSyncLog(prev => [
            { time: now, message: 'Sync cycle initiated — scanning shared folder /PO_INBOX/', type: 'info' },
            { time: now, message: 'No new files detected. Next sync in 15 minutes.', type: 'muted' },
            ...prev,
          ]);
          return 900;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [syncing]);

  const mins = Math.floor(countdown / 60);
  const secs = countdown % 60;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="space-y-6">
        <div className="modern-card p-8 rounded-2xl space-y-6">
          <div className="flex items-center gap-3">
            {syncing ? <Wifi size={20} className="text-emerald-500" /> : <WifiOff size={20} className="text-muted-foreground" />}
            <h4 className="font-bold text-base">Email / Folder Sync</h4>
          </div>
          <p className="text-xs text-muted-foreground font-medium leading-relaxed">
            Simulates automatic folder polling every 15 minutes, mimicking a live SFTP/shared-drive connection (BR-CC-10).
          </p>
          <div className="p-5 bg-muted/20 rounded-xl border border-border/50 text-center">
            <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Next Sync In</p>
            <p className="text-3xl font-bold font-mono">{String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}</p>
          </div>
          <button
            onClick={() => setSyncing(!syncing)}
            className={cn("w-full py-4 rounded-xl font-bold text-sm transition-all",
              syncing ? "bg-rose-500 text-white hover:bg-rose-600" : "bg-primary text-white hover:opacity-90"
            )}
          >
            {syncing ? 'Stop Sync' : 'Start Sync Daemon'}
          </button>
        </div>

        <div className="modern-card p-6 rounded-2xl space-y-4">
          <h5 className="font-bold text-sm">Sync Configuration</h5>
          {[
            { label: 'Source Folder', value: '/PO_INBOX/' },
            { label: 'Poll Interval', value: '15 minutes' },
            { label: 'Protocol', value: 'SFTP / Network Drive' },
            { label: 'File Types', value: '*.pdf, *.PDF' },
          ].map(c => (
            <div key={c.label} className="flex justify-between items-center py-2 border-b border-border/30 last:border-0">
              <span className="text-xs text-muted-foreground font-medium">{c.label}</span>
              <span className="text-xs font-bold font-mono">{c.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-2 modern-card rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-border/50 flex items-center gap-3">
          <Activity size={18} className="text-primary" />
          <h4 className="font-bold tracking-tight">Sync Activity Log</h4>
          <div className={cn("ml-auto w-2 h-2 rounded-full", syncing ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground/30")} />
        </div>
        <div className="p-4 max-h-[500px] overflow-y-auto space-y-2 font-mono text-xs">
          {syncLog.map((log, i) => (
            <div key={i} className="flex items-start gap-3 p-3 bg-muted/5 rounded-lg border border-border/20">
              <span className="text-muted-foreground opacity-50 flex-shrink-0">{log.time}</span>
              <span className={cn(
                log.type === 'success' ? "text-emerald-500"
                : log.type === 'warning' ? "text-amber-500"
                : log.type === 'info' ? "text-primary"
                : "text-muted-foreground opacity-60"
              )}>{log.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
