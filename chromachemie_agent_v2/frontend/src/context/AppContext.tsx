import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AppContextType {
  // Global settings
  selectedOrg: string;
  setSelectedOrg: (org: string) => void;
  userRole: 'Administrator' | 'Agent';
  setUserRole: (role: 'Administrator' | 'Agent') => void;
  
  // PO Validation State
  file: File | null;
  setFile: (file: File | null) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  result: any;
  setResult: (result: any) => void;
  error: string | null;
  setError: (error: string | null) => void;
  step: number;
  setStep: (step: number) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  showAdvanced: boolean;
  setShowAdvanced: (show: boolean) => void;
  
  // Reset PO function
  resetPOState: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [selectedOrg, setSelectedOrg] = useState<string>('Global');
  const [userRole, setUserRole] = useState<'Administrator' | 'Agent'>('Administrator');
  
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<number>(0); 
  const [activeTab, setActiveTab] = useState<string>('Identity');
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  const resetPOState = () => {
    setFile(null);
    setLoading(false);
    setResult(null);
    setError(null);
    setStep(0);
    setActiveTab('Identity');
    setShowAdvanced(false);
  };

  return (
    <AppContext.Provider value={{
      selectedOrg, setSelectedOrg,
      userRole, setUserRole,
      file, setFile,
      loading, setLoading,
      result, setResult,
      error, setError,
      step, setStep,
      activeTab, setActiveTab,
      showAdvanced, setShowAdvanced,
      resetPOState
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
