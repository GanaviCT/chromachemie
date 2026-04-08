import React, { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  ShieldCheck,
  Database,
  Truck,
  LayoutDashboard,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  Sun,
  Moon,
  FlaskConical,
  LogOut,
  User,
  Layout,
  BookOpen,
  FileText,
  Building2,
  ChevronDown
} from 'lucide-react';
import { cn } from './utils';
import { DashboardHome } from './components/DashboardHome';
import { ValidatePO } from './components/ValidatePO';
import { CustomsPortal } from './components/CustomsPortal';
import { CASRegistry } from './components/CASRegistry';
import { ProcurementHub } from './components/ProcurementHub';
import { AuditLogs } from './components/AuditLogs';
import { BatchProcessor } from './components/BatchProcessor';
import { ExceptionWorkflow } from './components/ExceptionWorkflow';
import { ERPPanel } from './components/ERPPanel';
import { useAppContext } from './context/AppContext';

type Page = 'dashboard' | 'validate' | 'customs' | 'cas' | 'procurement' | 'audit' | 'batch' | 'exceptions' | 'erp';

function App() {
  const { selectedOrg, setSelectedOrg, userRole, setUserRole } = useAppContext();
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [roleToast, setRoleToast] = useState<string | null>(null);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setTimeout(() => {
      setIsAuthenticating(false);
      setIsAuthenticated(true);
    }, 1500);
  };

  const handleRoleToggle = () => {
    const newRole = userRole === 'Administrator' ? 'Agent' : 'Administrator';
    setUserRole(newRole);
    setRoleToast(newRole);
    setTimeout(() => setRoleToast(null), 3000);
  };

  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const handleGlobalSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setGlobalSearchQuery(query);
    
    if (query.trim().length === 0) {
      setSearchResults([]);
      setShowGlobalSearch(false);
      return;
    }

    const lowerQ = query.toLowerCase();
    const mockData = [
      { type: 'PO', title: 'PO-2024-9182', sub: 'Sun Pharmaceutical • Pending', icon: <FileText size={16} /> },
      { type: 'PO', title: 'PO-2024-1142', sub: 'Bayer AG • Approved', icon: <FileText size={16} /> },
      { type: 'Vendor', title: 'Global Chem Network', sub: 'Verified Supplier • Europe', icon: <Truck size={16} /> },
      { type: 'Compound', title: '123-45-6', sub: 'Methanol • Reference Standard', icon: <FlaskConical size={16} /> },
      { type: 'Compound', title: '50-00-0', sub: 'Formaldehyde • Hazardous', icon: <FlaskConical size={16} /> }
    ];
    
    setSearchResults(mockData.filter(d => d.title.toLowerCase().includes(lowerQ) || d.sub.toLowerCase().includes(lowerQ)));
    setShowGlobalSearch(true);
  };

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/dashboard/recent-activity');
        const data = await res.json();
        setNotifications(data.slice(0, 4));
      } catch(e) {}
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const menuItems = [
    { id: 'dashboard', label: 'Home Intelligence', icon: LayoutDashboard },
    { id: 'validate', label: 'Extraction Node', icon: ClipboardCheck },
    { id: 'batch', label: 'Batch Engine', icon: Layout },
    { id: 'audit', label: 'Audit Logs', icon: FileText },
    { id: 'exceptions', label: 'Exception Desk', icon: BookOpen },
    { id: 'customs', label: 'Clearance Portal', icon: ShieldCheck },
    { id: 'cas', label: 'Chemical Ledger', icon: Database },
    { id: 'erp', label: 'ERP Viewer', icon: Building2 },
    { id: 'procurement', label: 'Supply Network', icon: Truck },
  ];

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#060913] flex items-center justify-center p-4 relative overflow-hidden dark">
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] [mask-image:radial-gradient(circle_at_center,black,transparent_80%)] opacity-30 pointer-events-none" />
        
        {/* Animated Architectural Background */}
        <div className="absolute inset-0 pointer-events-none opacity-50 mix-blend-overlay" style={{ backgroundImage: 'radial-gradient(circle at 50% 0%, var(--primary) 0%, transparent 70%)', transform: 'translateY(-30%)' }}></div>
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-600/30 blur-[120px] rounded-full mix-blend-screen animate-pulse pointer-events-none" style={{ animationDuration: '4s' }}></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/20 blur-[100px] rounded-full mix-blend-screen animate-pulse pointer-events-none" style={{ animationDelay: '1s', animationDuration: '5s' }}></div>
        <div className="absolute top-[20%] left-[20%] w-[300px] h-[300px] bg-emerald-500/10 blur-[90px] rounded-full mix-blend-screen animate-pulse pointer-events-none" style={{ animationDelay: '2s', animationDuration: '6s' }}></div>

        {/* Floating Login Card Wrapper */}
        <div className="relative group animate-in zoom-in-95 duration-1000 fade-in slide-in-from-bottom-12 w-full max-w-md">
          {/* Glowing Animated Border Behind Card */}
          <div className="absolute -inset-[2px] rounded-[26px] bg-gradient-to-r from-primary/50 via-indigo-500/50 to-emerald-500/30 opacity-40 blur-md group-hover:opacity-70 transition-opacity duration-1000"></div>
          
          <div className="w-full bg-[#0a0f1d]/90 backdrop-blur-3xl p-10 rounded-3xl relative z-10 border border-white/10 shadow-[0_0_80px_-15px_rgba(99,102,241,0.2)]">
            <div className="flex flex-col items-center mb-10">
              <div className="w-20 h-20 rounded-2xl brand-gradient flex items-center justify-center text-white mb-6 shadow-[0_0_40px_rgba(99,102,241,0.5)] relative">
                <FlaskConical size={36} className={cn("transition-all duration-500", isAuthenticating ? "animate-spin" : "animate-bounce")} />
                {/* Nested Pulsing rings around icon */}
                <div className="absolute inset-0 rounded-2xl border-2 border-white/40 animate-ping opacity-20" style={{ animationDuration: '1.5s' }}></div>
                <div className="absolute -inset-2 rounded-[24px] border border-white/20 animate-ping opacity-10" style={{ animationDuration: '2s', animationDelay: '0.5s' }}></div>
              </div>
              <h1 className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-white/60 mb-2 drop-shadow-lg">CHROMA</h1>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
                <p className="text-[11px] font-bold uppercase tracking-[0.4em] text-primary">Agent Hub V2.0</p>
              </div>
            </div>
            
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-indigo-200/50 ml-1">Username / Agent ID</label>
                <div className="relative">
                  <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input type="text" value="Ganavi_Admin" readOnly className="w-full bg-black/40 border border-white/5 rounded-xl pl-11 pr-5 py-4 text-sm text-white font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all shadow-inner" />
                </div>
              </div>
              <div className="space-y-1.5 pb-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-indigo-200/50 ml-1">Security Token</label>
                <div className="relative">
                  <ShieldCheck size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input type="password" value="••••••••••••••" readOnly className="w-full bg-black/40 border border-white/5 rounded-xl pl-11 pr-5 py-4 text-sm text-white font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all shadow-inner" />
                </div>
              </div>
              
              <button disabled={isAuthenticating} type="submit" className="w-full relative overflow-hidden brand-gradient text-white font-bold text-sm py-4 rounded-xl transition-all hover:scale-[1.02] shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_40px_rgba(99,102,241,0.5)] flex items-center justify-center gap-3 group border border-white/10">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[150%] animate-[shimmer_2s_infinite]"></div>
                {isAuthenticating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span className="tracking-wide relative z-10 text-[13px] uppercase">Validating Neural Link...</span>
                  </>
                ) : (
                  <span className="tracking-wide relative z-10 text-[13px] uppercase">Establish Secure Connection</span>
                )}
              </button>
            </form>
            <div className="mt-8 text-center border-t border-white/10 pt-6">
              <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2">
                <ShieldCheck size={14} className="text-emerald-400/70 animate-pulse" /> E2E Encrypted Channel
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex h-screen overflow-hidden transition-colors duration-500", isDarkMode ? "dark bg-background" : "bg-background")}>
      {/* Refined Enterprise Sidebar */}
      <aside className={cn(
        "h-full sidebar-gradient transition-all duration-300 flex flex-col z-20 shadow-xl",
        isSidebarOpen ? "w-64" : "w-20"
      )}>
        <div className="p-6 border-b border-white/5 flex items-center gap-4">
          <div className="w-10 h-10 min-w-[40px] brand-gradient rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <FlaskConical size={20} />
          </div>
          {isSidebarOpen && (
            <div className="animate-in fade-in slide-in-from-left-2 duration-300">
              <h1 className="text-base font-bold text-white tracking-tight uppercase">Chroma</h1>
              <p className="text-[10px] text-white/40 font-medium tracking-widest uppercase">Agent V2.0</p>
            </div>
          )}
        </div>

        <nav className="flex-1 px-3 py-8 space-y-1.5 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id as Page)}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group relative",
                activePage === item.id
                  ? "bg-white/10 text-white"
                  : "text-white/50 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon size={18} className={cn(
                "transition-transform duration-300",
                activePage === item.id ? "text-primary scale-110" : "text-inherit group-hover:scale-105"
              )} />
              {isSidebarOpen && <span className="font-medium text-sm tracking-wide">{item.label}</span>}
              {activePage === item.id && (
                <div className="absolute left-0 w-1 h-6 bg-primary rounded-r-full shadow-[0_0_12px_rgba(99,102,241,0.8)] transition-all duration-300"></div>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5 mx-2">
          <button className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-white/40 hover:bg-white/5 hover:text-white transition-all group">
            <Settings size={18} />
            {isSidebarOpen && <span className="text-sm font-medium">Settings</span>}
          </button>
        </div>
      </aside>

      {/* Primary Workspace */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 bg-white/10 dark:bg-black/10 backdrop-blur-md border-b border-border/50 flex items-center justify-between px-8 z-50 shadow-sm relative">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="w-9 h-9 flex items-center justify-center hover:bg-muted/50 rounded-lg text-muted-foreground transition-all"
            >
              <Menu size={20} />
            </button>
            <div className="hidden sm:block">
              <h2 className="text-sm font-bold text-foreground uppercase tracking-widest">{activePage} Analysis</h2>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 bg-muted/30 px-3 py-1.5 rounded-lg border border-border/50 hidden md:flex">
              <Building2 size={16} className="text-muted-foreground" />
              <select
                value={selectedOrg}
                onChange={(e) => setSelectedOrg(e.target.value)}
                className="bg-transparent text-xs font-semibold focus:outline-none appearance-none cursor-pointer text-foreground pr-2"
              >
                <option value="Global">Global Operations</option>
                <option value="Sun Pharmaceutical">Sun Pharmaceutical</option>
                <option value="Bayer">Bayer AG</option>
                <option value="GSK">GlaxoSmithKline</option>
                <option value="Pfizer">Pfizer Pharma</option>
                <option value="Novartis">Novartis Meds</option>
                <option value="Sanofi">Sanofi Health</option>
                <option value="Roche">Roche Diagnostics</option>
              </select>
              <ChevronDown size={14} className="text-muted-foreground pointer-events-none -ml-1" />
            </div>

            <div className="relative hidden xl:block ml-2">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={16} />
                <input
                  type="text"
                  placeholder="Search PO#, Vendor, or CAS..."
                  value={globalSearchQuery}
                  onChange={handleGlobalSearch}
                  onFocus={() => { if(globalSearchQuery.trim().length > 0) setShowGlobalSearch(true); }}
                  onBlur={() => setTimeout(() => setShowGlobalSearch(false), 200)}
                  className="bg-muted/50 border border-border/50 rounded-lg py-2 pl-10 pr-6 text-xs w-[260px] lg:w-[300px] font-medium text-foreground focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                />
              </div>

              {showGlobalSearch && (
                <div className="absolute top-full left-0 mt-2 w-[300px] bg-background border border-border shadow-2xl rounded-xl z-50 overflow-hidden">
                  <div className="p-3 border-b border-border/50 bg-muted/20">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Global Search Results</p>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {searchResults.length === 0 ? (
                       <p className="p-4 text-xs text-muted-foreground text-center">No matches found for "{globalSearchQuery}"</p>
                    ) : (
                      searchResults.map((res, i) => (
                        <div key={i} onClick={() => { 
                          setGlobalSearchQuery(''); 
                          setShowGlobalSearch(false); 
                          if (res.type === 'PO') setActivePage('audit');
                          else if (res.type === 'Vendor') setActivePage('procurement');
                          else if (res.type === 'Compound') setActivePage('cas');
                        }} className="flex items-center gap-3 p-3 border-b border-border/10 hover:bg-muted/50 transition-colors cursor-pointer">
                           <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                              {res.icon}
                           </div>
                           <div>
                              <p className="text-xs font-bold text-foreground flex items-center gap-2">
                                {res.title}
                                <span className={cn(
                                  "text-[8px] px-1.5 py-0.5 rounded border uppercase tracking-widest",
                                  res.type === 'PO' ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" :
                                  res.type === 'Vendor' ? "bg-amber-500/10 text-amber-600 border-amber-500/20" : "bg-primary/10 text-primary border-primary/20"
                                )}>{res.type}</span>
                              </p>
                              <p className="text-[10px] text-muted-foreground mt-0.5">{res.sub}</p>
                           </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={toggleTheme}
                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-muted/50 text-muted-foreground transition-all"
              >
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-muted/50 text-muted-foreground transition-all relative"
                >
                  <Bell size={18} />
                  {notifications.length > 0 && <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-rose-500 rounded-full"></span>}
                </button>
                
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-72 bg-background border border-border shadow-2xl rounded-xl z-50 overflow-hidden text-left flex flex-col">
                    <div className="p-3 border-b border-border/50 bg-muted/20">
                      <p className="text-xs font-bold uppercase tracking-widest text-foreground">Live Alert Stream</p>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-muted-foreground text-center">No new alerts</p>
                      ) : (
                        notifications.map((n, i) => (
                          <div key={i} onClick={() => { setActivePage('audit'); setShowNotifications(false); }} className="p-3 border-b border-border/10 hover:bg-muted/50 transition-colors cursor-pointer top-notification-item">
                            <p className="text-xs font-bold text-foreground">PO {n.id} <span className={n.status === 'APPROVED' ? 'text-emerald-500' : 'text-rose-500'}>({n.status})</span></p>
                            <p className="text-[10px] text-muted-foreground mt-1">{n.customer} • {n.time}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="h-5 w-[1px] bg-border mx-2"></div>

              <div
                className={cn(
                  "flex items-center gap-3 group cursor-pointer p-1.5 pr-3 rounded-lg transition-all border",
                  userRole === 'Administrator' 
                    ? "bg-emerald-500/5 border-emerald-500/30 hover:bg-emerald-500/10" 
                    : "bg-muted/10 border-transparent hover:bg-muted/30 hover:border-border/50"
                )}
                onClick={handleRoleToggle}
              >
                <div className={cn(
                  "w-8 h-8 rounded-md text-white font-bold text-xs flex items-center justify-center shadow-sm transition-all duration-300",
                  userRole === 'Administrator' ? "bg-emerald-500 shadow-emerald-500/20" : "bg-muted-foreground"
                )}>
                  {userRole === 'Administrator' ? <ShieldCheck size={16} /> : "G"}
                </div>
                <div className="hidden md:block">
                  <p className="text-[11px] font-bold text-foreground leading-none">Ganavi</p>
                  <p className={cn(
                    "text-[9px] font-bold mt-1 uppercase tracking-widest",
                    userRole === 'Administrator' ? "text-emerald-500" : "text-muted-foreground"
                  )}>{userRole}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto bg-[#f9fafb] dark:bg-[#020617] text-slate-900 dark:text-white p-8 custom-scrollbar relative">
          <div key={activePage} className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out fill-mode-both">
            <PageRouter page={activePage} />
          </div>
        </div>

        {/* Global Floating Toasts */}
        {roleToast && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-top-4 duration-300 pointer-events-none">
            <div className={cn(
              "px-6 py-3.5 rounded-full shadow-2xl border flex items-center gap-3",
              roleToast === 'Administrator' 
                ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-700 dark:text-emerald-400 backdrop-blur-xl" 
                : "bg-muted-foreground/10 border-muted-foreground/30 text-foreground backdrop-blur-xl"
            )}>
              {roleToast === 'Administrator' ? <ShieldCheck size={20} /> : <User size={20} />}
              <span className="font-bold text-sm tracking-wide">
                System Role Changed: <span className="uppercase">{roleToast}</span>
              </span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function PageRouter({ page }: { page: Page }) {
  switch (page) {
    case 'dashboard': return <DashboardHome />;
    case 'validate': return <ValidatePO />;
    case 'audit': return <AuditLogs />;
    case 'customs': return <CustomsPortal />;
    case 'cas': return <CASRegistry />;
    case 'procurement': return <ProcurementHub />;
    case 'batch': return <BatchProcessor />;
    case 'exceptions': return <ExceptionWorkflow />;
    case 'erp': return <ERPPanel />;
    default: return <DashboardHome />;
  }
}

export default App;
