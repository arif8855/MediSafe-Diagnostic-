import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { PatientPortal } from './components/PatientPortal';
import { DoctorPortal } from './components/DoctorPortal';
import { LabPortal } from './components/LabPortal';
import { ReceptionPortal } from './components/ReceptionPortal';
import { AdminPortal } from './components/AdminPortal';
import { AIAssistant } from './components/AIAssistant';
import { MobileSimulator } from './components/MobileSimulator';
import { DevCenter } from './components/DevCenter';
import { SystemState, BrandingConfig } from './types';
import { BrandingModal } from './components/BrandingModal';
import { RefreshCw, ShieldAlert, Sparkles, AlertCircle } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('patient');
  const [dbState, setDbState] = useState<SystemState | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('PT-1002'); // Priyanka Patel defaulted
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  // Custom brand logo & colors state
  const [brandConfig, setBrandConfig] = useState<BrandingConfig>({
    logoSymbol: 'CrossLeaf',
    brandName: 'MEDISAFE DIAGNOSTIC',
    brandSubtitle: 'Accurate Reports, Trusted Care • Pathology Workspace',
    primaryColor: '#FF6B00',
    secondaryColor: '#00A651',
    customEmoji: '🔬',
  });
  const [isBrandingOpen, setIsBrandingOpen] = useState<boolean>(false);

  // Sync state with node-express background database
  useEffect(() => {
    setIsLoading(true);
    
    // Fetch DB State
    fetch('/api/state')
      .then((res) => {
        if (!res.ok) throw new Error('API server unreachable');
        return res.json();
      })
      .then((data: SystemState) => {
        setDbState(data);
        setErrorBanner(null);
      })
      .catch((err) => {
        console.error('Error fetching system state:', err);
        setErrorBanner('Unable to sync live records with Medisafe Node server. Please verify dev server state.');
      })
      .finally(() => {
        setIsLoading(false);
      });

    // Fetch Custom Branding details
    fetch('/api/branding')
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data: BrandingConfig) => {
        if (data && data.brandName) {
          setBrandConfig(data);
        }
      })
      .catch((err) => console.log('Branding server fetch fallback'));
  }, [refreshTrigger]);

  // Inject dynamic CSS style variables to globally skin elements across the app
  useEffect(() => {
    if (brandConfig) {
      const styleId = 'dynamic-branding-style-overrides';
      let styleEl = document.getElementById(styleId);
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
      }
      styleEl.innerHTML = `
        :root {
          --color-brand-orange: ${brandConfig.primaryColor} !important;
          --color-brand-green: ${brandConfig.secondaryColor} !important;
        }
        .text-brand-orange { color: ${brandConfig.primaryColor} !important; }
        .bg-brand-orange { background-color: ${brandConfig.primaryColor} !important; }
        .border-brand-orange { border-color: ${brandConfig.primaryColor} !important; }
        .text-brand-green { color: ${brandConfig.secondaryColor} !important; }
        .bg-brand-green { background-color: ${brandConfig.secondaryColor} !important; }
        .border-brand-green { border-color: ${brandConfig.secondaryColor} !important; }
      `;
    }
  }, [brandConfig]);

  const triggerRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-neutral-50/50 flex flex-col text-neutral-800">
      
      {/* Sticky Top-Most Sync Diagnostic Banner */}
      <div className="bg-neutral-900 text-neutral-200 py-2.5 px-4 text-xs font-medium border-b border-neutral-800 select-none">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="font-bold text-orange-400 font-mono">[Full-Stack Active]</span>
            <span>Pathology workflow actions sync instantly across Dr. Appointments, Labs, and Patients Ledger in real-time.</span>
          </div>
          <button
            onClick={triggerRefresh}
            className="text-neutral-400 hover:text-white transition flex items-center gap-1.5 shrink-0 hover:rotate-180 duration-500 font-bold"
          >
            <RefreshCw className="h-3 w-3" /> Sync Live Database
          </button>
        </div>
      </div>

      {/* Primary Brand Navigation Header */}
      <Navbar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        brandConfig={brandConfig}
        onOpenBrandingModal={() => setIsBrandingOpen(true)}
      />

      {/* Error State Banner */}
      {errorBanner && (
        <div className="bg-rose-50 border-y border-rose-200 text-rose-805 py-3 px-4 text-xs font-bold text-center flex items-center justify-center gap-2">
          <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0 animate-pulse" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Main Container Stage Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8" id="primary-stage-view">
        {isLoading && !dbState ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <RefreshCw className="h-8 w-8 animate-spin text-[#FF6B00]" />
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Warming Medisafe Pathology Core...</span>
          </div>
        ) : dbState ? (
          <div className="space-y-4">
            {currentTab === 'patient' && (
              <PatientPortal
                dbState={dbState}
                triggerRefresh={triggerRefresh}
                selectedPatientId={selectedPatientId}
                setSelectedPatientId={setSelectedPatientId}
              />
            )}
            {currentTab === 'doctor' && (
              <DoctorPortal dbState={dbState} triggerRefresh={triggerRefresh} />
            )}
            {currentTab === 'lab' && (
              <LabPortal dbState={dbState} triggerRefresh={triggerRefresh} />
            )}
            {currentTab === 'reception' && (
              <ReceptionPortal dbState={dbState} triggerRefresh={triggerRefresh} />
            )}
            {currentTab === 'admin' && (
              <AdminPortal dbState={dbState} triggerRefresh={triggerRefresh} />
            )}
            {currentTab === 'ai' && (
              <AIAssistant />
            )}
            {currentTab === 'mobile' && (
              <MobileSimulator dbState={dbState} triggerRefresh={triggerRefresh} selectedPatientId={selectedPatientId} />
            )}
            {currentTab === 'dev' && (
              <DevCenter />
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
            <AlertCircle className="h-10 w-10 text-neutral-300" />
            <div>
              <h3 className="font-bold text-neutral-800">Connection Interrupted</h3>
              <p className="text-xs text-neutral-500 mt-1">Please inspect server terminal output log registries or refresh dev servers.</p>
            </div>
          </div>
        )}
      </main>

      {/* Global Minimal Footer */}
      <footer className="bg-white border-t border-neutral-150 py-4 text-center text-[10px] text-neutral-400 font-semibold uppercase tracking-widest select-none">
        © 2026 Medisafe Central Diagnostic Laboratories • Accreted HIPAA Standard Workspace • NABL Certified
      </footer>

      {/* Dynamic Branding & Logo Customizer Modal */}
      <BrandingModal 
        isOpen={isBrandingOpen} 
        onClose={() => setIsBrandingOpen(false)} 
        brandConfig={brandConfig} 
        onSave={setBrandConfig} 
      />
    </div>
  );
}
