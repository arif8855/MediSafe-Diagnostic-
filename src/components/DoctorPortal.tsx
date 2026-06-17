import React, { useState } from 'react';
import { Clipboard, List, PlusCircle, Trash, CheckSquare, ShieldCheck, HeartPulse, User, Calendar, Clock, Edit, Save } from 'lucide-react';
import { Appointment, Patient, Prescription } from '../types';

interface DoctorPortalProps {
  dbState: {
    patients: Patient[];
    appointments: Appointment[];
    reports: any[];
    prescriptions: Prescription[];
  };
  triggerRefresh: () => void;
}

export const DoctorPortal: React.FC<DoctorPortalProps> = ({ dbState, triggerRefresh }) => {
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string>('');
  const [consultNotes, setConsultNotes] = useState('');
  
  // Custom prescription medication compiler
  const [meds, setMeds] = useState<{ name: string; dosage: string; frequency: string; duration: string }[]>([]);
  const [newMedName, setNewMedName] = useState('Paracetamol');
  const [newMedDosage, setNewMedDosage] = useState('650mg');
  const [newMedFreq, setNewMedFreq] = useState('Once daily after lunch');
  const [newMedDur, setNewMedDur] = useState('5 Days');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signSeal, setSignSeal] = useState('Dr. Anita Deshmukh - MD, General Medicine - Reg 45392B');

  const activeAppt = dbState.appointments.find((a) => a.id === selectedAppointmentId);

  // Edit Appointment states
  const [isEditingAppointment, setIsEditingAppointment] = useState(false);
  const [editDocName, setEditDocName] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editNotes, setEditNotes] = useState('');

  React.useEffect(() => {
    if (activeAppt) {
      setEditDocName(activeAppt.doctorName);
      setEditDate(activeAppt.date);
      setEditTime(activeAppt.time);
      setEditNotes(activeAppt.notes);
    }
  }, [activeAppt, isEditingAppointment]);

  const handleSaveAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAppt) return;
    try {
      const res = await fetch(`/api/state/appointments/${activeAppt.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doctorName: editDocName,
          date: editDate,
          time: editTime,
          notes: editNotes,
        }),
      });
      if (res.ok) {
        setIsEditingAppointment(false);
        triggerRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Auto pick first scheduled appointment
  React.useEffect(() => {
    const pending = dbState.appointments.filter((a) => a.status === 'Scheduled');
    if (pending.length > 0 && !selectedAppointmentId) {
      setSelectedAppointmentId(pending[0].id);
    }
  }, [dbState, selectedAppointmentId]);

  const addMedicationToPrescription = () => {
    setMeds([...meds, {
      name: newMedName,
      dosage: newMedDosage,
      frequency: newMedFreq,
      duration: newMedDur,
    }]);
    setNewMedName('');
    setNewMedDosage('500mg');
  };

  const removeMedFromPrescription = (idx: number) => {
    setMeds(meds.filter((_, i) => i !== idx));
  };

  const handlePostConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppointmentId) return;
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/state/appointments/${selectedAppointmentId}/consult`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consultationNotes: consultNotes,
          medications: meds,
          doctorSignature: signSeal,
        }),
      });

      if (res.ok) {
        setConsultNotes('');
        setMeds([]);
        setSelectedAppointmentId('');
        triggerRefresh();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const pendingAppointments = dbState.appointments.filter((a) => a.status === 'Scheduled');
  const finishedAppointments = dbState.appointments.filter((a) => a.status === 'Completed');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="doctor-portal-view">
      {/* LEFT: APPOINTMENTS LEDGER */}
      <div className="lg:col-span-4 space-y-6">
        <div className="card-polished p-6">
          <h4 className="font-bold text-neutral-850 text-sm tracking-widest uppercase mb-3 flex items-center gap-2">
            <List className="h-4 w-4 text-[#FF6B00]" /> Scheduled Patient Visits
          </h4>
          {pendingAppointments.length === 0 ? (
            <div className="text-xs text-neutral-500 text-center py-6 bg-neutral-50 rounded-xl">
              No pending scheduled patient consultations matching current session hours.
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingAppointments.map((appt) => (
                <div
                  key={appt.id}
                  onClick={() => setSelectedAppointmentId(appt.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition text-xs ${
                    selectedAppointmentId === appt.id
                      ? 'border-[#FF6B00] bg-orange-50/50 shadow-xs'
                      : 'border-neutral-100 hover:bg-neutral-50 bg-white'
                  }`}
                >
                  <div className="flex justify-between font-bold text-neutral-900">
                    <span>{appt.patientName}</span>
                    <span className="text-[#FF6B00] font-mono">{appt.time}</span>
                  </div>
                  <div className="font-semibold text-neutral-500 mt-0.5">{appt.doctorName}</div>
                  <div className="italic text-neutral-400 mt-1.5 line-clamp-1">"{appt.notes}"</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* COMPLETED CONSULTATIONS STAT */}
        <div className="card-polished p-6">
          <h4 className="font-bold text-neutral-850 text-sm tracking-widest uppercase mb-3 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#00A651]" /> Completed Sessions ({finishedAppointments.length})
          </h4>
          <div className="space-y-2 text-xs">
            {finishedAppointments.map((appt) => (
              <div key={appt.id} className="p-3 bg-neutral-100 rounded-xl border border-neutral-200 flex justify-between items-center">
                <div>
                  <span className="font-bold text-neutral-700">{appt.patientName}</span>
                  <p className="text-[10px] text-neutral-500">{appt.date} • {appt.time}</p>
                </div>
                <span className="text-emerald-700 font-extrabold text-[10px] uppercase tracking-wide">✔ Completed</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT: MEDICAL ANALYSIS & PRESCRIPTION BUILDER */}
      <div className="lg:col-span-8 card-polished p-6">
        {activeAppt ? (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4 gap-3">
              <div className="flex items-center gap-2.5">
                <HeartPulse className="h-6 w-6 text-brand-orange" />
                <div>
                  <h3 className="font-extrabold text-neutral-900 text-base">Clinician Form: {activeAppt.patientName}</h3>
                  <p className="text-xs text-neutral-500">ID: {activeAppt.patientId} • Age: {dbState.patients.find((p) => p.id === activeAppt.patientId)?.age || 35} Yrs • Doctor: {activeAppt.doctorName} • Appointment: {activeAppt.time}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingAppointment(!isEditingAppointment)}
                  className="text-xs text-brand-orange hover:opacity-85 font-bold flex items-center gap-1 py-1 px-2.5 rounded-lg border border-neutral-200 transition bg-white"
                >
                  {isEditingAppointment ? 'Go Select Consult' : (
                    <>
                      <Edit className="h-3 w-3" /> Reschedule Visit
                    </>
                  )}
                </button>
                <span className="bg-amber-100 text-amber-800 font-bold px-2.5 py-1 rounded text-[10px] uppercase tracking-wider">Consulting Active</span>
              </div>
            </div>

            {isEditingAppointment ? (
              <form onSubmit={handleSaveAppointment} className="space-y-4 text-xs animate-in fade-in duration-150">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block mb-1 font-bold text-neutral-600">Prescribing Clinician Name</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-neutral-250 rounded-lg text-xs"
                      value={editDocName}
                      onChange={(e) => setEditDocName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block mb-1 font-bold text-neutral-600">Appointment Date Slot</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-neutral-250 rounded-lg text-xs"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      placeholder="e.g. 2026-06-18"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block mb-1 font-bold text-neutral-600">Daily Hour Coordinate</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-neutral-250 rounded-lg text-xs"
                      value={editTime}
                      onChange={(e) => setEditTime(e.target.value)}
                      placeholder="e.g. 10:30 AM"
                      required
                    />
                  </div>
                  <div>
                    <label className="block mb-1 font-bold text-neutral-600">Consultation Notes / Major Complaint</label>
                    <input
                      type="text"
                      className="w-full p-2 border border-neutral-250 rounded-lg text-xs"
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="bg-neutral-950 text-white text-xs font-bold py-2 px-5 rounded-xl flex items-center gap-1.5 hover:bg-neutral-800 transition"
                  >
                    <Save className="h-3.5 w-3.5" /> Save Visit Configuration
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handlePostConsultation} className="space-y-6">
                {/* Diagnostics consultation notes */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-700 block">Symptomatic Review & Patient Observations:</label>
                  <textarea
                    value={consultNotes}
                    onChange={(e) => setConsultNotes(e.target.value)}
                    rows={3}
                    required
                    placeholder="Patient complains of muscle weakness, fatigue levels, or physical exhaustion. Fasting blood sugar or Thyroid screen highly advised to measure hormonal baseline levels."
                    className="w-full border border-neutral-200 rounded-xl text-xs p-3.5 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>

            {/* Interactive Prescription Composer */}
            <div className="space-y-4">
              <label className="text-xs font-bold text-neutral-700 block">Digital Prescriptions (Medication Index):</label>

              {meds.length > 0 && (
                <div className="border border-neutral-200/60 rounded-xl overflow-hidden bg-neutral-50 divide-y divide-neutral-100">
                  {meds.map((med, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 text-xs">
                      <div>
                        <span className="font-extrabold text-neutral-800">{med.name}</span>
                        <span className="text-neutral-500 ml-1.5">({med.dosage})</span>
                        <div className="text-[10px] text-neutral-600 font-semibold">{med.frequency} • {med.duration}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeMedFromPrescription(idx)}
                        className="p-1 px-2.5 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 font-medium tracking-tight"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Medication inputs form */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-neutral-50 p-4 rounded-xl border border-neutral-200/60">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-600 uppercase">Drug / Salt Name:</label>
                  <input
                    type="text"
                    value={newMedName}
                    onChange={(e) => setNewMedName(e.target.value)}
                    placeholder="e.g. Levothyroxine"
                    className="w-full bg-white border border-neutral-200 rounded p-1.5 text-xs focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-600 uppercase">Dosage Profile:</label>
                  <input
                    type="text"
                    value={newMedDosage}
                    onChange={(e) => setNewMedDosage(e.target.value)}
                    placeholder="e.g. 50 mcg"
                    className="w-full bg-white border border-neutral-200 rounded p-1.5 text-xs focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-600 uppercase">Administration Frequency:</label>
                  <input
                    type="text"
                    value={newMedFreq}
                    onChange={(e) => setNewMedFreq(e.target.value)}
                    placeholder="Once daily empty stomach"
                    className="w-full bg-white border border-neutral-200 rounded p-1.5 text-xs focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div className="space-y-1 flex flex-col justify-between">
                  <label className="text-[10px] font-bold text-neutral-600 uppercase">Duration:</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newMedDur}
                      onChange={(e) => setNewMedDur(e.target.value)}
                      className="w-16 bg-white border border-neutral-200 rounded p-1.5 text-xs text-center focus:ring-1 focus:ring-orange-500"
                    />
                    <button
                      type="button"
                      onClick={addMedicationToPrescription}
                      disabled={!newMedName}
                      className="flex-1 bg-[#00A651] hover:bg-green-700 text-white font-bold text-[10px] rounded flex items-center justify-center p-1.5 transition disabled:opacity-50"
                    >
                      Add Rx
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Seal & Signature credentials */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">Licensing Doctor Signature Seal:</label>
              <input
                type="text"
                value={signSeal}
                onChange={(e) => setSignSeal(e.target.value)}
                required
                className="w-full border border-neutral-200 rounded-xl text-xs p-3 focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono text-neutral-800"
              />
            </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#FF6B00] hover:bg-orange-600 text-white py-3 px-4 rounded-xl text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 transition disabled:opacity-50"
                >
                  Confirm Clinical Conclusion & Issue Signed Prescription
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <Clipboard className="h-12 w-12 text-neutral-300 animate-bounce" />
            <div className="space-y-1">
              <h4 className="font-extrabold text-neutral-800 text-base">Select Scheduled Visite</h4>
              <p className="text-sm text-neutral-500 max-w-sm">Pick a scheduled patient appointment from the left-side index panel to write consultations and issue prescriptions.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
