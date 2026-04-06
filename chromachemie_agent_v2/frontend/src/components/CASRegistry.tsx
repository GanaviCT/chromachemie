import React, { useState, useEffect } from 'react';
import { Database, Search, Plus, Edit2, Check, X, FlaskConical, AlertCircle, Loader2 } from 'lucide-react';
import { getCASLibrary, updateCASMapping } from '../api';
import { cn } from '../utils';
import { useAppContext } from '../context/AppContext';

export function CASRegistry() {
  const { userRole } = useAppContext();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ cas_number: '', common_name: '', internal_name: '' });
  const [isCreating, setIsCreating] = useState(false);
  const [newForm, setNewForm] = useState({ cas_number: '', common_name: '', internal_name: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const data = await getCASLibrary();
      setItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (item: any) => {
    setEditingId(item.id);
    setEditForm({ 
      cas_number: item.cas_number, 
      common_name: item.common_name, 
      internal_name: item.internal_name 
    });
  };

  const handleSave = async () => {
    try {
      await updateCASMapping(editForm);
      setEditingId(null);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreate = async () => {
    try {
      if (!newForm.cas_number || !newForm.common_name) return;
      await updateCASMapping(newForm);
      setIsCreating(false);
      setNewForm({ cas_number: '', common_name: '', internal_name: '' });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredItems = items.filter(item => 
    item.cas_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.common_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">CAS Intelligence Registry</h2>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest opacity-60">Chemical Mapping • ERP Integration</p>
        </div>
        {userRole === 'Administrator' && (
          <button 
            onClick={() => setIsCreating(true)}
            className="bg-primary text-white px-6 py-2.5 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all text-xs uppercase tracking-wider">
            <Plus size={16} />
            New Compound
          </button>
        )}
      </div>

      <div className="modern-card p-8 rounded-2xl bg-card space-y-6 relative overflow-hidden">
        <div className="relative z-10 space-y-6">
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground/40 group-focus-within:text-primary transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search by CAS number or common alias..."
              className="w-full pl-12 pr-6 py-3.5 bg-muted/20 border border-border/50 rounded-xl focus:bg-background outline-none transition-all font-bold text-sm text-foreground placeholder:text-muted-foreground/40"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="overflow-hidden border border-border/50 rounded-xl">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-muted/30 text-muted-foreground text-[10px] font-bold uppercase tracking-widest">
                  <th className="px-6 py-4">CAS Identity</th>
                  <th className="px-6 py-4">Common Name</th>
                  <th className="px-6 py-4">ERP Registry</th>
                  <th className="px-6 py-4">Node Sync</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {isCreating && (
                  <tr className="bg-primary/5 transition-colors group/row border-b-2 border-primary/20">
                    <td className="px-6 py-4 font-mono text-sm text-primary font-bold">
                        <input 
                          placeholder="e.g. 123-45-6"
                          className="bg-background border border-primary/40 shadow-sm rounded-lg px-3 py-2 w-full outline-none focus:ring-2 focus:ring-primary/40 text-xs"
                          value={newForm.cas_number}
                          onChange={e => setNewForm({...newForm, cas_number: e.target.value})}
                        />
                    </td>
                    <td className="px-6 py-4">
                        <input 
                          placeholder="Common Name..."
                          className="bg-background border border-primary/40 shadow-sm rounded-lg px-3 py-2 w-full outline-none focus:ring-2 focus:ring-primary/40 text-xs"
                          value={newForm.common_name}
                          onChange={e => setNewForm({...newForm, common_name: e.target.value})}
                        />
                    </td>
                    <td className="px-6 py-4">
                        <input 
                          placeholder="ERP Match..."
                          className="bg-background border border-primary/40 shadow-sm rounded-lg px-3 py-2 w-full outline-none focus:ring-2 focus:ring-primary/40 text-xs"
                          value={newForm.internal_name}
                          onChange={e => setNewForm({...newForm, internal_name: e.target.value})}
                        />
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-muted text-muted-foreground text-[9px] font-bold px-2.5 py-1 rounded-md tracking-widest uppercase shadow-sm">
                        PENDING
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={handleCreate} disabled={!newForm.cas_number} className="p-1.5 bg-primary text-white rounded-lg shadow-sm hover:scale-105 disabled:opacity-50 transition-all">
                            <Check size={14} />
                          </button>
                          <button onClick={() => { setIsCreating(false); setNewForm({ cas_number: '', common_name: '', internal_name: '' }); }} className="p-1.5 bg-muted text-muted-foreground rounded-lg hover:bg-muted/80 hover:text-foreground transition-all">
                            <X size={14} />
                          </button>
                        </div>
                    </td>
                  </tr>
                )}
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-24 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Loader2 size={32} className="text-primary animate-spin" />
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Accessing Registry...</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-24 text-center">
                      <div className="flex flex-col items-center gap-2 opacity-20">
                        <Database size={40} />
                        <p className="text-xs font-bold uppercase tracking-widest">No matching records</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/10 transition-colors group/row">
                    <td className="px-6 py-4 font-mono text-sm text-primary font-bold">
                      {editingId === item.id ? (
                        <input 
                          className="bg-background border border-primary/20 rounded-lg px-3 py-1.5 w-full outline-none focus:ring-2 focus:ring-primary/20 text-xs text-foreground"
                          value={editForm.cas_number}
                          onChange={e => setEditForm({...editForm, cas_number: e.target.value})}
                        />
                      ) : (
                        <div className="flex items-center gap-2">
                           <div className="w-1.5 h-1.5 rounded-full bg-primary/40"></div>
                           {item.cas_number}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {editingId === item.id ? (
                        <input 
                          className="bg-background border border-primary/20 rounded-lg px-3 py-1.5 w-full outline-none focus:ring-2 focus:ring-primary/20 text-xs text-foreground"
                          value={editForm.common_name}
                          onChange={e => setEditForm({...editForm, common_name: e.target.value})}
                        />
                      ) : (
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-muted/50 rounded-lg flex items-center justify-center text-muted-foreground group-hover/row:text-primary transition-all">
                            <FlaskConical size={14} />
                          </div>
                          <span className="font-bold text-foreground text-sm">{item.common_name}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground text-xs font-semibold">
                      {editingId === item.id ? (
                        <input 
                          className="bg-background border border-primary/20 rounded-lg px-3 py-1.5 w-full outline-none focus:ring-2 focus:ring-primary/20 text-xs text-foreground"
                          value={editForm.internal_name}
                          onChange={e => setEditForm({...editForm, internal_name: e.target.value})}
                        />
                      ) : item.internal_name}
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-emerald-500/5 text-emerald-600 text-[9px] font-bold px-2.5 py-1 rounded-md border border-emerald-500/10 tracking-widest uppercase shadow-sm">
                        SECURE SYNC
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {editingId === item.id ? (
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={handleSave} className="p-1.5 bg-emerald-500 text-white rounded-lg shadow-sm">
                            <Check size={14} />
                          </button>
                          <button onClick={() => setEditingId(null)} className="p-1.5 bg-muted text-muted-foreground rounded-lg">
                            <X size={14} />
                          </button>
                        </div>
                      ) : userRole === 'Administrator' ? (
                        <div className="relative inline-block">
                          <span className="absolute inset-0 rounded-lg bg-primary opacity-60 animate-ping"></span>
                          <button 
                            onClick={() => startEdit(item)}
                            className="relative z-10 p-2 bg-primary/20 text-primary hover:text-white hover:bg-primary dark:bg-primary/40 dark:text-white rounded-lg shadow-sm"
                          >
                            <Edit2 size={16} />
                          </button>
                        </div>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
