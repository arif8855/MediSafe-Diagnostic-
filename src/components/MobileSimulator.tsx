import React, { useState } from 'react';
import { Smartphone, BookOpen, User, BookOpenCheck, CheckCircle2, ShoppingBag, Send, ListCheck, Activity, MapPin } from 'lucide-react';
import { Patient, TestReport, Appointment } from '../types';
import { MEDISAFE_AVAILABLE_TESTS } from '../data/labTests';

interface MobileSimulatorProps {
  dbState: {
    patients: Patient[];
    reports: TestReport[];
    appointments: Appointment[];
  };
  triggerRefresh: () => void;
  selectedPatientId: string;
}

export const MobileSimulator: React.FC<MobileSimulatorProps> = ({ dbState, triggerRefresh, selectedPatientId }) => {
  const [appRole, setAppRole] = useState<'patient' | 'doctor' | 'lab'>('patient');

  // Patient Sub-view
  const [patientSubView, setPatientSubView] = useState<'dash' | 'book' | 'reports'>('dash');
  const [selectedMobileTests, setSelectedMobileTests] = useState<any[]>([]);

  // Mobile success feedback
  const [mobileFeedback, setMobileFeedback] = useState('');

  const activePat = dbState.patients.find((p) => p.id === selectedPatientId) || dbState.patients[0];
  const patReports = dbState.reports.filter((r) => r.patientId === activePat?.id);
  const patAppts = dbState.appointments.filter((r) => r.patientId === activePat?.id);

  const toggleMobileTest = (test: any) => {
    if (selectedMobileTests.some((t) => t.id === test.id)) {
      setSelectedMobileTests(selectedMobileTests.filter((t) => t.id !== test.id));
    } else {
      setSelectedMobileTests([...selectedMobileTests, test]);
    }
  };

  const handleMobileBook = async () => {
    if (selectedMobileTests.length === 0 || !activePat) return;

    try {
      const res = await fetch('/api/state/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: activePat.name,
          email: activePat.email,
          phone: activePat.phone,
          age: activePat.age,
          gender: activePat.gender,
          address: activePat.address,
          selectedTests: selectedMobileTests,
          paymentMethod: 'UPI',
        }),
      });

      if (res.ok) {
        setMobileFeedback('✅ Tests Booked securely via UPI!');
        setSelectedMobileTests([]);
        triggerRefresh();
        setTimeout(() => setMobileFeedback(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCollectSample = async (id: string) => {
    try {
      const res = await fetch(`/api/state/reports/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'Sample Collected',
          technicianName: 'Mobile Phlebotomist App',
        }),
      });

      if (res.ok) {
        setMobileFeedback('✅ Phlebotomy vacutainer collection registered!');
        triggerRefresh();
        setTimeout(() => setMobileFeedback(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" id="mobile-simulator-view">
      {/* SIMULATOR DETAIL EXPLANATION */}
      <div className="lg:col-span-5 space-y-5">
        <div>
          <span className="text-xs font-bold text-orange-600 uppercase tracking-widest bg-orange-100 px-2.5 py-1 rounded inline-block mb-2">Flutter & iOS/Android</span>
          <h2 className="text-2xl font-black text-neutral-900 leading-tight">Medisafe Cross-Platform Mobile Application</h2>
          <p className="text-sm text-neutral-600 leading-relaxed mt-2">
            Medisafe Diagnostic ecosystem features a single unified Flutter compilation code-base suited for Patients, Doctors, and Home-Collection Lab technicians. Toggle roles below to interact with actual mobile state triggers on our virtual phone device mock.
          </p>
        </div>

        {/* Role Toggle Button */}
        <div className="flex flex-col gap-2 bg-neutral-100 p-4 rounded-2xl border border-neutral-200 text-xs">
          <div className="font-bold text-neutral-500 uppercase tracking-wider mb-1">Pick App Instance Mock:</div>
          <button
            onClick={() => setAppRole('patient')}
            className={`py-2 px-3.5 rounded-xl font-bold flex items-center gap-2 transition ${
              appRole === 'patient' ? 'bg-[#FF6B00] text-white shadow-xs' : 'bg-white text-neutral-700 hover:bg-neutral-50'
            }`}
          >
            <User className="h-4 w-4" /> Patient Mobile Client
          </button>
          <button
            onClick={() => setAppRole('doctor')}
            className={`py-2 px-3.5 rounded-xl font-bold flex items-center gap-2 transition ${
              appRole === 'doctor' ? 'bg-[#00A651] text-white shadow-xs' : 'bg-white text-neutral-700 hover:bg-neutral-50'
            }`}
          >
            <Activity className="h-4 w-4" /> Doctor Consultation Portal
          </button>
          <button
            onClick={() => setAppRole('lab')}
            className={`py-2 px-3.5 rounded-xl font-bold flex items-center gap-2 transition ${
              appRole === 'lab' ? 'bg-neutral-800 text-white shadow-xs' : 'bg-white text-neutral-700 hover:bg-neutral-50'
            }`}
          >
            <MapPin className="h-4 w-4" /> Home-Phlebotomist Field App
          </button>
        </div>
      </div>

      {/* SMARTPHONE DEVICE CONTAINER */}
      <div className="lg:col-span-7 flex justify-center py-6">
        <div className="relative mx-auto border-[12px] border-neutral-800 bg-neutral-950 rounded-[44px] h-[640px] w-[320px] shadow-2xl overflow-hidden flex flex-col">
          {/* Notch display */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 h-[22px] w-[130px] bg-neutral-800 rounded-b-2xl z-20 flex items-center justify-center">
            <span className="block h-2.5 w-2.5 rounded-full bg-neutral-900 mr-2"></span>
            <span className="block h-1.5 w-8 rounded-full bg-neutral-900"></span>
          </div>

          {/* APP HEADINGS FOR PREVIEW */}
          <div className="bg-neutral-900 text-white p-3.5 pt-8 text-center border-b border-neutral-800 select-none z-10">
            <div className="font-extrabold text-[12px] uppercase tracking-wider text-[#FF6B00] flex items-center justify-center gap-1">
              <span className="text-[#00A651]">✚</span> MEDISAFE DIAGNOSTIC MOBILE
            </div>
          </div>

          {/* MOBILE SCREENS ROUTING BODY */}
          <div className="flex-1 bg-neutral-50 overflow-y-auto p-4 flex flex-col">
            {mobileFeedback && (
              <div className="bg-[#00A651] text-white text-[11px] font-bold p-2 mb-3 rounded-lg text-center animate-pulse shadow-sm">
                {mobileFeedback}
              </div>
            )}

            {/* PATIENT ROLE APP */}
            {appRole === 'patient' && (
              <div className="flex-1 flex flex-col text-xs font-sans">
                {/* Patient Mobile Sub-routing Headers */}
                <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-xl border border-neutral-200 text-[10px] font-bold mb-4">
                  <button
                    onClick={() => setPatientSubView('dash')}
                    className={`py-1.5 rounded-lg ${patientSubView === 'dash' ? 'bg-orange-100 text-[#FF6B00]' : 'text-neutral-500'}`}
                  >
                    Dash
                  </button>
                  <button
                    onClick={() => setPatientSubView('book')}
                    className={`py-1.5 rounded-lg ${patientSubView === 'book' ? 'bg-orange-100 text-[#FF6B00]' : 'text-neutral-500'}`}
                  >
                    Book Labs
                  </button>
                  <button
                    onClick={() => setPatientSubView('reports')}
                    className={`py-1.5 rounded-lg ${patientSubView === 'reports' ? 'bg-orange-100 text-[#FF6B00]' : 'text-neutral-500'}`}
                  >
                    Reports
                  </button>
                </div>

                {/* Patient Subview Content */}
                {patientSubView === 'dash' && (
                  <div className="space-y-4 flex-1">
                    <div className="bg-gradient-to-tr from-orange-500 to-orange-600 text-white p-4 rounded-2xl shadow-xs">
                      <div className="text-[10px] font-semibold text-orange-200">Enrolled Patient Client</div>
                      <div className="font-bold text-sm mt-0.5">{activePat?.name || 'Loading Name...'}</div>
                      <div className="text-[10px] text-orange-100">{activePat?.phone || '+91 998877'}</div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-bold text-neutral-800 text-[11px] uppercase tracking-wider">Active Booked Visits</h4>
                      {patAppts.length === 0 ? (
                        <div className="bg-white p-3.5 border rounded-xl text-neutral-400 text-center">No outstanding appointments scheduled.</div>
                      ) : (
                        patAppts.slice(0, 1).map((appt) => (
                          <div key={appt.id} className="bg-white p-3 border rounded-xl flex justify-between items-center">
                            <div>
                              <div className="font-bold text-neutral-800">{appt.doctorName.split(' ')[1]}</div>
                              <div className="text-[10px] text-[#FF6B00]">{appt.date} • {appt.time}</div>
                            </div>
                            <span className="text-[10px] bg-orange-100 text-orange-850 px-2 py-0.5 rounded-full font-bold uppercase">{appt.status}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {patientSubView === 'book' && (
                  <div className="space-y-4 flex-1 flex flex-col">
                    <div className="text-[11px] font-bold text-neutral-700">Quick-Bundle pathology packages:</div>
                    <div className="space-y-1.5 flex-1 overflow-y-auto max-h-[300px]">
                      {MEDISAFE_AVAILABLE_TESTS.slice(0, 4).map((test) => {
                        const inCart = selectedMobileTests.some((t) => t.id === test.id);
                        return (
                          <div
                            key={test.id}
                            onClick={() => toggleMobileTest(test)}
                            className={`p-2.5 rounded-xl border cursor-pointer flex justify-between items-center transition ${
                              inCart ? 'border-[#FF6B00] bg-orange-50/40' : 'bg-white border-neutral-200'
                            }`}
                          >
                            <span className="font-semibold text-[11px] text-neutral-800">{test.name}</span>
                            <span className="font-black text-neutral-900">₹{test.price}</span>
                          </div>
                        );
                      })}
                    </div>
                    <button
                      onClick={handleMobileBook}
                      disabled={selectedMobileTests.length === 0}
                      className="w-full bg-[#FF6B00] text-white py-2 px-3 rounded-xl font-bold text-center flex items-center justify-center gap-1.5 disabled:opacity-50 mt-2"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" /> Buy Bundle (₹{selectedMobileTests.reduce((sum, t) => sum + t.price, 0)})
                    </button>
                  </div>
                )}

                {patientSubView === 'reports' && (
                  <div className="space-y-3 flex-1 overflow-y-auto">
                    {patReports.length === 0 ? (
                      <div className="text-center py-10 text-neutral-400 font-medium">No pathology completed yet.</div>
                    ) : (
                      patReports.map((report) => (
                        <div key={report.id} className="p-3 bg-white border border-neutral-200 rounded-xl">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-[11px] text-neutral-800 truncate max-w-[170px]">{report.testName}</span>
                            <span className={`text-[9px] font-bold uppercase rounded px-1.5 select-none ${
                              report.status === 'Completed' ? 'bg-green-100 text-[#00A651]' : 'bg-amber-100 text-amber-800 animate-pulse'
                            }`}>{report.status}</span>
                          </div>
                          <p className="text-[10px] text-neutral-400 mt-1">Tube No: {report.id} • Registered {report.testDate}</p>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {/* DOCTOR CONSULTATION APP */}
            {appRole === 'doctor' && (
              <div className="flex-1 flex flex-col text-xs">
                <div className="bg-emerald-600 text-white p-3.5 rounded-2xl mb-4">
                  <div className="text-[10px] text-emerald-200">Physician consultation Terminal</div>
                  <div className="font-extrabold font-sans text-sm mt-0.5">Dr. Anita Deshmukh</div>
                  <div className="text-[10px] text-emerald-100">Specialty: General Medicine</div>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                  <h4 className="font-bold text-neutral-800 text-[11px] uppercase tracking-wider">Scheduled Slots ({dbState.appointments.length})</h4>
                  {dbState.appointments.map((appt) => (
                    <div key={appt.id} className="p-3 bg-white border border-neutral-200 rounded-xl relative">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-extrabold text-[11px] text-neutral-800">{appt.patientName}</span>
                          <span className="block text-[10px] text-neutral-500 font-semibold">{appt.time}</span>
                        </div>
                        <span className={`text-[9px] font-bold uppercase px-1.5 rounded ${appt.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-[#FF6B00]'}`}>{appt.status}</span>
                      </div>
                      <p className="text-[10px] text-neutral-400 italic mt-2">"{appt.notes}"</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* FIELD PHLEBOTOMIST APP */}
            {appRole === 'lab' && (
              <div className="flex-1 flex flex-col text-xs">
                <div className="bg-neutral-800 text-white p-3.5 rounded-2xl mb-4">
                  <div className="text-[10px] text-neutral-400">Home-Sample Phlebotomist App</div>
                  <div className="font-extrabold text-sm mt-0.5">Field Agent: Ajay Sengupta</div>
                  <div className="text-[10px] text-neutral-400 font-mono">ID: PHLEB-753B</div>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                  <h4 className="font-bold text-neutral-800 text-[11px] uppercase tracking-wider">Assigned Collections</h4>
                  {dbState.reports.filter((r) => r.status === 'Pending').length === 0 ? (
                    <div className="text-center py-10 bg-white border rounded-xl text-neutral-400 font-medium">All assigned tube collections secured!</div>
                  ) : (
                    dbState.reports.filter((r) => r.status === 'Pending').map((r) => (
                      <div key={r.id} className="p-3 bg-white border border-neutral-200 rounded-xl space-y-2.5">
                        <div className="flex justify-between items-center border-b pb-1.5 mr-1">
                          <div>
                            <span className="font-bold text-neutral-800">{r.patientName}</span>
                            <span className="block text-[9px] font-mono text-[#FF6B00] font-bold">{r.id}</span>
                          </div>
                          <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 select-none">Pending Visit</span>
                        </div>
                        <p className="text-[10px] text-neutral-500 font-medium flex items-center gap-1">📍 Andheri West, Mumbai, MH</p>
                        <p className="text-[10px] text-neutral-500 font-bold">Package: {r.testName}</p>
                        <button
                          type="button"
                          onClick={() => handleCollectSample(r.id)}
                          className="w-full bg-[#00A651] hover:bg-green-700 text-white py-1.5 px-3 rounded-xl font-bold uppercase tracking-wider text-[10px]"
                        >
                          ✔ Confirm Vacuum Collection
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Home navigator bar indicator wrapper bar */}
          <div className="bg-neutral-900 border-t border-neutral-800 p-2.5 flex items-center justify-center select-none">
            <span className="block h-1 w-20 bg-neutral-700 rounded-full"></span>
          </div>
        </div>
      </div>
    </div>
  );
};
