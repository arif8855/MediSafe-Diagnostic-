import React, { useState } from 'react';
import { X, Sparkles, Paintbrush, Heart, Shield, Microscope, HelpCircle, Palette } from 'lucide-react';
import { BrandingConfig } from '../types';

interface BrandingModalProps {
  isOpen: boolean;
  onClose: () => void;
  brandConfig: BrandingConfig;
  onSave: (newConfig: BrandingConfig) => void;
}

export const BrandingModal: React.FC<BrandingModalProps> = ({ isOpen, onClose, brandConfig, onSave }) => {
  const [logoSymbol, setLogoSymbol] = useState<string>(brandConfig.logoSymbol);
  const [brandName, setBrandName] = useState<string>(brandConfig.brandName);
  const [brandSubtitle, setBrandSubtitle] = useState<string>(brandConfig.brandSubtitle);
  const [primaryColor, setPrimaryColor] = useState<string>(brandConfig.primaryColor);
  const [secondaryColor, setSecondaryColor] = useState<string>(brandConfig.secondaryColor);
  const [customEmoji, setCustomEmoji] = useState<string>(brandConfig.customEmoji || '🔬');
  const [logoImage, setLogoImage] = useState<string>(brandConfig.logoImage || '');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoImage(reader.result as string);
        setLogoSymbol('CustomImage');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please drop an image file (PNG, JPG, SVG, WEBP).');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoImage(reader.result as string);
        setLogoSymbol('CustomImage');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const updated = {
      logoSymbol,
      brandName: brandName.toUpperCase(),
      brandSubtitle,
      primaryColor,
      secondaryColor,
      customEmoji,
      logoImage,
    };

    fetch('/api/branding', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to save branding');
        return res.json();
      })
      .then((data) => {
        onSave(data);
        onClose();
      })
      .catch((err) => {
        console.error('Error updating branding:', err);
        // Fallback local updates if offline
        onSave(updated);
        onClose();
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const presetColors = [
    { name: 'Medisafe Original', primary: '#FF6B00', secondary: '#00A651' },
    { name: 'Teal & Cyan Pulse', primary: '#0D9488', secondary: '#06B6D4' },
    { name: 'Cobalt Shield', primary: '#1D4ED8', secondary: '#059669' },
    { name: 'Crimson Heart', primary: '#DC2626', secondary: '#4F46E5' },
    { name: 'Amethyst Grace', primary: '#7C3AED', secondary: '#EC4899' },
    { name: 'Cyberpunk Neon', primary: '#F43F5E', secondary: '#10B981' },
  ];

  return (
    <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all" id="branding-modal-wrapper">
      <div className="bg-white rounded-2xl border border-neutral-200 w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="bg-neutral-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Palette className="h-5 w-5 text-orange-400" />
            <div>
              <h3 className="font-extrabold text-base tracking-tight">Interactive Brand & Logo Editor</h3>
              <p className="text-[10px] text-neutral-400">Live customize Medisafe UI colors, logo and text</p>
            </div>
          </div>
          <button onClick={onClose} className="text-neutral-400 hover:text-white transition p-1 rounded-lg">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
          
          {/* Preset Theme Quickselect */}
          <div className="space-y-2">
            <label className="font-bold text-neutral-700 flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-orange-500" /> Choose Preset Theme
            </label>
            <div className="grid grid-cols-2 gap-2">
              {presetColors.map((p) => (
                <button
                  type="button"
                  key={p.name}
                  onClick={() => {
                    setPrimaryColor(p.primary);
                    setSecondaryColor(p.secondary);
                  }}
                  className="flex items-center justify-between p-2 rounded-xl border border-neutral-200 hover:bg-neutral-50 hover:border-neutral-300 transition text-left"
                >
                  <span className="font-medium text-neutral-600 text-[11px] truncate">{p.name}</span>
                  <div className="flex gap-1 shrink-0">
                    <span className="w-3.5 h-3.5 rounded-full inline-block border border-white shrink-0" style={{ backgroundColor: p.primary }} />
                    <span className="w-3.5 h-3.5 rounded-full inline-block border border-white shrink-0" style={{ backgroundColor: p.secondary }} />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-neutral-100 my-1"></div>

          {/* Text branding inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5Col">
              <label className="font-bold text-neutral-700">Primary Brand Title (Capitalized)</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="MEDISAFE DIAGNOSTIC"
                className="w-full text-xs p-2.5 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-400 uppercase font-black"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-neutral-700">Clinical Badge / Slogan</label>
              <input
                type="text"
                value={brandSubtitle}
                onChange={(e) => setBrandSubtitle(e.target.value)}
                placeholder="Accurate Reports, Trusted Care • Pathology Workspace"
                className="w-full text-xs p-2.5 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-400 font-medium"
                required
              />
            </div>
          </div>

          {/* Color pickers */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-neutral-700 flex items-center gap-1.5">
                <Paintbrush className="h-3.5 w-3.5 text-neutral-500" /> Accent Color 1 (Primary)
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-10 h-9 p-0 border border-neutral-200 rounded-lg cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-full text-xs p-2 rounded-xl border border-neutral-200 font-mono text-center"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-neutral-700 flex items-center gap-1.5">
                <Paintbrush className="h-3.5 w-3.5 text-neutral-500" /> Accent Color 2 (Secondary)
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="w-10 h-9 p-0 border border-neutral-200 rounded-lg cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="w-full text-xs p-2 rounded-xl border border-neutral-200 font-mono text-center"
                  required
                />
              </div>
            </div>
          </div>

          {/* Logo symbol styles */}
          <div className="space-y-2">
            <label className="font-bold text-neutral-700">Select Pathological Logo Symbol</label>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              {[
                { id: 'CrossLeaf', label: 'Cross & Leaf', icon: '🍃' },
                { id: 'Microscope', label: 'Microscope', icon: '🔬' },
                { id: 'Pulse', label: 'Pulse Wave', icon: '❤️' },
                { id: 'Shield', label: 'Shield Safe', icon: '🛡️' },
                { id: 'Beaker', label: 'Beaker Gel', icon: '🧪' },
                { id: 'CustomEmoji', label: 'Custom Emoji', icon: '✨' },
                { id: 'CustomImage', label: 'Uploaded Logo', icon: '📁' },
              ].map((sym) => (
                <button
                  type="button"
                  key={sym.id}
                  onClick={() => setLogoSymbol(sym.id)}
                  className={`flex flex-col items-center justify-center p-1.5 rounded-xl border transition text-center ${
                    logoSymbol === sym.id
                      ? 'bg-neutral-900 text-white border-neutral-900 font-bold'
                      : 'border-neutral-200 hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  <span className="text-base leading-tight">{sym.icon}</span>
                  <span className="text-[8px] mt-1 font-semibold block leading-tight truncate w-full">{sym.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Drag & drop custom logo image uploader */}
          <div className="space-y-2 bg-neutral-50 p-4 rounded-xl border border-neutral-200">
            <div className="flex items-center justify-between">
              <span className="font-bold text-neutral-750">Upload Custom Brand Logo Image</span>
              {logoImage && (
                <button
                  type="button"
                  onClick={() => {
                    setLogoImage('');
                    if (logoSymbol === 'CustomImage') {
                      setLogoSymbol('CrossLeaf');
                    }
                  }}
                  className="text-[10px] text-rose-500 hover:underline font-bold"
                >
                  Clear Uploaded Logo
                </button>
              )}
            </div>

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => document.getElementById('logo-file-uploader-picker')?.click()}
              className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition ${
                isDragging
                  ? 'border-orange-500 bg-orange-50/10'
                  : 'border-neutral-300 hover:border-neutral-450 bg-white'
              }`}
            >
              <input
                id="logo-file-uploader-picker"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              {logoImage ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="h-12 w-12 rounded-lg border p-1 bg-neutral-100 flex items-center justify-center overflow-hidden">
                    <img src={logoImage} alt="Brand Logo Preview" className="max-h-full max-w-full object-contain" />
                  </div>
                  <span className="text-[10px] font-bold text-[#00A651]">✓ Custom logo loaded successfully</span>
                  <p className="text-[9px] text-neutral-400">Drag/drop or click here to replace file</p>
                </div>
              ) : (
                <div className="space-y-1 text-center">
                  <span className="text-xl">📁</span>
                  <p className="text-xs font-bold text-neutral-700">Drag & drop your custom logo image, or <span className="text-orange-600 hover:underline">browse</span></p>
                  <p className="text-[9px] text-neutral-400">PNG, JPG, WEBP, or SVG vectors are supported</p>
                </div>
              )}
            </div>

            {logoImage && (
              <div className="flex items-center gap-1.5 pt-1 animate-in fade-in">
                <input
                  type="checkbox"
                  id="activate-logo-img-checkbox"
                  checked={logoSymbol === 'CustomImage'}
                  onChange={(e) => setLogoSymbol(e.target.checked ? 'CustomImage' : 'CrossLeaf')}
                  className="rounded border-neutral-300 text-orange-500 h-4 w-4 cursor-pointer"
                />
                <label htmlFor="activate-logo-img-checkbox" className="text-[10px] font-bold text-neutral-600 cursor-pointer select-none">
                  Activate this custom image logo on Medisafe clinical headers
                </label>
              </div>
            )}
          </div>

          {/* Custom emoji field if selected */}
          {logoSymbol === 'CustomEmoji' && (
            <div className="space-y-1.5 bg-neutral-50 p-3 rounded-xl border border-neutral-200 animate-in slide-in-from-top-2 duration-150">
              <label className="font-bold text-neutral-750 flex items-center justify-between">
                <span>Enter Brand Mascot Emoji</span>
                <span className="text-[10px] text-neutral-400">Copy & paste any emoji symbol</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={2}
                  value={customEmoji}
                  onChange={(e) => setCustomEmoji(e.target.value)}
                  className="w-14 text-center text-xl p-1.5 rounded-xl border border-neutral-200 bg-white"
                />
                <input
                  type="text"
                  value={`Displaying "${customEmoji}" next to brand header`}
                  disabled
                  className="w-full text-xs p-2 rounded-xl border border-neutral-100 bg-neutral-100 text-neutral-500 font-mono"
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-3 border-t border-neutral-100">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 rounded-xl border border-neutral-200 text-neutral-600 hover:bg-neutral-50 font-bold transition"
            >
              Cancel Edit
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="py-2.5 px-5 rounded-xl bg-neutral-900 border border-neutral-900 text-white hover:bg-neutral-800 font-extrabold transition flex items-center gap-1.5"
            >
              {isSubmitting ? 'Saving changes...' : 'Publish Branding Logo'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
