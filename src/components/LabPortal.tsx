import React, { useState } from 'react';
import { Microscope, HelpCircle, Activity, ShieldAlert, CheckSquare, Sparkles, Loader2, Barcode, QrCode } from 'lucide-react';
import { TestReport, Patient } from '../types';

interface LabPortalProps {
  dbState: {
    reports: TestReport[];
    patients: Patient[];
  };
  triggerRefresh: () => void;
}

export const LabPortal: React.FC<LabPortalProps> = ({ dbState, triggerRefresh }) => {
  const [activeReportId, setActiveReportId] = useState<string>('');
  
  // CENTRIFUGE LOAD SIMULATOR
  const [spinLoading, setSpinLoading] = useState(false);
  const [spinStep, setSpinStep] = useState('');

  // Result parameters state
  const [resultsMap, setResultsMap] = useState<{ [paramName: string]: string }>({});
  const [techName, setTechName] = useState('Sanjay Rawat (B.Sc MLT)');
  const [pathologistName, setPathologistName] = useState('Dr. Manoj Kapoor (M.D. Pathology)');

  const activeReport = dbState.reports.find((r) => r.id === activeReportId);

  React.useEffect(() => {
    if (activeReport) {
      // Pre-initialize values state map
      const initial: { [key: string]: string } = {};
      if (activeReport.results && activeReport.results.length > 0) {
        activeReport.results.forEach((r) => {
          initial[r.parameter] = r.value;
        });
      } else {
        // Look up parameters from default list to fill text boxes
        if (activeReport.testName.toLowerCase().includes('cbc') || activeReport.testName.toLowerCase().includes('blood count')) {
          initial['Hemoglobin'] = '14.5';
          initial['Red Blood Cell (RBC)'] = '4.8';
          initial['White Blood Cell (WBC)'] = '6500';
          initial['Platelet Count'] = '2.5';
          initial['Hematocrit (PCV)'] = '44';
        } else if (activeReport.testName.toLowerCase().includes('thyroid')) {
          initial['TSH (Thyroid Stimulating Hormone)'] = '2.3';
          initial['Free T3'] = '2.8';
          initial['Free T4'] = '1.2';
        } else if (activeReport.testName.toLowerCase().includes('lipid') || activeReport.testName.toLowerCase().includes('cholesterol')) {
          initial['Total Cholesterol'] = '185';
          initial['HDL (Good Cholesterol)'] = '45';
          initial['LDL (Bad Cholesterol)'] = '95';
          initial['Triglycerides'] = '120';
        } else if (activeReport.testName.toLowerCase().includes('sugar') || activeReport.testName.toLowerCase().includes('hba1c')) {
          initial['HbA1c (Glycosylated Hemoglobin)'] = '5.4';
          initial['Fasting Blood Sugar'] = '88';
          initial['Post-Prandial Blood Sugar'] = '115';
        } else {
          initial['Primary Parameter Lab Value'] = '1.0';
        }
      }
      setResultsMap(initial);
    }
  }, [activeReportId]);

  const updateStatus = async (id: string, nextStatus: 'Sample Collected' | 'Processing' | 'Completed', customResults?: any) => {
    if (nextStatus === 'Processing') {
      setSpinLoading(true);
      setSpinStep('Centrifuging and isolating plasma components...');
      await new Promise((r) => setTimeout(r, 1200));
      setSpinStep('Loading chromatography automated assay sequence...');
      await new Promise((r) => setTimeout(r, 1000));
      setSpinLoading(false);
    }

    try {
      const res = await fetch(`/api/state/reports/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: nextStatus,
          results: customResults || [],
          technicianName: techName,
          validatorName: pathologistName,
        }),
      });

      if (res.ok) {
        triggerRefresh();
        if (nextStatus === 'Completed') {
          setActiveReportId('');
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const submitResults = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReport) return;

    // Convert state map into standard pathology parameter schema
    const formatted = Object.keys(resultsMap).map((k) => {
      const valText = resultsMap[k];
      const valNum = parseFloat(valText);
      let status: 'Normal' | 'High' | 'Low' = 'Normal';

      // Advanced automated evaluation helper
      if (k.includes('TSH')) {
        status = valNum > 4.5 ? 'High' : valNum < 0.4 ? 'Low' : 'Normal';
      } else if (k.includes('Hemoglobin')) {
        status = valNum < 13.0 ? 'Low' : valNum > 17.0 ? 'High' : 'Normal';
      } else if (k.includes('Cholesterol') || k.includes('Total Cholesterol')) {
        status = valNum > 200 ? 'High' : 'Normal';
      } else if (k.includes('LDL')) {
        status = valNum > 100 ? 'High' : 'Normal';
      } else if (k.includes('HDL')) {
        status = valNum < 40 ? 'Low' : 'Normal';
      } else if (k.includes('HbA1c')) {
        status = valNum > 5.6 ? 'High' : 'Normal';
      }

      // Default mapping configuration parameters
      let unit = '';
      let refRange = '';
      if (k.includes('TSH')) { unit = 'µIU/mL'; refRange = '0.4 - 4.5'; }
      else if (k.includes('Free T3')) { unit = 'pg/mL'; refRange = '2.0 - 4.4'; }
      else if (k.includes('Free T4')) { unit = 'ng/dL'; refRange = '0.8 - 2.0'; }
      else if (k.includes('Hemoglobin')) { unit = 'g/dL'; refRange = '13.0 - 17.0'; }
      else if (k.includes('Cholesterol')) { unit = 'mg/dL'; refRange = '< 200'; }
      else if (k.includes('LDL')) { unit = 'mg/dL'; refRange = '< 100'; }
      else if (k.includes('HDL')) { unit = 'mg/dL'; refRange = '> 40'; }
      else if (k.includes('Triglycerides')) { unit = 'mg/dL'; refRange = '< 150'; }
      else if (k.includes('HbA1c')) { unit = '%'; refRange = '4.0 - 5.6'; }
      else if (k.includes('Sugar')) { unit = 'mg/dL'; refRange = '70 - 110'; }

      return {
        parameter: k,
        value: valText,
        unit,
        referenceRange: refRange,
        status,
      };
    });

    updateStatus(activeReport.id, 'Completed', formatted);
  };

  const handleValueChange = (param: string, val: string) => {
    setResultsMap((prev) => ({ ...prev, [param]: val }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="lab-portal-view">
      {/* LEFT: WORK ORDERS BY STATUS */}
      <div className="lg:col-span-5 card-polished p-6 space-y-6">
        <div>
          <h3 className="font-extrabold text-neutral-900 text-base flex items-center gap-2">
            <Microscope className="h-5 w-5 text-[#00A651]" /> Active Clinical Pathology Orders
          </h3>
          <p className="text-xs text-neutral-500 mt-1">Track physical sample states, scan barcodes, centrifuge samples and log values.</p>
        </div>

        {/* Barcode / Scan Simulation box */}
        <div className="bg-neutral-50 p-3.5 rounded-xl border border-neutral-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Barcode className="h-8 w-8 text-neutral-700 font-bold" />
            <div>
              <div className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider">Quick Order scanner</div>
              <div className="text-xs font-semibold text-[#FF6B00]">AUTO SCAN COMPATIBLE</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const pending = dbState.reports.find((r) => r.status === 'Pending' || r.status === 'Sample Collected' || r.status === 'Processing');
              if (pending) {
                setActiveReportId(pending.id);
              }
            }}
            className="bg-[#00A651] text-white hover:bg-green-700 text-[10px] font-semibold py-1.5 px-3 rounded-lg flex items-center gap-1.5"
          >
            <Microscope className="h-3 w-3" /> Simulate Auto-Scan Tube
          </button>
        </div>

        {/* Workload list */}
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
          {dbState.reports.map((report) => {
            const labelColor =
              report.status === 'Completed'
                ? 'bg-green-100 text-green-800 border-green-200'
                : report.status === 'Processing'
                ? 'bg-amber-100 text-amber-800 border-amber-200 animate-pulse'
                : report.status === 'Sample Collected'
                ? 'bg-orange-100 text-[#FF6B00] border-orange-200'
                : 'bg-neutral-100 text-neutral-700';

            return (
              <div
                key={report.id}
                onClick={() => setActiveReportId(report.id)}
                className={`p-3.5 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                  activeReportId === report.id
                    ? 'border-[#FF6B00] bg-orange-50/40 shadow-xs'
                    : 'border-neutral-100 hover:bg-neutral-50 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-neutral-400 font-bold">{report.id}</span>
                    <span className={`text-[10px] font-bold border rounded px-1.5 uppercase ${labelColor}`}>{report.status}</span>
                  </div>
                  <h4 className="font-extrabold text-xs text-neutral-800 mt-1">{report.testName}</h4>
                  <div className="text-[10px] text-neutral-500 mt-0.5">Patient: {report.patientName} • {report.testDate}</div>
                </div>
                <div className="text-right flex flex-col items-end gap-1.5">
                  <Barcode className="h-4 w-4 text-neutral-300" />
                  <span className="text-[10px] text-neutral-400 font-mono">tube-{report.id.toLowerCase()}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT: CENTRIFUGE ASSAY LAB BENCH */}
      <div className="lg:col-span-7 card-polished p-6">
        {spinLoading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-[#FF6B00]" />
            <div className="text-center">
              <h4 className="font-bold text-neutral-800 text-sm">Assay Process in Execution</h4>
              <p className="text-xs text-neutral-500 animate-pulse mt-1">{spinStep}</p>
            </div>
          </div>
        ) : activeReport ? (
          <div className="space-y-6">
            <div className="flex items-start justify-between border-b pb-4 gap-4">
              <div>
                <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-widest">Selected Laboratory Tube</span>
                <h3 className="font-extrabold text-neutral-800 text-base">{activeReport.testName}</h3>
                <p className="text-xs text-neutral-500 mt-0.5">Patient Account: {activeReport.patientName} ({activeReport.patientId})</p>
              </div>
              <Barcode className="h-8 w-16 text-neutral-800" />
            </div>

            {/* Stage actions controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200/60 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-neutral-800 text-xs">Stage 1: Phlebotomy Collection</h4>
                  <p className="text-[11px] text-neutral-500 mt-0.5">Verify order, unpack safety syringe vials, and register sample tubes.</p>
                </div>
                {activeReport.status === 'Pending' ? (
                  <button
                    type="button"
                    onClick={() => updateStatus(activeReport.id, 'Sample Collected')}
                    className="mt-3 w-full bg-[#FF6B00] hover:bg-orange-600 text-white font-bold text-xs py-2 px-3 rounded-lg transition"
                  >
                    ✔ Pull Vacutainer Sample
                  </button>
                ) : (
                  <div className="mt-3 text-xs text-green-700 font-extrabold flex items-center gap-1.5">
                    ✔ Phlebotomy Sample Registered
                  </div>
                )}
              </div>

              <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200/60 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-neutral-800 text-xs">Stage 2: Centrifuge Chromatography</h4>
                  <p className="text-[11px] text-neutral-500 mt-0.5">Spin plasma content and transfer to automated biochemistry assay scanners.</p>
                </div>
                {activeReport.status === 'Sample Collected' ? (
                  <button
                    type="button"
                    onClick={() => updateStatus(activeReport.id, 'Processing')}
                    className="mt-3 w-full bg-[#00A651] hover:bg-green-700 text-white font-bold text-xs py-2 px-3 rounded-lg transition"
                  >
                    ⚙ Spin Centrifuge & Run Assays
                  </button>
                ) : activeReport.status === 'Pending' ? (
                  <div className="mt-3 text-xs text-neutral-400 italic">Awaiting Phlebotomy Sample</div>
                ) : (
                  <div className="mt-3 text-xs text-green-700 font-extrabold flex items-center gap-1.5">
                    ✔ Bio-Chromatography Assays Completed
                  </div>
                )}
              </div>
            </div>

            {/* ENTER RESULTS FORM */}
            {(activeReport.status === 'Processing' || activeReport.status === 'Completed') && (
              <form onSubmit={submitResults} className="border-t pt-5 space-y-4">
                <h4 className="font-bold text-neutral-800 text-xs tracking-wider uppercase flex items-center gap-1.5">
                  <Activity className="h-4 w-4 text-[#FF6B00]" /> Enter Assayed Parameters
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-neutral-50 p-4 rounded-xl border">
                  {Object.keys(resultsMap).map((paramName) => (
                    <div key={paramName} className="flex flex-col gap-1 text-xs">
                      <label className="font-bold text-neutral-700">{paramName}:</label>
                      <input
                        type="text"
                        value={resultsMap[paramName]}
                        onChange={(e) => handleValueChange(paramName, e.target.value)}
                        required
                        className="bg-white border rounded-lg p-2 font-mono text-xs focus:ring-1 focus:ring-orange-500 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1 text-xs">
                    <label className="font-bold text-neutral-700">Lab Technician Name:</label>
                    <input
                      type="text"
                      value={techName}
                      onChange={(e) => setTechName(e.target.value)}
                      required
                      className="border rounded-lg p-2 font-mono focus:ring-1 focus:ring-orange-500"
                    />
                  </div>
                  <div className="flex flex-col gap-1 text-xs">
                    <label className="font-bold text-neutral-700">Chief Pathologist Signatory:</label>
                    <input
                      type="text"
                      value={pathologistName}
                      onChange={(e) => setPathologistName(e.target.value)}
                      required
                      className="border rounded-lg p-2 font-mono focus:ring-1 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#FF6B00] hover:bg-orange-600 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition"
                >
                  <Microscope className="h-4 w-4" /> Validate Results & Dispatch Verified PDF Report
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
            <Microscope className="h-10 w-10 text-neutral-300 animate-pulse" />
            <div>
              <h4 className="font-bold text-neutral-800 text-base">Select Pathology Tube</h4>
              <p className="text-xs text-neutral-500 max-w-xs mt-1">Select an active laboratory work order on the left panel to execute centrifuging, chromatography scans, or enter biochemical results values.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
