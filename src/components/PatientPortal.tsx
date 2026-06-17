import React, { useState } from 'react';
import { User, Calendar, BookOpen, Clock, CheckCircle2, TrendingUp, AlertCircle, Eye, Download, CreditCard, Bell, Sparkles, PlusCircle, Edit, Save, Check, MapPin, Map, Search, Building, Phone, Navigation } from 'lucide-react';
import { Patient, Appointment, TestReport, Bill, Prescription, BranchLocation, SystemState } from '../types';
import { MEDISAFE_AVAILABLE_TESTS, LabTestDetail } from '../data/labTests';

interface PatientPortalProps {
  dbState: SystemState;
  triggerRefresh: () => void;
  selectedPatientId: string;
  setSelectedPatientId: (id: string) => void;
}

export const PatientPortal: React.FC<PatientPortalProps> = ({
  dbState,
  triggerRefresh,
  selectedPatientId,
  setSelectedPatientId,
}) => {
  // Booking tests state
  const [selectedTests, setSelectedTests] = useState<LabTestDetail[]>([]);
  const [bookingMethod, setBookingMethod] = useState<'UPI' | 'Card' | 'Cash'>('UPI');
  const [isBookingTests, setIsBookingTests] = useState(false);

  // Booking appointment state
  const [bookingDoctor, setBookingDoctor] = useState('Dr. Anita Deshmukh (General Medicine & Diabetologist)');
  const [bookingDate, setBookingDate] = useState('2026-06-20');
  const [bookingTime, setBookingTime] = useState('11:00 AM');
  const [bookingNotes, setBookingNotes] = useState('');
  const [isBookingAppt, setIsBookingAppt] = useState(false);

  // View report state
  const [activeReportPdf, setActiveReportPdf] = useState<TestReport | null>(null);
  // View receipt state
  const [activeReceipt, setActiveReceipt] = useState<Bill | null>(null);

  // Alerts tracker
  const [portalAlerts, setPortalAlerts] = useState<string[]>([
    'Welcome back to Medisafe Secure HIPAA Vault.',
    'WhatsApp Alert: Your previous Thyroid Profile is fully signed & validated.',
  ]);

  // Branch Finder Interactive States
  const [branchSearch, setBranchSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState<'all' | 'hq' | 'open'>('all');
  const [selectedBranchId, setSelectedBranchId] = useState<string>('BR-01');

  const activePatient = dbState.patients.find((p) => p.id === selectedPatientId) || dbState.patients[0];

  // Edit Demographic States
  const [isEditingDemographics, setIsEditingDemographics] = useState(false);
  const [editName, setEditName] = useState('');
  const [editAge, setEditAge] = useState(30);
  const [editGender, setEditGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editAddress, setEditAddress] = useState('');

  React.useEffect(() => {
    if (activePatient) {
      setEditName(activePatient.name);
      setEditAge(activePatient.age);
      setEditGender(activePatient.gender);
      setEditPhone(activePatient.phone);
      setEditEmail(activePatient.email || '');
      setEditAddress(activePatient.address || '');
    }
  }, [activePatient, isEditingDemographics]);

  const handleSaveDemographics = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/state/patients/${activePatient.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName,
          age: Number(editAge),
          gender: editGender,
          phone: editPhone,
          email: editEmail,
          address: editAddress,
        }),
      });

      if (res.ok) {
        setPortalAlerts((prev) => [
          ...prev,
          `✅ Demographics updated: Successfully saved demographic records for ${editName}`,
        ]);
        setIsEditingDemographics(false);
        triggerRefresh();
      }
    } catch (err) {
      console.error('Error updating patient demographics:', err);
    }
  };

  // Set default selected patient if not set
  React.useEffect(() => {
    if (!selectedPatientId && dbState.patients.length > 0) {
      setSelectedPatientId(dbState.patients[0].id);
    }
  }, [dbState, selectedPatientId, setSelectedPatientId]);

  if (!activePatient) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-neutral-100 shadow-xs">
        <User className="h-12 w-12 text-neutral-300 animate-pulse" />
        <h3 className="font-semibold text-lg text-neutral-800 mt-4">Database Empty</h3>
        <p className="text-sm text-neutral-500 max-w-sm text-center mt-1">Please register a new patient in the Reception Portal or create initial data on the server.</p>
      </div>
    );
  }

  // Related user states
  const patientAppointments = dbState.appointments.filter((a) => a.patientId === activePatient.id);
  const patientReports = dbState.reports.filter((r) => r.patientId === activePatient.id);
  const patientBills = dbState.bills.filter((b) => b.patientId === activePatient.id);
  const patientPrescriptions = dbState.prescriptions.filter((p) => p.patientId === activePatient.id);

  // Toggle tests in cart
  const toggleTestInCart = (test: LabTestDetail) => {
    if (selectedTests.some((t) => t.id === test.id)) {
      setSelectedTests(selectedTests.filter((t) => t.id !== test.id));
    } else {
      setSelectedTests([...selectedTests, test]);
    }
  };

  const handleBookTestsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTests.length === 0) return;
    setIsBookingTests(true);

    try {
      const res = await fetch('/api/state/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: activePatient.name,
          email: activePatient.email,
          phone: activePatient.phone,
          age: activePatient.age,
          gender: activePatient.gender,
          address: activePatient.address,
          selectedTests,
          paymentMethod: bookingMethod,
        }),
      });

      if (res.ok) {
        setPortalAlerts((prev) => [
          ...prev,
          `✅ Registered Test Bookings: WhatsApp Alert dispatched to ${activePatient.phone}`,
          `📄 Generated invoice and scheduled ${selectedTests.length} pathology sample collection orders.`,
        ]);
        setSelectedTests([]);
        triggerRefresh();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsBookingTests(false);
    }
  };

  const handleBookApptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBookingAppt(true);

    try {
      const res = await fetch('/api/state/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: activePatient.id,
          doctorName: bookingDoctor,
          date: bookingDate,
          time: bookingTime,
          notes: bookingNotes,
        }),
      });

      if (res.ok) {
        setPortalAlerts((prev) => [
          ...prev,
          `📅 Slot Confirmed: SMS Alert dispatched with Dr. appointment details.`,
        ]);
        setBookingNotes('');
        triggerRefresh();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsBookingAppt(false);
    }
  };

  return (
    <div className="space-y-8" id="patient-portal-view">
      {/* Patient account swapper */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-orange-50 rounded-2xl p-4 border border-orange-200">
        <div className="flex items-center gap-3">
          <div className="bg-[#FF6B00] text-white p-2 rounded-xl">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-neutral-800">LoggedIn Patient Account:</h3>
            <p className="text-sm font-bold text-neutral-900">{activePatient.name} ({activePatient.id})</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-neutral-600 font-medium">Switch Account:</span>
          <select
            value={activePatient.id}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="text-xs bg-white border border-neutral-200 rounded-lg py-1.5 px-3 font-semibold text-neutral-800 shadow-xs focus:ring-1 focus:ring-orange-500"
          >
            {dbState.patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.id})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: VISUAL DASHBOARD & HISTORY */}
        <div className="lg:col-span-8 space-y-8">
          {/* Diagnostic Trends & Quick Bios */}
          <div className="card-polished p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-neutral-850 text-base flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-brand-green" /> Biometric Clinical Dashboard
              </h4>
              <button
                type="button"
                onClick={() => setIsEditingDemographics(!isEditingDemographics)}
                className="text-xs text-brand-orange hover:opacity-85 font-bold flex items-center gap-1 py-1 px-2.5 rounded-lg border border-neutral-200 transition bg-white"
              >
                {isEditingDemographics ? 'Cancel' : (
                  <>
                    <Edit className="h-3 w-3" /> Edit Patient profile
                  </>
                )}
              </button>
            </div>

            {isEditingDemographics ? (
              <form onSubmit={handleSaveDemographics} className="space-y-4 text-xs animate-in fade-in duration-150">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block mb-1 font-bold text-neutral-600">Full Patient Name</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-neutral-250 rounded-lg text-xs"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block mb-1 font-bold text-neutral-600">Age (Years)</label>
                    <input
                      type="number"
                      className="w-full p-2 border border-neutral-250 rounded-lg text-xs"
                      value={editAge}
                      onChange={(e) => setEditAge(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div>
                    <label className="block mb-1 font-bold text-neutral-600">Gender</label>
                    <select
                      className="w-full p-2 border border-neutral-250 rounded-lg bg-white text-xs"
                      value={editGender}
                      onChange={(e) => setEditGender(e.target.value as any)}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block mb-1 font-bold text-neutral-600">Mobile Phone</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-neutral-250 rounded-lg text-xs font-semibold"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block mb-1 font-bold text-neutral-600">Email Address</label>
                    <input
                      type="email"
                      className="w-full p-2 border border-neutral-250 rounded-lg text-xs font-semibold"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-1 font-bold text-neutral-600">Postal Health Address</label>
                  <input
                    type="text"
                    className="w-full p-2 border border-neutral-250 rounded-lg text-xs"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="bg-neutral-950 text-white text-xs font-bold py-2 px-4 rounded-xl flex items-center gap-1.5 hover:bg-neutral-800 transition"
                  >
                    <Save className="h-3.5 w-3.5" /> Save Demographics
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-neutral-50 p-3.5 rounded-xl border border-neutral-100">
                  <div className="text-xs text-neutral-500 font-semibold mb-1">Age / Gender</div>
                  <div className="text-sm font-bold text-neutral-800">{activePatient.age} Yrs, {activePatient.gender}</div>
                </div>
                <div className="bg-neutral-50 p-3.5 rounded-xl border border-neutral-100">
                  <div className="text-xs text-neutral-500 font-semibold mb-1">Phone Number</div>
                  <div className="text-sm font-bold text-neutral-800">{activePatient.phone}</div>
                </div>
                <div className="bg-neutral-50 p-3.5 rounded-xl border border-neutral-100">
                  <div className="text-xs text-neutral-500 font-semibold mb-1">Booked Invoices</div>
                  <div className="text-sm font-bold text-brand-orange">{patientBills.length} Paid Bills</div>
                </div>
                <div className="bg-neutral-50 p-3.5 rounded-xl border border-neutral-100">
                  <div className="text-xs text-neutral-500 font-semibold mb-1">Completed Labs</div>
                  <div className="text-sm font-bold text-brand-green">
                    {patientReports.filter((r) => r.status === 'Completed').length} Reports
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Test Pathology Reports Ledger */}
          <div className="card-polished p-6">
            <h4 className="font-bold text-neutral-805 text-base mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#FF6B00]" /> Pathology Laboratory Reports
            </h4>
            {patientReports.length === 0 ? (
              <div className="text-sm text-neutral-500 text-center py-6 bg-neutral-50 rounded-xl">
                No laboratory tests scheduled. Search and book lab packages on the right side panel!
              </div>
            ) : (
              <div className="space-y-3">
                {patientReports.map((report) => (
                  <div key={report.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-neutral-50 rounded-xl border border-neutral-200/60 shadow-xs gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-orange-100 text-[#FF6B00]">{report.id}</span>
                        <h5 className="font-bold text-sm text-neutral-800">{report.testName}</h5>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-neutral-500 font-semibold mt-1">
                        <span>Category: {report.category}</span>
                        <span>•</span>
                        <span>Scheduled: {report.testDate}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          report.status === 'Completed'
                            ? 'bg-green-100 text-green-800'
                            : report.status === 'Processing'
                            ? 'bg-amber-100 text-amber-800 animate-pulse'
                            : 'bg-neutral-200 text-neutral-700'
                        }`}
                      >
                        {report.status}
                      </span>
                      {report.status === 'Completed' ? (
                        <button
                          type="button"
                          onClick={() => setActiveReportPdf(report)}
                          className="bg-white hover:bg-neutral-100 border border-neutral-200 p-1.5 rounded-lg text-neutral-700 font-medium inline-flex items-center gap-1 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" /> View PDF
                        </button>
                      ) : (
                        <span className="text-xs text-neutral-400 italic">Processing Sample</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Prescriptions Ledger */}
          <div className="card-polished p-6">
            <h4 className="font-bold text-neutral-805 text-base mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-emerald-600" /> Digital Clinician Prescriptions
            </h4>
            {patientPrescriptions.length === 0 ? (
              <div className="text-sm text-neutral-500 text-center py-6 bg-neutral-50-50 bg-neutral-50 rounded-xl">
                No active physician prescriptions. Attend your booked appointment slots to compile doctor Rx sheets.
              </div>
            ) : (
              <div className="space-y-4">
                {patientPrescriptions.map((prescription) => (
                  <div key={prescription.id} className="p-4 bg-emerald-50/40 rounded-xl border border-emerald-100">
                    <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
                      <div>
                        <div className="text-xs font-bold text-emerald-700">{prescription.id}</div>
                        <div className="text-sm font-bold text-neutral-800">{prescription.doctorName}</div>
                      </div>
                      <span className="text-xs text-neutral-500">{prescription.date}</span>
                    </div>
                    <div className="mt-3 space-y-2">
                      {prescription.medications.map((med, i) => (
                        <div key={i} className="flex items-center justify-between text-xs bg-white p-2 rounded border border-emerald-100">
                          <div>
                            <span className="font-bold text-neutral-800">{med.name}</span>
                            <span className="text-neutral-500 ml-1">({med.dosage})</span>
                          </div>
                          <div className="text-neutral-600 text-right">
                            <div className="font-semibold">{med.frequency}</div>
                            <div className="text-[10px] italic">{med.duration}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: SERVICES CART & BOOKINGS */}
        <div className="lg:col-span-4 space-y-8">
          {/* Book Lab Packages */}
          <div className="card-polished p-6">
            <h4 className="font-bold text-neutral-805 text-base mb-2 flex items-center gap-2">
              <PlusCircle className="h-5 w-5 text-[#00A651]" /> Pathology Packages
            </h4>
            <p className="text-xs text-neutral-500 mb-4">Click checklist to bundle pathology package tests for dynamic checkout</p>
            <form onSubmit={handleBookTestsSubmit} className="space-y-4">
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {MEDISAFE_AVAILABLE_TESTS.map((test) => {
                  const isSelected = selectedTests.some((t) => t.id === test.id);
                  return (
                    <div
                      key={test.id}
                      onClick={() => toggleTestInCart(test)}
                      className={`p-2.5 rounded-lg border text-xs cursor-pointer transition flex items-center justify-between ${
                        isSelected ? 'border-[#FF6B00] bg-orange-50/40 text-orange-950' : 'border-neutral-100 hover:bg-neutral-50'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-neutral-800">{test.name}</div>
                        <div className="text-[10px] text-neutral-500 uppercase font-bold tracking-wider">{test.category}</div>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-neutral-900">₹{test.price}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedTests.length > 0 && (
                <div className="p-3 bg-neutral-100 rounded-xl space-y-1.5 text-xs">
                  <div className="flex justify-between font-medium">
                    <span className="text-neutral-500">Subtotal:</span>
                    <span className="text-neutral-800">₹{selectedTests.reduce((sum, t) => sum + t.price, 0)}</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-neutral-500">Medisafe Disc. (10%):</span>
                    <span className="text-green-600">-₹{Math.round(selectedTests.reduce((sum, t) => sum + t.price, 0) * 0.1)}</span>
                  </div>
                  <div className="flex justify-between font-bold border-t pt-1.5 text-neutral-900">
                    <span>Payable Total:</span>
                    <span>₹{Math.round(selectedTests.reduce((sum, t) => sum + t.price, 0) * 0.95)}</span>
                  </div>
                </div>
              )}

              {selectedTests.length > 0 && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-700">Payment Channel:</label>
                  <select
                    value={bookingMethod}
                    onChange={(e) => setBookingMethod(e.target.value as any)}
                    className="w-full bg-white border border-neutral-200 text-xs rounded-lg p-2 focus:ring-1 focus:ring-orange-500"
                  >
                    <option value="UPI">Pay via UPI QR (Instant Activation)</option>
                    <option value="Card">Visa / MasterCard Credit</option>
                    <option value="Cash">Cash on Lab Sample Collection</option>
                  </select>
                  {bookingMethod === 'UPI' && (
                    <div className="bg-orange-50 rounded-lg p-3 border border-orange-200 text-center space-y-1.5">
                      <div className="text-[10px] font-extrabold text-orange-800 uppercase tracking-widest animate-pulse">UPI Razorpay Mock</div>
                      <div className="bg-neutral-800 p-2.5 inline-block rounded-md text-white font-mono text-[10px]">
                        Scan with GPay/PhonePe to Pay ₹{Math.round(selectedTests.reduce((sum, t) => sum + t.price, 0) * 0.95)}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={selectedTests.length === 0 || isBookingTests}
                className="w-full bg-[#FF6B00] hover:bg-orange-600 text-white py-2.5 px-3 rounded-xl text-xs font-semibold shadow-xs transition disabled:opacity-50"
              >
                {isBookingTests ? 'Creating Lab orders...' : `Confirm & Book ${selectedTests.length} Package Tests`}
              </button>
            </form>
          </div>

          {/* Book Doctor Appointments */}
          <div className="card-polished p-6">
            <h4 className="font-bold text-neutral-805 text-base mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[#FF6B00]" /> Physician Consult
            </h4>
            <form onSubmit={handleBookApptSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block mb-1 font-bold text-neutral-700">Specialist Clinician:</label>
                <select
                  value={bookingDoctor}
                  onChange={(e) => setBookingDoctor(e.target.value)}
                  className="w-full bg-white border border-neutral-200 rounded-lg p-2 text-xs text-neutral-800 focus:ring-1 focus:ring-orange-500"
                >
                  <option value="Dr. Anita Deshmukh (General Medicine & Diabetologist)">Dr. Anita Deshmukh (Diabetology)</option>
                  <option value="Dr. Rajesh Malhotra (Senior Cardiologist)">Dr. Rajesh Malhotra (Cardiology)</option>
                  <option value="Dr. Vikram Sethi (Radiologist)">Dr. Vikram Sethi (Radiology)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block mb-1 font-bold text-neutral-700">Target Date:</label>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full bg-white border border-neutral-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block mb-1 font-bold text-neutral-700">Target Hour:</label>
                  <input
                    type="text"
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                    placeholder="e.g. 11:30 AM"
                    className="w-full bg-white border border-neutral-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              </div>
              <div>
                <label className="block mb-1 font-bold text-neutral-700">Describe Symptoms / Inquiry:</label>
                <textarea
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  rows={2}
                  placeholder="Suspected muscle loss, chronic fatigue..."
                  className="w-full bg-white border border-neutral-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-orange-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isBookingAppt}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-3 rounded-xl transition"
              >
                Confirm Doctor Slot
              </button>
            </form>
          </div>

          {/* Secure Notification alerts */}
          <div className="card-polished p-6 space-y-3">
            <h4 className="font-bold text-neutral-805 text-xs tracking-wider uppercase flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#FF6B00]" /> Automated Alerts dispatched
            </h4>
            <div className="space-y-2">
              {portalAlerts.map((alert, idx) => (
                <div key={idx} className="flex gap-2 text-[11px] bg-neutral-100 border border-neutral-200 p-2 rounded-lg text-neutral-700">
                  <span className="text-[#00A651] font-bold">📲</span>
                  <span>{alert}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* DYNAMIC INTERACTIVE BRANCH LOCATIONS AND MAP SIMULATOR */}
      <div className="card-polished p-6 md:p-8 space-y-6" id="branches-locations-container">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <MapPin className="h-6 w-6 text-brand-orange" />
              <h3 className="text-lg font-black text-neutral-900 tracking-tight">Our Pathological & Clinical Branches</h3>
            </div>
            <p className="text-xs text-neutral-500">Explore accredited laboratories, retrieve certified testing desks, or map navigation directions.</p>
          </div>
          
          {/* Filters & search */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Search branches..."
                value={branchSearch}
                onChange={(e) => setBranchSearch(e.target.value)}
                className="pl-9 pr-4 py-2 bg-neutral-50 border border-neutral-250 rounded-xl text-xs focus:ring-1 focus:ring-orange-500 focus:outline-none w-full sm:w-56"
              />
            </div>
            <div className="flex bg-neutral-100 p-1 rounded-xl border border-neutral-200">
              <button
                type="button"
                onClick={() => setBranchFilter('all')}
                className={`py-1 px-3 rounded-lg text-[10px] font-bold uppercase transition ${branchFilter === 'all' ? 'bg-white text-neutral-800 shadow-2xs' : 'text-neutral-500 hover:text-neutral-800'}`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setBranchFilter('hq')}
                className={`py-1 px-3 rounded-lg text-[10px] font-bold uppercase transition ${branchFilter === 'hq' ? 'bg-white text-neutral-800 shadow-2xs' : 'text-neutral-500 hover:text-neutral-800'}`}
              >
                HQ Only
              </button>
              <button
                type="button"
                onClick={() => setBranchFilter('open')}
                className={`py-1 px-3 rounded-lg text-[10px] font-bold uppercase transition ${branchFilter === 'open' ? 'bg-white text-neutral-800 shadow-2xs' : 'text-neutral-500 hover:text-neutral-800'}`}
              >
                24 Hours
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Branch Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Branch List (col-span 5) */}
          <div className="lg:col-span-5 space-y-3.5 max-h-[460px] overflow-y-auto pr-2">
            {(dbState.branches || [
              {
                id: 'BR-01',
                name: 'Mumbai Central Labs (HQ)',
                address: '102/A, Medical Square, Netaji Road, Mumbai Central, Maharashtra 400008',
                phone: '+91 22 2309 4511',
                timings: '24 Hours Open',
                manager: 'Dr. Ramesh Malhotra',
                doctorsCount: 3,
                centrifugesCount: 4,
                latitude: 18.9696,
                longitude: 72.8194,
                isHQ: true
              },
              {
                id: 'BR-02',
                name: 'Ahmedabad Satellite Pathology Center',
                address: 'SF-12, Parshwanath Chambers, Satellite Road, Ahmedabad, Gujarat 380015',
                phone: '+91 79 4001 8812',
                timings: '07:00 AM - 09:00 PM',
                manager: 'Dr. Amit Patel',
                doctorsCount: 1,
                centrifugesCount: 2,
                latitude: 23.0300,
                longitude: 72.5084
              },
              {
                id: 'BR-03',
                name: 'Delhi NCR Medical Hub',
                address: 'Plot 4, Kirti Nagar Industrial Area, Near Metro Station, Delhi 110015',
                phone: '+91 11 4556 7890',
                timings: '06:00 AM - 10:00 PM',
                manager: 'Dr. Anita Deshmukh',
                doctorsCount: 2,
                centrifugesCount: 3,
                latitude: 28.6499,
                longitude: 77.1432
              }
            ]).filter(b => {
              const query = branchSearch.toLowerCase();
              const matchesQuery = b.name.toLowerCase().includes(query) || 
                                   b.address.toLowerCase().includes(query) || 
                                   b.manager.toLowerCase().includes(query);
              if (!matchesQuery) return false;
              if (branchFilter === 'hq') return b.isHQ;
              if (branchFilter === 'open') return b.timings.includes('24');
              return true;
            }).map((branch) => {
              const isSelected = selectedBranchId === branch.id;
              return (
                <div
                  key={branch.id}
                  onClick={() => setSelectedBranchId(branch.id)}
                  className={`p-4 rounded-2xl border transition text-left cursor-pointer group hover:shadow-xs relative ${
                    isSelected 
                      ? 'border-[#FF6B00] bg-orange-50/20' 
                      : 'border-neutral-200 bg-white hover:border-neutral-350'
                  }`}
                >
                  {branch.isHQ && (
                    <span className="absolute top-3.5 right-3.5 bg-neutral-900 text-white font-extrabold px-2 py-0.5 rounded text-[8px] uppercase tracking-wider">
                      HQ Base
                    </span>
                  )}
                  <h4 className="font-extrabold text-neutral-900 text-xs sm:text-sm group-hover:text-amber-700 transition">
                    {branch.name}
                  </h4>
                  <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{branch.address}</p>
                  
                  <div className="grid grid-cols-2 gap-2 mt-3.5 pt-3 border-t border-neutral-100 text-[10px] text-neutral-600">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-neutral-400" />
                      <span>{branch.timings}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Phone className="h-3 w-3 text-neutral-400" />
                      <span>{branch.phone}</span>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="mt-3 bg-white p-2 rounded-xl border border-orange-100 flex items-center justify-between text-[10px] animate-in slide-in-from-top-1">
                      <span className="text-neutral-500">Supervisor: <strong className="text-neutral-800">{branch.manager}</strong></span>
                      <span className="text-neutral-500">Doctors: <strong className="text-neutral-800">{branch.doctorsCount} staff</strong></span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Interactive Map Visual Desk (col-span 7) */}
          <div className="lg:col-span-7 flex flex-col justify-between border border-neutral-200 rounded-3xl overflow-hidden bg-neutral-50 min-h-[380px] relative">
            {/* Map Canvas Visual Mock */}
            <div className="absolute inset-0 z-0 bg-[#e5e9f0] overflow-hidden flex items-center justify-center">
              {/* Fake grid lines matching map */}
              <div className="absolute inset-0 bg-grid-pattern opacity-30"></div>
              
              {/* Fake river layout */}
              <div className="absolute w-[350px] h-[350px] rounded-full border-[10px] border-blue-200/50 -bottom-20 -left-10 rotate-12"></div>
              
              {/* Dynamic branch marker connections */}
              <div className="absolute inline-flex items-center justify-center h-20 w-20">
                <div className="absolute w-20 h-20 bg-orange-500/20 rounded-full animate-ping"></div>
                <div className="absolute w-12 h-12 bg-orange-600/30 rounded-full"></div>
                <div className="z-10 bg-white border border-[#FF6B00] rounded-2xl p-2.5 shadow-md flex items-center gap-1.5 animate-bounce">
                  <MapPin className="h-4 w-4 text-[#FF6B00]" />
                  <span className="font-bold text-[10px] text-neutral-850 whitespace-nowrap">
                    {((dbState.branches || []).find(b => b.id === selectedBranchId) || { name: 'Mumbai HQ' }).name.split(' ')[0]}
                  </span>
                </div>
              </div>

              {/* Grid map coordinate display tags */}
              <div className="absolute top-3 left-3 bg-neutral-900/80 backdrop-blur-md text-white font-mono text-[9px] py-1 px-2 rounded-lg z-10">
                LAT: {((dbState.branches || []).find(b => b.id === selectedBranchId) || { latitude: 18.96 }).latitude}°N 
                • LNG: {((dbState.branches || []).find(b => b.id === selectedBranchId) || { longitude: 72.81 }).longitude}°E
              </div>

              {/* Scale metadata tag */}
              <div className="absolute bottom-3 left-3 bg-white border text-neutral-600 font-bold text-[9px] py-1 px-2.5 rounded-lg z-10 shadow-xs flex items-center gap-1.5">
                <Map className="h-3 w-3 text-brand-green" /> GPS Accuracy calibrated • Satellite Fix Active
              </div>

              {/* Beautiful custom vector illustrations on map background */}
              <div className="absolute right-4 top-1/4 select-none opacity-40 hover:opacity-100 transition text-neutral-400 font-bold text-[9px]">
                🏥 National Highway 88
              </div>
              <div className="absolute left-8 top-1/3 select-none opacity-40 hover:opacity-100 transition text-neutral-400 font-bold text-[9px]">
                🏬 Metro Tech Park
              </div>
            </div>

            {/* Float overlay details at bottom */}
            <div className="mt-auto m-4 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-neutral-100 shadow-md z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <div>
                <span className="text-[10px] font-bold text-[#FF6B00] uppercase tracking-wider block">Currently Isolated Locator</span>
                <h5 className="font-extrabold text-neutral-900 text-xs sm:text-sm mt-0.5">
                  {((dbState.branches || []).find(b => b.id === selectedBranchId) || { name: 'Mumbai Central Labs' }).name}
                </h5>
                <p className="text-[10px] text-neutral-500 font-medium mt-0.5">
                  {((dbState.branches || []).find(b => b.id === selectedBranchId) || { address: 'Medical Square, Netaji Road' }).address}
                </p>
              </div>

              <div className="flex gap-2 shrink-0">
                <a
                  href={`tel:${((dbState.branches || []).find(b => b.id === selectedBranchId) || { phone: '+91' }).phone}`}
                  className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-[10px] font-bold py-2.5 px-3.5 rounded-xl cursor-pointer flex items-center gap-1 transition"
                >
                  <Phone className="h-3 w-3" /> Call Lab
                </a>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${
                    ((dbState.branches || []).find(b => b.id === selectedBranchId) || { latitude: 18.9696 }).latitude
                  },${
                    ((dbState.branches || []).find(b => b.id === selectedBranchId) || { longitude: 72.8194 }).longitude
                  }`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#00A651] hover:bg-green-700 text-white text-[10px] font-bold py-2.5 px-3.5 rounded-xl cursor-pointer flex items-center gap-1 transition shadow-xs"
                >
                  <Navigation className="h-3 w-3" /> Get Directions
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RENDER PDF IF VIEWING */}
      {activeReportPdf && (
        <div className="fixed inset-0 bg-neutral-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 relative shadow-xl border border-neutral-200 my-8">
            <button
              onClick={() => setActiveReportPdf(null)}
              className="absolute top-4 right-4 bg-neutral-100 hover:bg-neutral-200 p-2 rounded-full text-neutral-500"
            >
              ✕
            </button>

            {/* Simulated Printed PDF report layout */}
            <div className="border border-neutral-300 p-6 md:p-8 rounded-xl space-y-6">
              {/* Report Header */}
              <div className="flex justify-between items-center bg-gradient-to-r from-orange-50 to-green-50 p-4 rounded-lg border border-neutral-100">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded bg-[#FF6B00] flex items-center justify-center text-white font-extrabold text-sm">✚</div>
                  <div className="font-bold text-neutral-800 tracking-tight">MEDISAFE DIAGNOSTIC</div>
                </div>
                <div className="text-right text-[10px] font-mono text-neutral-400">
                  REF LICENSE: MED-981742-MH
                </div>
              </div>

              {/* Patient Bio metadata card */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs bg-neutral-50 p-4 rounded-xl border border-neutral-200">
                <div>
                  <div className="text-neutral-500">Patient Name:</div>
                  <div className="font-bold text-neutral-800">{activePatient.name}</div>
                </div>
                <div>
                  <div className="text-neutral-500">Gender / Age:</div>
                  <div className="font-bold text-neutral-800">{activePatient.gender} / {activePatient.age} Yrs</div>
                </div>
                <div>
                  <div className="text-neutral-500">ID / Order Nu:</div>
                  <div className="font-bold font-mono text-[#00A651]">{activeReportPdf.id}</div>
                </div>
                <div>
                  <div className="text-neutral-500">Verified Date:</div>
                  <div className="font-bold text-neutral-800">{activeReportPdf.testDate}</div>
                </div>
              </div>

              {/* Comprehensive test parameters */}
              <div>
                <h4 className="font-bold text-sm text-neutral-800 border-b pb-2 mb-3 tracking-wide uppercase">
                  Pathology Lab Results: {activeReportPdf.testName}
                </h4>
                <div className="space-y-2">
                  <div className="grid grid-cols-12 text-[10px] font-extrabold text-neutral-400 uppercase tracking-widest border-b pb-1.5 px-2">
                    <span className="col-span-4">Parameter Test</span>
                    <span className="col-span-3 text-right">Observed Value</span>
                    <span className="col-span-2 text-center">Unit</span>
                    <span className="col-span-3 text-right">Reference Standard</span>
                  </div>
                  {activeReportPdf.results.map((par, idx) => (
                    <div key={idx} className="grid grid-cols-12 text-xs items-center py-2 border-b last:border-b-0 px-2 hover:bg-neutral-50">
                      <span className="col-span-4 font-semibold text-neutral-800">{par.parameter}</span>
                      <span className="col-span-3 text-right font-extrabold text-neutral-900">
                        {par.value}
                        {par.status !== 'Normal' && (
                          <span className={`text-[10px] ml-1.5 font-bold uppercase py-0.5 px-1.5 rounded ${
                            par.status === 'High' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-900'
                          }`}>{par.status}</span>
                        )}
                      </span>
                      <span className="col-span-2 text-center font-mono text-[10px] text-neutral-500">{par.unit || '-'}</span>
                      <span className="col-span-3 text-right text-neutral-600 font-mono text-[10px]">{par.referenceRange}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* PDF Verification Block */}
              <div className="flex flex-col md:flex-row items-center justify-between border-t pt-4 gap-4 bg-orange-50/20 p-4 rounded-lg border">
                <div className="text-center md:text-left space-y-1.5">
                  <div className="text-xs text-neutral-500 font-medium">Verified Pathology Signature & Seal:</div>
                  <div className="text-xs font-bold font-mono text-[#00A651]">✔ {activeReportPdf.validatorName || 'Dr. Manoj Kapoor (M.D. Pathology)'}</div>
                  <div className="text-[10px] text-neutral-400">Chief Pathology Consultant Lic. No 49302-IN</div>
                </div>
                <div className="flex items-center gap-3 bg-white p-2.5 rounded-lg border shadow-xs select-none">
                  <div className="bg-neutral-900 p-2 block text-white text-[9px] font-mono select-all">
                    QR SECURE SCAN<br />
                    RP-8001.VERIFY
                  </div>
                  <div className="text-[10px] text-neutral-500 font-mono tracking-tighter leading-tight max-w-[120px]">
                    Scan QR with mobile camera to test cryptographically signed laboratory records
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center mt-6">
              <span className="text-xs text-[#00A651] font-semibold flex items-center gap-1">
                ✔ Completed & Validated HIPAA Compliant Medical Document
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-[#00A651] hover:bg-green-700 text-white font-semibold text-xs py-2 px-4 rounded-xl flex items-center gap-2"
              >
                <Download className="h-3 w-3" /> Print Clinical Laboratory Sheet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
