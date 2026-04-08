import React, { useState, useEffect } from 'react';
import {
  Database, Search, Package, Users, ChevronRight, Loader2,
  FlaskConical, Tag, Clock, DollarSign, BarChart2, RefreshCw
} from 'lucide-react';
import { cn } from '../utils';
import axios from 'axios';

const API = 'http://localhost:8000/api';

interface Product {
  cas_number: string; internal_name: string; catalogue_number: string;
  available_pack_sizes: string[]; pharmacopoeia: string[];
  regulatory_cert: string; current_lot: string;
  unit_price_inr: number; hsn_code: string; lead_time_days: number;
}

interface Customer {
  key: string; full_name: string; gst_number: string; payment_terms: string;
  currency: string; credit_limit: number; tax_rate: number;
  max_lead_time_days: number; billing_addresses: string[]; shipping_addresses: string[];
}

export function ERPPanel() {
  const [activeTab, setActiveTab] = useState<'products' | 'customers'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Product | Customer | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [p, c] = await Promise.all([
        axios.get(`${API}/erp/product-master`),
        axios.get(`${API}/erp/customer-master`),
      ]);
      setProducts(p.data);
      setCustomers(c.data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const filteredProducts = products.filter(p =>
    p.internal_name.toLowerCase().includes(search.toLowerCase()) ||
    p.cas_number.includes(search) || p.catalogue_number.toLowerCase().includes(search.toLowerCase())
  );

  const filteredCustomers = customers.filter(c =>
    c.full_name.toLowerCase().includes(search.toLowerCase()) ||
    c.gst_number.includes(search)
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">ERP Integration Panel</h2>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest opacity-60">
            Product Master • Customer Master • Lot Management • BR-CC-06 / BR-CC-07
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchAll} className="p-3 bg-muted/30 border border-border/30 rounded-lg hover:bg-primary hover:text-white transition-all text-muted-foreground">
            <RefreshCw size={18} />
          </button>
          <div className="flex p-1 bg-muted/40 rounded-xl border border-border/50">
            {(['products', 'customers'] as const).map(tab => (
              <button key={tab} onClick={() => { setActiveTab(tab); setSelected(null); setSearch(''); }}
                className={cn("px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2",
                  activeTab === tab ? "bg-white dark:bg-slate-800 text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}>
                {tab === 'products' ? <FlaskConical size={14} /> : <Users size={14} />}
                {tab === 'products' ? 'Product Master' : 'Customer Master'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Products', value: products.length, icon: Package },
          { label: 'Total Customers', value: customers.length, icon: Users },
          { label: 'Avg Lead Time', value: `${Math.round(products.reduce((a, p) => a + p.lead_time_days, 0) / Math.max(products.length, 1))}d`, icon: Clock },
          { label: 'Avg Unit Price', value: `₹${Math.round(products.reduce((a, p) => a + p.unit_price_inr, 0) / Math.max(products.length, 1) / 1000)}k`, icon: DollarSign },
        ].map(s => (
          <div key={s.label} className="modern-card p-5 rounded-xl flex items-center gap-4">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary border border-primary/10">
              <s.icon size={18} />
            </div>
            <div>
              <p className="text-xl font-bold tracking-tight">{s.value}</p>
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider opacity-60">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={18} />
        <input
          type="text" value={search} onChange={e => { setSearch(e.target.value); setSelected(null); }}
          placeholder={activeTab === 'products' ? "Search by CAS, name, or catalogue number..." : "Search by company name or GST number..."}
          className="w-full pl-12 pr-6 py-4 bg-muted/20 border border-border/50 rounded-xl outline-none text-foreground focus:bg-muted/30 transition-all font-medium text-sm placeholder:text-muted-foreground"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-24"><Loader2 size={32} className="animate-spin text-primary" /></div>
      ) : (
        <div className="flex gap-6">
          {/* List */}
          <div className="flex-1 space-y-2 min-w-0">
            {activeTab === 'products' && filteredProducts.map(p => (
              <div key={p.cas_number} onClick={() => setSelected(p)}
                className={cn("modern-card p-5 rounded-xl cursor-pointer hover:border-primary/30 transition-all flex items-center gap-4",
                  (selected as Product)?.cas_number === p.cas_number && "border-primary/40 bg-primary/5"
                )}>
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary border border-primary/10 flex-shrink-0">
                  <FlaskConical size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">{p.internal_name}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[10px] font-mono text-muted-foreground">CAS: {p.cas_number}</span>
                    <span className="text-[10px] font-mono text-muted-foreground">{p.catalogue_number}</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-sm">₹{p.unit_price_inr.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground opacity-60">{p.lead_time_days}d lead</p>
                </div>
                <ChevronRight size={16} className="text-muted-foreground opacity-40 flex-shrink-0" />
              </div>
            ))}

            {activeTab === 'customers' && filteredCustomers.map(c => (
              <div key={c.key} onClick={() => setSelected(c)}
                className={cn("modern-card p-5 rounded-xl cursor-pointer hover:border-primary/30 transition-all flex items-center gap-4",
                  (selected as Customer)?.key === c.key && "border-primary/40 bg-primary/5"
                )}>
                <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center text-emerald-500 border border-emerald-500/10 flex-shrink-0">
                  <Users size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">{c.full_name}</p>
                  <p className="text-[10px] font-mono text-muted-foreground mt-1">GST: {c.gst_number}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-sm">₹{(c.credit_limit / 100000).toFixed(1)}L</p>
                  <p className="text-[10px] text-muted-foreground opacity-60">credit limit</p>
                </div>
                <ChevronRight size={16} className="text-muted-foreground opacity-40 flex-shrink-0" />
              </div>
            ))}

            {((activeTab === 'products' && filteredProducts.length === 0) || (activeTab === 'customers' && filteredCustomers.length === 0)) && (
              <div className="py-24 modern-card rounded-2xl text-center opacity-40 border-dashed border-2">
                <Database size={36} className="mx-auto mb-3" />
                <p className="font-bold uppercase tracking-widest text-xs">No results found</p>
              </div>
            )}
          </div>

          {/* Detail Panel */}
          {selected && activeTab === 'products' && (
            <div className="w-80 flex-shrink-0">
              <ProductDetail product={selected as Product} />
            </div>
          )}
          {selected && activeTab === 'customers' && (
            <div className="w-80 flex-shrink-0">
              <CustomerDetail customer={selected as Customer} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ProductDetail({ product }: { product: Product }) {
  const [lot, setLot] = useState<any>(null);
  useEffect(() => {
    axios.get(`http://localhost:8000/api/erp/lot/${product.cas_number}`)
      .then(r => setLot(r.data)).catch(() => setLot(null));
  }, [product.cas_number]);

  return (
    <div className="modern-card p-6 rounded-2xl space-y-5 sticky top-6">
      <div>
        <h4 className="font-bold text-base tracking-tight leading-snug">{product.internal_name}</h4>
        <p className="text-xs font-mono text-muted-foreground mt-1">CAS: {product.cas_number}</p>
        <p className="text-[10px] text-muted-foreground opacity-50 mt-0.5">{product.catalogue_number} • HSN: {product.hsn_code}</p>
      </div>

      <div className="space-y-3">
        {[
          { label: 'Unit Price (INR)', value: `₹${product.unit_price_inr.toLocaleString()}` },
          { label: 'Lead Time', value: `${product.lead_time_days} days` },
          { label: 'Regulatory Cert', value: product.regulatory_cert },
        ].map(f => (
          <div key={f.label} className="flex justify-between py-2 border-b border-border/30 last:border-0">
            <span className="text-xs text-muted-foreground">{f.label}</span>
            <span className="text-xs font-bold">{f.value}</span>
          </div>
        ))}
      </div>

      <div>
        <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground opacity-60 mb-2">Pack Sizes</p>
        <div className="flex flex-wrap gap-1.5">
          {product.available_pack_sizes.map(s => (
            <span key={s} className="px-2 py-1 bg-primary/5 border border-primary/10 rounded text-[10px] font-bold text-primary">{s}</span>
          ))}
        </div>
      </div>

      <div>
        <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground opacity-60 mb-2">Pharmacopoeia</p>
        <div className="flex flex-wrap gap-1.5">
          {product.pharmacopoeia.map(ph => (
            <span key={ph} className="px-2 py-1 bg-emerald-500/5 border border-emerald-500/10 rounded text-[10px] font-bold text-emerald-600">{ph}</span>
          ))}
        </div>
      </div>

      {lot && (
        <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl">
          <p className="text-[9px] font-bold uppercase tracking-widest text-amber-600 mb-2 flex items-center gap-1.5">
            <Tag size={11} /> FEFO Current Lot
          </p>
          <p className="text-xs font-bold font-mono">{lot.current_lot}</p>
          <p className="text-[10px] text-muted-foreground mt-1.5 leading-relaxed opacity-70">{lot.note}</p>
        </div>
      )}
    </div>
  );
}

function CustomerDetail({ customer }: { customer: Customer }) {
  return (
    <div className="modern-card p-6 rounded-2xl space-y-5 sticky top-6">
      <div>
        <h4 className="font-bold text-base tracking-tight">{customer.full_name}</h4>
        <p className="text-xs font-mono text-muted-foreground mt-1">GST: {customer.gst_number}</p>
      </div>

      <div className="space-y-2">
        {[
          { label: 'Payment Terms', value: customer.payment_terms },
          { label: 'Tax Rate', value: `${customer.tax_rate}%` },
          { label: 'Credit Limit', value: `₹${(customer.credit_limit / 100000).toFixed(1)}L` },
          { label: 'Max Lead Time', value: `${customer.max_lead_time_days} days` },
        ].map(f => (
          <div key={f.label} className="flex justify-between py-2 border-b border-border/30 last:border-0">
            <span className="text-xs text-muted-foreground">{f.label}</span>
            <span className="text-xs font-bold">{f.value}</span>
          </div>
        ))}
      </div>

      <div>
        <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground opacity-60 mb-2">Billing Addresses</p>
        {customer.billing_addresses.map((a, i) => (
          <div key={i} className="p-3 bg-muted/10 rounded-lg border border-border/30 text-xs text-foreground leading-relaxed mb-2">{a}</div>
        ))}
      </div>

      <div>
        <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground opacity-60 mb-2">Approved Ship-To</p>
        {customer.shipping_addresses.map((a, i) => (
          <div key={i} className="p-3 bg-muted/10 rounded-lg border border-border/30 text-xs text-foreground leading-relaxed mb-2">{a}</div>
        ))}
      </div>
    </div>
  );
}
