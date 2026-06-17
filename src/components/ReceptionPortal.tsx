import React, { useState } from 'react';
import { UserPlus, Receipt, CreditCard, CheckSquare, PlusCircle, Printer, ShoppingCart, ListCollapse } from 'lucide-react';
import { Patient, Bill } from '../types';
import { MEDISAFE_AVAILABLE_TESTS, LabTestDetail } from '../data/labTests';

interface ReceptionPortalProps {
  dbState: {
    patients: Patient[];
    bills: Bill[];
  };
  triggerRefresh: () => void;
}

export const ReceptionPortal: React.FC<ReceptionPortalProps> = ({ dbState, triggerRefresh }) => {
  // New Patient Form
  const [patName, setPatName] = useState('');
  const [patPhone, setPatPhone] = useState('');
  const [patEmail, setPatEmail] = useState('');
  const [patAge, setPatAge] = useState('32');
  const [patGender, setPatGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [patAddress, setPatAddress] = useState('');

  // Selected tests for walk-in patient booking
  const [selectedTests, setSelectedTests] = useState<LabTestDetail[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'UPI' | 'Card'>('Cash');
  const [isRegistering, setIsRegistering] = useState(false);

  // Active receipt printout dialog state
  const [activeReceipt, setActiveReceipt] = useState<any>(null);

  const toggleTestSelection = (test: LabTestDetail) => {
    if (selectedTests.some((t) => t.id === test.id)) {
      setSelectedTests(selectedTests.filter((t) => t.id !== test.id));
    } else {
      setSelectedTests([...selectedTests, test]);
    }
  };

  const handleRegisterWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patName || !patPhone) return;
    setIsRegistering(true);

    try {
      const res = await fetch('/api/state/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: patName,
          email: patEmail,
          phone: patPhone,
          age: patAge,
          gender: patGender,
          address: patAddress,
          selectedTests,
          paymentMethod,
        }),
      });

      if (res.ok) {
        const body = await res.json();
        // Clear out parameters
        setPatName('');
        setPatPhone('');
        setPatEmail('');
        setPatAddress('');
        setSelectedTests([]);

        // Show completed walk-in invoice
        if (body.state && body.state.bills && body.state.bills.length > 0) {
          setActiveReceipt(body.state.bills[body.state.bills.length - 1]);
        }
        triggerRefresh();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="reception-view">
      {/* LEFT: WALK-IN PATIENT ENTRY & TEST BUNDLER */}
      <div className="lg:col-span-8 card-polished p-6">
        <h3 className="font-extrabold text-neutral-900 text-base mb-1.5 flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-[#FF6B00]" /> Walk-In Patient Entry & Instant Billing
        </h3>
        <p className="text-xs text-neutral-500 mb-6">Register a diagnostic patient profile, choose pathology test panels, calculate taxes, and issue unified payment receipts instantly.</p>

        <form onSubmit={handleRegisterWalkIn} className="space-y-6">
          {/* Demographic Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-neutral-700">Full Name (Mandatory):</label>
              <input
                type="text"
                value={patName}
                onChange={(e) => setPatName(e.target.value)}
                required
                placeholder="e.g. Ramesh Kumar Patel"
                className="w-full border border-neutral-200 rounded-lg p-2.5 focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-neutral-700">Phone Number (Mandatory):</label>
              <input
                type="text"
                value={patPhone}
                onChange={(e) => setPatPhone(e.target.value)}
                required
                placeholder="e.g. +91 99887 76655"
                className="w-full border border-neutral-200 rounded-lg p-2.5 focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-neutral-700">Email Address:</label>
              <input
                type="email"
                value={patEmail}
                onChange={(e) => setPatEmail(e.target.value)}
                placeholder="ramesh@gmail.com"
                className="w-full border border-neutral-200 rounded-lg p-2.5 focus:ring-1 focus:ring-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-neutral-700">Age (Yrs):</label>
              <input
                type="number"
                value={patAge}
                onChange={(e) => setPatAge(e.target.value)}
                className="w-full border border-neutral-200 rounded-lg p-2.5 focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-neutral-700">Gender:</label>
              <select
                value={patGender}
                onChange={(e) => setPatGender(e.target.value as any)}
                className="w-full bg-white border border-neutral-200 rounded-lg p-2.5 focus:ring-1 focus:ring-orange-500"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-bold text-neutral-700">Residential Address:</label>
              <input
                type="text"
                value={patAddress}
                onChange={(e) => setPatAddress(e.target.value)}
                placeholder="Sakinaka, Mumbai, MH - 400072"
                className="w-full border border-neutral-200 rounded-lg p-2.5 focus:ring-1 focus:ring-orange-500"
              />
            </div>
          </div>

          {/* Pathology select checklist */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-neutral-700 flex items-center gap-1">
              <PlusCircle className="h-4 w-4 text-[#00A651]" /> Select Laboratory Pathologies & Scans:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs max-h-[220px] overflow-y-auto border p-3 rounded-xl bg-neutral-50 pr-1">
              {MEDISAFE_AVAILABLE_TESTS.map((test) => {
                const checked = selectedTests.some((t) => t.id === test.id);
                return (
                  <div
                    key={test.id}
                    onClick={() => toggleTestSelection(test)}
                    className={`p-2 rounded-lg border cursor-pointer transition flex items-center justify-between ${
                      checked ? 'border-[#00A651] bg-green-50/50' : 'border-neutral-200 bg-white hover:bg-neutral-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`h-4 w-4 rounded border flex items-center justify-center text-[10px] font-extrabold ${checked ? 'bg-[#00A651] text-white border-[#00A651]' : 'border-neutral-300'}`}>
                        {checked && '✓'}
                      </div>
                      <div>
                        <div className="font-bold text-neutral-800">{test.name}</div>
                        <div className="text-[10px] text-neutral-400 capitalize">{test.category}</div>
                      </div>
                    </div>
                    <span className="font-bold text-neutral-800">₹{test.price}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment and registers controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-neutral-700">Settlement Mode:</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full bg-white border border-neutral-200 rounded-lg p-2.5 focus:ring-1 focus:ring-orange-500"
              >
                <option value="Cash">Cash in Hand</option>
                <option value="UPI">PayTM / PhonePe UPI QR</option>
                <option value="Card">Visa Credit / Debit terminal</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={isRegistering || selectedTests.length === 0}
                className="w-full bg-[#00A651] hover:bg-green-700 text-white py-3 px-4 rounded-xl font-bold shadow-xs transition disabled:opacity-50"
              >
                {isRegistering ? 'Completing Registration & Invoice...' : `Process Patient & Bill ₹${selectedTests.reduce((sum, t) => sum + t.price, 0)}`}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* RIGHT: INVOICES & LEDGERS AUDIT */}
      <div className="lg:col-span-4 space-y-6">
        <div className="card-polished p-6 space-y-4">
          <h4 className="font-bold text-neutral-800 text-sm tracking-wider uppercase flex items-center gap-1.5">
            <Receipt className="h-4 w-4 text-[#FF6B00]" /> Recent Receipts Ledger
          </h4>
          <div className="space-y-2.5 max-h-[350px] overflow-y-auto">
            {dbState.bills.slice(-5).map((bill) => (
              <div
                key={bill.id}
                onClick={() => setActiveReceipt(bill)}
                className="p-3 bg-neutral-50 rounded-xl border border-neutral-200/60 flex justify-between items-center cursor-pointer hover:bg-neutral-100 transition text-xs"
              >
                <div>
                  <div className="font-bold text-neutral-800">{bill.patientName}</div>
                  <div className="text-[10px] text-neutral-400 font-mono font-bold mt-0.5">{bill.id} • {bill.paymentMethod}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-neutral-900">₹{bill.total}</div>
                  <span className="text-[9px] font-semibold text-green-700 uppercase">Paid</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BILLING INVOICE MODAL VIEW */}
      {activeReceipt && (
        <div className="fixed inset-0 bg-neutral-950/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 relative shadow-xl border my-8">
            <button
              onClick={() => setActiveReceipt(null)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 bg-neutral-100 p-1.5 rounded-full"
            >
              ✕
            </button>

            {/* Receipt container */}
            <div className="border border-neutral-200 p-5 rounded-xl space-y-4 text-xs text-neutral-700 font-sans" id="print-bill-receipt">
              <div className="text-center font-bold text-neutral-800 border-b pb-3 flex flex-col items-center">
                <span className="text-[#FF6B00] text-sm">✚ MEDISAFE DIAGNOSTIC</span>
                <span className="text-[10px] text-neutral-500 italic mt-0.5">Andheri-Kurla Rd, Mumbai - 400072</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] border-b pb-3">
                <div>
                  <span className="text-neutral-400">Invoice No:</span>
                  <div className="font-bold font-mono">{activeReceipt.id}</div>
                </div>
                <div>
                  <span className="text-neutral-400">Date:</span>
                  <div className="font-bold text-neutral-800">{activeReceipt.date}</div>
                </div>
                <div>
                  <span className="text-neutral-400">Patient:</span>
                  <div className="font-semibold text-neutral-800">{activeReceipt.patientName}</div>
                </div>
                <div>
                  <span className="text-neutral-400">Payment Mode:</span>
                  <select
                    value={activeReceipt.paymentMethod}
                    onChange={async (e) => {
                      const newMethod = e.target.value;
                      try {
                        const res = await fetch(`/api/state/bills/${activeReceipt.id}`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ paymentMethod: newMethod }),
                        });
                        if (res.ok) {
                          const data = await res.json();
                          const updated = data.state.bills.find((b: any) => b.id === activeReceipt.id);
                          if (updated) {
                            setActiveReceipt(updated);
                          }
                          triggerRefresh();
                        }
                      } catch (err) {
                        console.error('Failed to change payment mode:', err);
                      }
                    }}
                    className="w-full bg-white border border-neutral-200 rounded p-1 font-semibold text-neutral-800 text-[11px] focus:outline-none focus:ring-1 focus:ring-orange-500 mt-0.5 cursor-pointer"
                  >
                    <option value="UPI">UPI QR (PayTM)</option>
                    <option value="Cash">Cash</option>
                    <option value="Card">Visa Card</option>
                  </select>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2">
                <div className="font-bold text-neutral-500 uppercase text-[10px]">Tax Invoice Breakdown</div>
                {activeReceipt.testNames.map((name: string, idx: number) => (
                  <div key={idx} className="flex justify-between items-center border-b pb-1 last:border-0">
                    <span className="font-medium text-neutral-800">{name}</span>
                    <span className="font-mono">₹{activeReceipt.subtotal / activeReceipt.testNames.length}</span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Subtotal:</span>
                  <span className="font-mono">₹{activeReceipt.subtotal}</span>
                </div>
                {activeReceipt.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount:</span>
                    <span className="font-mono">-₹{activeReceipt.discount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>SGST + CGST (5%):</span>
                  <span className="font-mono">₹{activeReceipt.tax}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-neutral-900 border-t pt-2">
                  <span>Grand Total:</span>
                  <span className="font-mono font-extrabold text-[#FF6B00]">₹{activeReceipt.total}</span>
                </div>
              </div>

              <div className="text-center font-mono text-[9px] text-neutral-400 pt-3 border-t">
                THANK YOU FOR TRUSTING MEDISAFE DIAGNOSTICS.<br />
                GENERATE ACCURATE REPORTS, TRUSTED CARE.
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="mt-4 w-full bg-[#FF6B00] hover:bg-orange-600 text-white font-bold py-2 px-3 rounded-xl text-xs flex justify-center items-center gap-1.5 transition"
            >
              <Printer className="h-4.5 w-4.5" /> Print Invoice Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
