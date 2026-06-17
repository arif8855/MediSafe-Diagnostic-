import React, { useState, useEffect } from 'react';
import { DollarSign, ShieldAlert, BarChart3, Users, Settings, Package, PlusCircle, LayoutGrid, CheckCircle, MapPin, Edit, Trash2, Plus, Save, Activity, Trash } from 'lucide-react';
import { Bill, Patient, InventoryItem, TestReport, BranchLocation, SystemState } from '../types';

interface AdminPortalProps {
  dbState: SystemState;
  triggerRefresh: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ dbState, triggerRefresh }) => {
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>(dbState.inventory);
  
  // Dynamic statistics
  const totalRevenue = dbState.bills.reduce((sum, b) => sum + b.total, 0);
  const pendingCollectionsCount = dbState.reports.filter((r) => r.status === 'Pending').length;
  const processedLabsCount = dbState.reports.filter((r) => r.status === 'Completed').length;

  const branchesList = dbState.branches || [];
  const [selectedBranchId, setSelectedBranchId] = useState<string>('');

  // Initial picker
  useEffect(() => {
    if (branchesList.length > 0 && !selectedBranchId) {
      setSelectedBranchId(branchesList[0].id);
    }
  }, [branchesList, selectedBranchId]);

  // Editing branch metadata state:
  const [isEditingBranch, setIsEditingBranch] = useState(false);
  const [isAddingBranch, setIsAddingBranch] = useState(false);

  const [branchName, setBranchName] = useState('');
  const [branchAddress, setBranchAddress] = useState('');
  const [branchPhone, setBranchPhone] = useState('');
  const [branchTimings, setBranchTimings] = useState('');
  const [branchManager, setBranchManager] = useState('');
  const [branchDoctors, setBranchDoctors] = useState('1');
  const [branchCentrifuges, setBranchCentrifuges] = useState('1');
  const [branchLatitude, setBranchLatitude] = useState('19.0');
  const [branchLongitude, setBranchLongitude] = useState('72.0');
  const [branchIsHQ, setBranchIsHQ] = useState(false);

  const activeBranchObj = branchesList.find(b => b.id === selectedBranchId) || branchesList[0];

  useEffect(() => {
    if (activeBranchObj) {
      setBranchName(activeBranchObj.name);
      setBranchAddress(activeBranchObj.address);
      setBranchPhone(activeBranchObj.phone);
      setBranchTimings(activeBranchObj.timings);
      setBranchManager(activeBranchObj.manager);
      setBranchDoctors(String(activeBranchObj.doctorsCount));
      setBranchCentrifuges(String(activeBranchObj.centrifugesCount));
      setBranchLatitude(String(activeBranchObj.latitude));
      setBranchLongitude(String(activeBranchObj.longitude));
      setBranchIsHQ(!!activeBranchObj.isHQ);
    }
  }, [activeBranchObj, isEditingBranch]);

  const restockItem = (id: string) => {
    const updated = dbState.inventory.map((item) => {
      if (item.id === id) {
        return { ...item, currentStock: item.currentStock + 50 };
      }
      return item;
    });
    dbState.inventory = updated; // Update in-memory db ref
    setInventoryList(updated);
    triggerRefresh();
  };

  const handleUpdateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBranchId) return;
    try {
      const res = await fetch(`/api/state/branches/${selectedBranchId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: branchName,
          address: branchAddress,
          phone: branchPhone,
          timings: branchTimings,
          manager: branchManager,
          doctorsCount: Number(branchDoctors),
          centrifugesCount: Number(branchCentrifuges),
          latitude: Number(branchLatitude),
          longitude: Number(branchLongitude),
          isHQ: branchIsHQ,
        }),
      });
      if (res.ok) {
        setIsEditingBranch(false);
        triggerRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/state/branches`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: branchName,
          address: branchAddress,
          phone: branchPhone,
          timings: branchTimings,
          manager: branchManager,
          doctorsCount: Number(branchDoctors),
          centrifugesCount: Number(branchCentrifuges),
          latitude: Number(branchLatitude),
          longitude: Number(branchLongitude),
          isHQ: branchIsHQ,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setIsAddingBranch(false);
        if (data.branch) {
          setSelectedBranchId(data.branch.id);
        }
        triggerRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBranch = async () => {
    if (!selectedBranchId) return;
    if (!window.confirm('Are you sure you want to delete this clinical branch location?')) return;
    try {
      const res = await fetch(`/api/state/branches/${selectedBranchId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setIsEditingBranch(false);
        setSelectedBranchId(branchesList[0]?.id || '');
        triggerRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8" id="admin-view">
      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl p-6 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold tracking-widest uppercase text-orange-200">Total Revenue Ledger</div>
            <div className="text-2xl font-black mt-1">₹{totalRevenue}</div>
            <div className="text-xs text-orange-100 mt-2">CGST/SGST Included</div>
          </div>
          <div className="bg-white/10 p-3 rounded-2xl">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>

        <div className="card-polished p-6 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-neutral-450 tracking-wider uppercase">Active Enrolled Patients</div>
            <div className="text-2xl font-extrabold text-neutral-900 mt-1">{dbState.patients.length} Registered</div>
            <div className="text-xs text-neutral-500 mt-1.5">+12% Since Last Week</div>
          </div>
          <div className="bg-orange-50 text-[#FF6B00] p-3 rounded-2xl">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="card-polished p-6 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-neutral-405 tracking-wider uppercase">Assays Completed</div>
            <div className="text-2xl font-extrabold text-neutral-900 mt-1">{processedLabsCount} Reports</div>
            <div className="text-xs text-neutral-500 mt-1.5">Average Tat: 4.2 Hours</div>
          </div>
          <div className="bg-emerald-50 text-[#00A651] p-3 rounded-2xl">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>

        <div className="card-polished p-6 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-neutral-406 tracking-wider uppercase">Pending Collections</div>
            <div className="text-2xl font-extrabold text-[#FF6B00] mt-1">{pendingCollectionsCount} Tubes</div>
            <div className="text-xs text-neutral-500 mt-1.5">Scheduled Home Phlebotomy</div>
          </div>
          <div className="bg-rose-50 text-rose-600 p-3 rounded-2xl">
            <ShieldAlert className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* CORE ADMIN CONTENT GROUP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* REAGENTS & TUBES INVENTORY TRACKER */}
        <div className="lg:col-span-8 card-polished p-6">
          <div className="flex items-center justify-between mb-4 border-b pb-4">
            <div className="flex items-center gap-2.5">
              <Package className="h-5 w-5 text-[#FF6B00]" />
              <div>
                <h3 className="font-extrabold text-neutral-900 text-sm">Pathology Reagents & Consumables Logs</h3>
                <p className="text-xs text-neutral-500">Live storage monitoring for pathology assays, pipettes, and red/purple vacuum tubes</p>
              </div>
            </div>
            <div className="text-xs font-semibold bg-neutral-100 text-neutral-600 py-1 px-3 rounded-lg">
              Total items: {dbState.inventory.length}
            </div>
          </div>

          <div className="space-y-3">
            {dbState.inventory.map((item) => {
              const critical = item.currentStock <= item.minAlertStock;
              return (
                <div key={item.id} className="p-3.5 bg-neutral-50 rounded-xl border flex items-center justify-between text-xs transition gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[9px] uppercase tracking-wider font-extrabold bg-[#FF6B00]/10 text-[#FF6B00] px-1.5 py-0.5 rounded">
                        {item.id}
                      </span>
                      <h4 className="font-bold text-neutral-800">{item.name}</h4>
                    </div>
                    <div className="text-[10px] text-neutral-500 mt-0.5">Category: {item.category} • Minimum Threshold: {item.minAlertStock} {item.unit}</div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <span className={`text-sm font-black ${critical ? 'text-rose-600' : 'text-neutral-800'}`}>
                        {item.currentStock} {item.unit}
                      </span>
                      {critical && (
                        <div className="text-[10px] font-bold text-rose-600 flex items-center gap-1 mt-0.5 uppercase tracking-wider">
                          ⚠️ Stock Alert
                        </div>
                      )}
                    </div>
                    {critical && (
                      <button
                        type="button"
                        onClick={() => restockItem(item.id)}
                        className="bg-[#00A651] hover:bg-green-700 text-white font-bold py-1.5 px-3 rounded-lg text-[10px]"
                      >
                        Procure +50
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* BRANCH AND SETTINGS PANEL */}
        <div className="lg:col-span-4 card-polished p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-bold text-neutral-800 text-sm tracking-wider uppercase flex items-center gap-1.5">
                <Settings className="h-4 w-4 text-[#FF6B00]" /> Pathology Branches Setup
              </h4>
              <p className="text-[11px] text-neutral-500 mt-0.5">Control laboratory branch queues, diagnostic staff rosters, and clinical equipment certifications.</p>
            </div>
            
            {!isAddingBranch && !isEditingBranch && (
              <button
                type="button"
                onClick={() => {
                  setIsAddingBranch(true);
                  setIsEditingBranch(false);
                  setBranchName('');
                  setBranchAddress('');
                  setBranchPhone('');
                  setBranchTimings('');
                  setBranchManager('');
                  setBranchDoctors('1');
                  setBranchCentrifuges('1');
                  setBranchLatitude('19.0');
                  setBranchLongitude('72.0');
                  setBranchIsHQ(false);
                }}
                className="bg-[#00A651] hover:bg-green-700 text-white rounded-lg p-1.5 font-bold text-[10px] uppercase flex items-center gap-1 shrink-0"
                title="Register a new Clinical Branch"
              >
                <Plus className="h-3 w-3" /> New Branch
              </button>
            )}
          </div>

          {isAddingBranch || isEditingBranch ? (
            <form onSubmit={isAddingBranch ? handleCreateBranch : handleUpdateBranch} className="space-y-3.5 text-xs">
              <h5 className="font-bold text-[#FF6B00] uppercase text-[10px] tracking-wider pb-1 border-b">
                {isAddingBranch ? 'New Branch Registration' : 'Edit Branch Specifications'}
              </h5>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-neutral-600 uppercase">Branch Name:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pune Diagnostics Center"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  className="w-full bg-white border border-neutral-250 rounded-lg p-2 focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-neutral-600 uppercase">Physical Address:</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Street address, city, state, pincode"
                  value={branchAddress}
                  onChange={(e) => setBranchAddress(e.target.value)}
                  className="w-full bg-white border border-neutral-250 rounded-lg p-2 focus:ring-1 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-neutral-600 uppercase">Contact Phone:</label>
                  <input
                    type="text"
                    placeholder="+91 "
                    value={branchPhone}
                    onChange={(e) => setBranchPhone(e.target.value)}
                    className="w-full bg-white border border-neutral-250 rounded-lg p-2"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-neutral-600 uppercase">Operating Hours:</label>
                  <input
                    type="text"
                    placeholder="e.g. 09:00 AM - 08:30 PM"
                    value={branchTimings}
                    onChange={(e) => setBranchTimings(e.target.value)}
                    className="w-full bg-white border border-neutral-250 rounded-lg p-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-neutral-600 uppercase">Doctors Count:</label>
                  <input
                    type="number"
                    min={0}
                    value={branchDoctors}
                    onChange={(e) => setBranchDoctors(e.target.value)}
                    className="w-full bg-white border border-neutral-250 rounded-lg p-2"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-neutral-600 uppercase">Centrifuges Count:</label>
                  <input
                    type="number"
                    min={0}
                    value={branchCentrifuges}
                    onChange={(e) => setBranchCentrifuges(e.target.value)}
                    className="w-full bg-white border border-neutral-250 rounded-lg p-2"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-neutral-600 uppercase">Supervisor / Manager In-Charge:</label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Amit Patel"
                  value={branchManager}
                  onChange={(e) => setBranchManager(e.target.value)}
                  className="w-full bg-white border border-neutral-250 rounded-lg p-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-neutral-600 uppercase">Latitude (Maps):</label>
                  <input
                    type="text"
                    placeholder="18.9696"
                    value={branchLatitude}
                    onChange={(e) => setBranchLatitude(e.target.value)}
                    className="w-full bg-white border border-neutral-250 rounded-lg p-2 font-mono text-[11px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-neutral-600 uppercase">Longitude (Maps):</label>
                  <input
                    type="text"
                    placeholder="72.8194"
                    value={branchLongitude}
                    onChange={(e) => setBranchLongitude(e.target.value)}
                    className="w-full bg-white border border-neutral-250 rounded-lg p-2 font-mono text-[11px]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 mt-2">
                <input
                  type="checkbox"
                  id="is-hq-check animate-pulse"
                  checked={branchIsHQ}
                  onChange={(e) => setBranchIsHQ(e.target.checked)}
                  className="rounded border-neutral-300 text-orange-500 focus:ring-orange-500 h-4 w-4 cursor-pointer"
                />
                <label htmlFor="is-hq-check" className="text-[10px] font-bold text-neutral-700 cursor-pointer select-none">
                  Designate as Headquarters Base
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-[#00A651] hover:bg-green-700 text-white font-bold py-2 rounded-xl transition flex items-center justify-center gap-1 text-[11px]"
                >
                  <Save className="h-3.5 w-3.5" /> {isAddingBranch ? 'Register' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingBranch(false);
                    setIsEditingBranch(false);
                  }}
                  className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold py-2 px-3 rounded-xl transition text-[11px]"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 text-xs text-neutral-700">
              <div>
                <label className="block mb-1.5 font-bold text-neutral-600 uppercase text-[10px]">Active Branch Context:</label>
                <select
                  value={selectedBranchId}
                  onChange={(e) => setSelectedBranchId(e.target.value)}
                  className="w-full bg-white border border-neutral-200 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-orange-500 cursor-pointer"
                >
                  {branchesList.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name} {branch.isHQ ? '(HQ)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {activeBranchObj && (
                <div className="p-4 bg-neutral-50 rounded-2xl border space-y-3.5">
                  <div className="flex justify-between items-center pb-2 border-b border-neutral-200">
                    <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Branch Profile details</span>
                    <span className="text-[9px] font-extrabold bg-[#00A651]/10 text-[#00A651] px-2 py-0.5 rounded tracking-wider uppercase">
                      {activeBranchObj.id}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-neutral-500 font-medium">Certification:</span>
                      <span className="font-extrabold text-[#00A651]">NABL Accredited</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500 font-medium">Headquarters Status:</span>
                      <span className="font-extrabold text-neutral-800">{activeBranchObj.isHQ ? 'Yes, HQ Base' : 'No (Clinical Link)'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500 font-medium">Centrifuges Online:</span>
                      <span className="font-bold text-neutral-805">{activeBranchObj.centrifugesCount} Units</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500 font-medium">Doctors Roster:</span>
                      <span className="font-bold text-neutral-805">{activeBranchObj.doctorsCount} Specialists</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500 font-medium font-bold block mb-0.5">Timings Slot:</span>
                      <span className="font-mono text-neutral-700">{activeBranchObj.timings}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500 font-medium block">Supervisor:</span>
                      <span className="font-bold text-neutral-800">{activeBranchObj.manager}</span>
                    </div>
                    <div className="border-t pt-2 mt-2 space-y-1">
                      <span className="text-neutral-500 font-bold text-[10px] block">Address coordinate:</span>
                      <p className="text-[10px] text-neutral-600 font-medium italic">{activeBranchObj.address}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2.5 border-t border-neutral-200">
                    <button
                      type="button"
                      onClick={() => setIsEditingBranch(true)}
                      className="flex-1 bg-neutral-900 hover:bg-neutral-800 text-white font-bold py-2 rounded-xl transition flex items-center justify-center gap-1"
                    >
                      <Edit className="h-3 w-3" /> Edit Settings
                    </button>
                    {branchesList.length > 1 && (
                      <button
                        type="button"
                        onClick={handleDeleteBranch}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-600 p-2 rounded-xl transition border border-rose-200"
                        title="Delete selected branch"
                      >
                        <Trash className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
