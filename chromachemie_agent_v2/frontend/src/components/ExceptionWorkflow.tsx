import React, { useState, useEffect } from 'react';
import {
  AlertCircle, CheckCircle2, Clock, User, ChevronRight, Loader2,
  FileText, TicketX, ClipboardList, UserCheck, CheckCheck, Filter
} from 'lucide-react';
import { cn } from '../utils';
import axios from 'axios';

const API = 'http://localhost:8000/api';

const TEAM_MEMBERS = ['Priya Sharma', 'Rajan Mehta', 'Asha Nair', 'Vikram Patel', 'Sunita Rao'];

interface Ticket {
  id: number; created_at: string; updated_at: string;
  po_number: string; organization_name: string;
  failed_parameters: string[]; assigned_to: string | null;
  status: string; resolution_notes: string | null;
}

export function ExceptionWorkflow() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED'>('ALL');
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [assigning, setAssigning] = useState(false);
  const [resolveNote, setResolveNote] = useState('');
  const [resolving, setResolving] = useState(false);

  const fetchTickets = async () => {
    try {
      const res = await axios.get(`${API}/exceptions`);
      setTickets(res.data);
    } catch { setTickets([]); } finally { setLoading(false); }
  };

  useEffect(() => { fetchTickets(); }, []);

  const handleAssign = async (ticketId: number, member: string) => {
    setAssigning(true);
    await axios.patch(`${API}/exceptions/${ticketId}`, { assigned_to: member });
    await fetchTickets();
    if (selected?.id === ticketId) {
      setSelected(prev => prev ? { ...prev, assigned_to: member, status: 'IN_PROGRESS' } : prev);
    }
    setAssigning(false);
  };

  const handleResolve = async (ticketId: number) => {
    setResolving(true);
    await axios.patch(`${API}/exceptions/${ticketId}`, { status: 'RESOLVED', resolution_notes: resolveNote });
    await fetchTickets();
    setSelected(null);
    setResolveNote('');
    setResolving(false);
  };

  const filtered = filter === 'ALL' ? tickets : tickets.filter(t => t.status === filter);
  const stats = {
    open: tickets.filter(t => t.status === 'OPEN').length,
    inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
    resolved: tickets.filter(t => t.status === 'RESOLVED').length,
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Exception Workflow Desk</h2>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest opacity-60">
          PO Failure Resolution • Assign → Review → Close • BR-CC-08
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-6">
        {[
          { label: 'Open', value: stats.open, color: 'rose', icon: TicketX },
          { label: 'In Progress', value: stats.inProgress, color: 'amber', icon: Clock },
          { label: 'Resolved', value: stats.resolved, color: 'emerald', icon: CheckCheck },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className={cn("modern-card p-6 rounded-2xl flex items-center gap-5 cursor-pointer hover:border-primary/20 transition-all")}
            onClick={() => setFilter(label.replace(' ', '_').toUpperCase() as any)}>
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border",
              color === 'rose' ? "bg-rose-500/10 border-rose-500/20 text-rose-500"
              : color === 'amber' ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
              : "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
            )}>
              <Icon size={22} />
            </div>
            <div>
              <p className="text-3xl font-bold tracking-tight">{value}</p>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider opacity-60">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-6">
        {/* Ticket List */}
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-muted-foreground" />
            <div className="flex p-1 bg-muted/40 rounded-xl border border-border/50">
              {(['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={cn("px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                    filter === f ? "bg-white dark:bg-slate-800 text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
                  )}>
                  {f.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><Loader2 size={32} className="animate-spin text-primary" /></div>
          ) : filtered.length === 0 ? (
            <div className="modern-card rounded-2xl p-20 text-center opacity-40 border-dashed border-2">
              <ClipboardList size={40} className="mx-auto mb-4" />
              <p className="font-bold uppercase tracking-widest text-xs">No exception tickets found</p>
              <p className="text-xs text-muted-foreground mt-2">Flagged POs from the PO Validation module appear here</p>
            </div>
          ) : (
            filtered.map(ticket => (
              <div key={ticket.id}
                onClick={() => setSelected(ticket)}
                className={cn("modern-card p-5 rounded-xl cursor-pointer hover:border-primary/30 transition-all",
                  selected?.id === ticket.id && "border-primary/40 bg-primary/5"
                )}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center border flex-shrink-0",
                      ticket.status === 'OPEN' ? "bg-rose-500/10 border-rose-500/20 text-rose-500"
                      : ticket.status === 'IN_PROGRESS' ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
                      : "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                    )}>
                      {ticket.status === 'OPEN' ? <AlertCircle size={16} />
                        : ticket.status === 'RESOLVED' ? <CheckCircle2 size={16} /> : <Clock size={16} />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{ticket.po_number}</p>
                      <p className="text-xs text-muted-foreground truncate">{ticket.organization_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={cn("px-2 py-0.5 rounded-md text-[8px] font-bold uppercase tracking-widest",
                      ticket.status === 'OPEN' ? "bg-rose-500/10 text-rose-600"
                      : ticket.status === 'IN_PROGRESS' ? "bg-amber-500/10 text-amber-600"
                      : "bg-emerald-500/10 text-emerald-600"
                    )}>{ticket.status.replace('_', ' ')}</span>
                    <ChevronRight size={14} className="text-muted-foreground opacity-40" />
                  </div>
                </div>
                {ticket.failed_parameters?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {ticket.failed_parameters.slice(0, 3).map((p, i) => (
                      <span key={i} className="px-2 py-0.5 bg-rose-500/5 text-rose-600 border border-rose-500/10 rounded text-[8px] font-bold uppercase tracking-wider">{p}</span>
                    ))}
                    {ticket.failed_parameters.length > 3 && (
                      <span className="text-[8px] text-muted-foreground font-bold opacity-50">+{ticket.failed_parameters.length - 3} more</span>
                    )}
                  </div>
                )}
                {ticket.assigned_to && (
                  <div className="mt-3 flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium">
                    <UserCheck size={11} className="text-primary" /> Assigned to {ticket.assigned_to}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className="w-80 flex-shrink-0 space-y-4">
            <div className="modern-card p-6 rounded-2xl space-y-5 sticky top-6">
              <div>
                <h4 className="font-bold text-base tracking-tight">{selected.po_number}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">{selected.organization_name}</p>
                <p className="text-[10px] text-muted-foreground opacity-50 mt-1">
                  Created: {new Date(selected.created_at).toLocaleString('en-IN')}
                </p>
              </div>

              <div>
                <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground opacity-60 mb-2">Failed Parameters</p>
                <div className="space-y-1.5">
                  {(selected.failed_parameters || []).map((p, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 bg-rose-500/5 rounded-lg border border-rose-500/10">
                      <AlertCircle size={12} className="text-rose-500 flex-shrink-0" />
                      <span className="text-xs font-bold text-rose-600">{p}</span>
                    </div>
                  ))}
                  {(!selected.failed_parameters || selected.failed_parameters.length === 0) && (
                    <p className="text-xs text-muted-foreground opacity-50">No failed parameters recorded</p>
                  )}
                </div>
              </div>

              {selected.status !== 'RESOLVED' && (
                <>
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground opacity-60 mb-2">Assign To</p>
                    <div className="space-y-1.5">
                      {TEAM_MEMBERS.map(m => (
                        <button key={m} onClick={() => handleAssign(selected.id, m)} disabled={assigning}
                          className={cn("w-full text-left p-2.5 rounded-lg border text-xs font-bold transition-all flex items-center gap-2",
                            selected.assigned_to === m
                              ? "bg-primary/10 border-primary/20 text-primary"
                              : "border-border/50 hover:border-primary/30 hover:bg-muted/20 text-muted-foreground"
                          )}>
                          <User size={12} />
                          {m}
                          {selected.assigned_to === m && <CheckCircle2 size={12} className="ml-auto text-primary" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground opacity-60 mb-2">Resolution Notes</p>
                    <textarea
                      value={resolveNote}
                      onChange={e => setResolveNote(e.target.value)}
                      placeholder="Describe the resolution..."
                      className="w-full h-24 p-3 bg-muted/20 border border-border/50 rounded-xl text-xs font-medium resize-none outline-none focus:border-primary/30 transition-colors text-foreground placeholder:text-muted-foreground"
                    />
                    <button onClick={() => handleResolve(selected.id)} disabled={resolving || !resolveNote.trim()}
                      className="mt-2 w-full py-3 bg-emerald-500 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-emerald-600 transition-colors disabled:opacity-40">
                      {resolving ? <Loader2 size={14} className="animate-spin mx-auto" /> : 'Mark Resolved'}
                    </button>
                  </div>
                </>
              )}

              {selected.status === 'RESOLVED' && selected.resolution_notes && (
                <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-emerald-600 mb-2">Resolution</p>
                  <p className="text-xs text-foreground leading-relaxed">{selected.resolution_notes}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
