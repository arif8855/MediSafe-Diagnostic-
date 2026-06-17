import React from 'react';
import { User, Activity, Microscope, ClipboardList, LayoutDashboard, Brain, Smartphone, Database, Palette, Shield, Heart, FlaskConical } from 'lucide-react';
import { BrandingConfig } from '../types';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  brandConfig: BrandingConfig;
  onOpenBrandingModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab, brandConfig, onOpenBrandingModal }) => {
  const tabs = [
    { id: 'patient', label: 'Patient Portal', icon: User, color: 'hover:text-brand-orange' },
    { id: 'doctor', label: 'Doctor Workspace', icon: ClipboardList, color: 'hover:text-brand-orange' },
    { id: 'lab', label: 'Lab Bench', icon: Microscope, color: 'hover:text-brand-green' },
    { id: 'reception', label: 'Reception Billing', icon: Activity, color: 'hover:text-brand-green' },
    { id: 'admin', label: 'Admin Logs', icon: LayoutDashboard, color: 'hover:text-brand-orange' },
    { id: 'ai', label: 'Medisafe AI Assist', icon: Brain, color: 'hover:text-emerald-600' },
    { id: 'mobile', label: 'Mobile Mockup', icon: Smartphone, color: 'hover:text-brand-green' },
    { id: 'dev', label: 'Developer & AWS System', icon: Database, color: 'hover:text-neutral-900' },
  ];

  // Helper to render dynamic custom logo
  const renderLogo = () => {
    const primaryColor = brandConfig.primaryColor || '#FF6B00';
    const secondaryColor = brandConfig.secondaryColor || '#00A651';

    switch (brandConfig.logoSymbol) {
      case 'Microscope':
        return (
          <div className="h-12 w-12 rounded-xl flex items-center justify-center border shadow-xs relative" style={{ borderColor: `${primaryColor}22`, background: `linear-gradient(135deg, ${primaryColor}10, ${secondaryColor}10)` }}>
            <Microscope className="h-6 w-6" style={{ color: primaryColor }} />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-white" style={{ backgroundColor: secondaryColor }} />
          </div>
        );
      case 'Pulse':
        return (
          <div className="h-12 w-12 rounded-xl flex items-center justify-center border shadow-xs relative" style={{ borderColor: `${primaryColor}22`, background: `linear-gradient(135deg, ${primaryColor}10, ${secondaryColor}10)` }}>
            <Heart className="h-6 w-6 animate-pulse" style={{ color: primaryColor }} />
            <span className="absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full border border-white" style={{ backgroundColor: secondaryColor }} />
          </div>
        );
      case 'Shield':
        return (
          <div className="h-12 w-12 rounded-xl flex items-center justify-center border shadow-xs relative" style={{ borderColor: `${primaryColor}22`, background: `linear-gradient(135deg, ${primaryColor}10, ${secondaryColor}10)` }}>
            <Shield className="h-6 w-6" style={{ color: primaryColor }} />
            <span className="absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full border border-white" style={{ backgroundColor: secondaryColor }} />
          </div>
        );
      case 'Beaker':
        return (
          <div className="h-12 w-12 rounded-xl flex items-center justify-center border shadow-xs relative" style={{ borderColor: `${primaryColor}22`, background: `linear-gradient(135deg, ${secondaryColor}10, ${primaryColor}10)` }}>
            <FlaskConical className="h-6 w-6" style={{ color: secondaryColor }} />
            <span className="absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full border border-white" style={{ backgroundColor: primaryColor }} />
          </div>
        );
      case 'CustomEmoji':
        return (
          <div className="h-12 w-12 rounded-xl border border-neutral-250 flex items-center justify-center bg-neutral-50 shadow-xs text-2xl select-none">
            {brandConfig.customEmoji || '🔬'}
          </div>
        );
      case 'CustomImage':
        if (brandConfig.logoImage) {
          return (
            <div className="h-12 w-12 rounded-xl border border-neutral-200 overflow-hidden flex items-center justify-center bg-white shadow-xs">
              <img src={brandConfig.logoImage} alt="Custom Logo" className="h-full w-full object-contain p-0.5" referrerPolicy="no-referrer" />
            </div>
          );
        }
        return (
          <div className="h-12 w-12 rounded-xl border border-neutral-250 flex items-center justify-center bg-neutral-50 shadow-xs text-xl select-none">
            🖼️
          </div>
        );
      case 'CrossLeaf':
      default:
        // Core Medisafe Beautiful Cross & Leaf integrated matching the prompt logo perfectly
        return (
          <div className="relative h-12 w-12 shrink-0 select-none flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="h-11 w-11" xmlns="http://www.w3.org/2000/svg">
              {/* Vertical bar of cross */}
              <rect x="33" y="10" width="34" height="80" rx="14" fill={primaryColor} />
              
              {/* Horizontal bar of cross */}
              <rect x="10" y="33" width="80" height="34" rx="14" fill={primaryColor} />
              
              {/* Stem cutout: a thick white stroke path starting from bottom and going to top-right */}
              <path 
                d="M 40 76 C 40 60, 48 46, 62 34" 
                fill="none" 
                stroke="white" 
                strokeWidth="7" 
                strokeLinecap="round" 
              />
              
              {/* Beautiful green leaf pointing top-right */}
              <path 
                d="M 61 36 C 53 23, 73 9, 83 13 C 87 23, 75 42, 61 36 Z" 
                fill={secondaryColor} 
                stroke="white" 
                strokeWidth="2.5" 
                strokeLinejoin="round" 
              />
            </svg>
          </div>
        );
    }
  };

  // Split and style Brand Name with dynamic color accents
  const renderBrandName = () => {
    const text = brandConfig.brandName || 'MEDISAFE DIAGNOSTIC';
    
    // Special treatment for default/common Medisafe naming to match image branding
    if (text.toUpperCase().startsWith('MEDISAFE')) {
      const rest = text.substring(8); // everything after MEDISAFE
      return (
        <span className="font-extrabold text-xl tracking-tight text-neutral-900 leading-none italic">
          <span style={{ color: brandConfig.primaryColor }}>Medi</span>
          <span style={{ color: brandConfig.secondaryColor }}>Safe</span>
          {rest && <span className="text-neutral-500 font-bold text-xs ml-1.5 not-italic uppercase tracking-wider">{rest}</span>}
        </span>
      );
    }

    const parts = text.split(' ');
    if (parts.length > 1) {
      const first = parts.slice(0, -1).join(' ');
      const last = parts[parts.length - 1];
      return (
        <span className="font-black text-xl tracking-tight text-neutral-900 leading-none">
          {first} <span style={{ color: brandConfig.secondaryColor || '#00A651' }}>{last}</span>
        </span>
      );
    }
    return (
      <span className="font-black text-xl tracking-tight text-neutral-900 leading-none" style={{ color: brandConfig.primaryColor }}>
        {text}
      </span>
    );
  };

  return (
    <header className="bg-white border-b border-neutral-150 sticky top-0 z-40 shadow-xs" id="navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between py-4 lg:h-20 gap-4">
          
          {/* BRAND LOGO CONTAINER */}
          <div className="flex items-center justify-between w-full lg:w-auto gap-3">
            <div className="flex items-center gap-3">
              {renderLogo()}
              <div>
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  {renderBrandName()}
                  <span className="text-white font-extrabold text-[9px] px-1.5 py-0.5 rounded tracking-wide uppercase select-none" style={{ backgroundColor: brandConfig.primaryColor }}>SaaS</span>
                </div>
                <p className="text-[10px] text-neutral-500 font-bold tracking-wider uppercase mt-0.5">{brandConfig.brandSubtitle}</p>
              </div>
            </div>
            
            {/* MOB-ONLY CUSTOMIZE COG BUTTON */}
            <button
              onClick={onOpenBrandingModal}
              title="Customize App logo & brand theme colors"
              className="lg:hidden p-2 text-neutral-400 hover:text-neutral-700 bg-neutral-50 hover:bg-neutral-100 rounded-xl border border-neutral-200 transition"
            >
              <Palette className="h-4 w-4" />
            </button>
          </div>

          {/* DYNAMIC NAVIGATION TABS & DESKTOP BRANDING TRIGGERS */}
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-center gap-3 w-full lg:w-auto">
            <nav className="flex flex-wrap items-center justify-center gap-1 bg-neutral-100 p-1 rounded-2xl border border-neutral-200">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = currentTab === tab.id;
                
                let activeStyle = '';
                if (isActive) {
                  if (tab.id === 'patient' || tab.id === 'doctor' || tab.id === 'admin') {
                    activeStyle = 'text-white font-bold shadow-xs';
                  } else if (tab.id === 'lab' || tab.id === 'reception' || tab.id === 'mobile') {
                    activeStyle = 'text-white font-bold shadow-xs';
                  } else if (tab.id === 'ai') {
                    activeStyle = 'bg-radial from-emerald-600 to-emerald-700 text-white font-bold shadow-xs';
                  } else {
                    activeStyle = 'bg-neutral-800 text-white font-bold shadow-xs';
                  }
                } else {
                  activeStyle = 'text-neutral-600 hover:bg-neutral-200/60 transition font-medium';
                }

                return (
                  <button
                    key={tab.id}
                    onClick={() => setCurrentTab(tab.id)}
                    style={isActive && tab.id !== 'ai' && tab.id !== 'dev' ? {
                      background: `linear-gradient(135deg, ${
                        ['patient', 'doctor', 'admin'].includes(tab.id) 
                          ? brandConfig.primaryColor 
                          : brandConfig.secondaryColor
                      }, ${
                        ['patient', 'doctor', 'admin'].includes(tab.id) 
                          ? `${brandConfig.primaryColor}dd` 
                          : `${brandConfig.secondaryColor}dd`
                      })`
                    } : {}}
                    className={`text-[11px] lg:text-xs py-2 px-3.5 rounded-xl flex items-center gap-1.5 transition whitespace-nowrap focus:outline-none ${activeStyle}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            {/* DESKTOP-ONLY THEME CUSTOMIZER BUTTON */}
            <button
              onClick={onOpenBrandingModal}
              title="Customize App logo & brand theme colors"
              className="hidden lg:flex items-center gap-1.5 py-2 px-3.5 rounded-xl text-neutral-700 hover:text-black bg-white hover:bg-neutral-50 border border-neutral-250 font-bold text-xs transition shrink-0 shadow-2xs hover:shadow-xs active:bg-neutral-100"
            >
              <Palette className="h-3.5 w-3.5 text-orange-500 animate-spin" style={{ animationDuration: '8s' }} />
              Customize Brand Logo
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
