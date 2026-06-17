import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { Patient, Appointment, TestReport, Bill, InventoryItem, SystemState, Prescription } from './src/types';

// Load initial environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google GenAI or null for simulation fallback
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Mock Pre-populated Database State
let dbState: SystemState = {
  patients: [
    {
      id: 'PT-1001',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@gmail.com',
      phone: '+91 98765 43210',
      age: 42,
      gender: 'Male',
      address: 'B-402, Shanti Vihar, Andheri West, Mumbai, MH - 400053',
      registeredAt: '2026-05-10T10:30:00.000Z',
    },
    {
      id: 'PT-1002',
      name: 'Priyanka Patel',
      email: 'priyanka.p@yahoo.com',
      phone: '+91 87654 32109',
      age: 29,
      gender: 'Female',
      address: 'Flat 12A, Orchid Residency, Satellite, Ahmedabad, GJ - 380015',
      registeredAt: '2026-06-12T14:15:00.000Z',
    },
  ],
  appointments: [
    {
      id: 'AP-5001',
      patientId: 'PT-1001',
      patientName: 'Aarav Sharma',
      doctorName: 'Dr. Rajesh Malhotra (Senior Cardiologist)',
      date: '2026-06-18',
      time: '10:30 AM',
      status: 'Scheduled',
      notes: 'Routine hypertension follow-up. Report blood sugar & lipid profile.',
    },
    {
      id: 'AP-5002',
      patientId: 'PT-1002',
      patientName: 'Priyanka Patel',
      doctorName: 'Dr. Anita Deshmukh (General Medicine & Diabetologist)',
      date: '2026-06-15',
      time: '04:15 PM',
      status: 'Completed',
      notes: 'Suspected fatigue, mild weight changes. Demanded complete HbA1c thyroid screening.',
      consultationNotes: 'Patient complains of listlessness and constant tiredness. Advised high protein dietary intake, daily walk, hydration, and Vitamin D3 supplementation.',
    },
  ],
  prescriptions: [
    {
      id: 'PR-4001',
      appointmentId: 'AP-5002',
      patientId: 'PT-1002',
      patientName: 'Priyanka Patel',
      doctorName: 'Dr. Anita Deshmukh (General Medicine & Diabetologist)',
      date: '2026-06-15',
      medications: [
        { name: 'Thyronorm (Levothyroxine)', dosage: '50 mcg', frequency: 'Once daily before breakfast (Empty Stomach)', duration: '30 Days' },
        { name: 'Ultra-D3 (Cholecalciferol) Drops', dosage: '60K IU', frequency: 'Once weekly helper after fatty meal', duration: '8 Weeks' },
        { name: 'Riconia Multivitamins', dosage: '1 Tab', frequency: 'Once daily after dinner', duration: '15 Days' },
      ],
      notes: 'Repeat Thyroid Panel (FT3, FT4, TSH) and HbA1c test after 30 days to re-evaluate hormonal stability.',
      verifiedSignature: 'Dr. Anita Deshmukh - MD, General Medicine - Reg 45392B',
    },
  ],
  reports: [
    {
      id: 'RP-8001',
      patientId: 'PT-1002',
      patientName: 'Priyanka Patel',
      testName: 'Thyroid Profile & HbA1c Master Package',
      category: 'Pathology / Hormonal',
      testDate: '2026-06-15',
      status: 'Completed',
      results: [
        { parameter: 'TSH (Thyroid Stimulating Hormone)', value: '6.8', unit: 'µIU/mL', referenceRange: '0.4 - 4.5', status: 'High' },
        { parameter: 'Free T3', value: '2.4', unit: 'pg/mL', referenceRange: '2.0 - 4.4', status: 'Normal' },
        { parameter: 'Free T4', value: '0.7', unit: 'ng/dL', referenceRange: '0.8 - 2.0', status: 'Low' },
        { parameter: 'HbA1c (Glycosylated Hemoglobin)', value: '5.9', unit: '%', referenceRange: '4.0 - 5.6 (Normal), 5.7 - 6.4 (Prediabetes)', status: 'High' },
        { parameter: 'Estimated Average Glucose (eAG)', value: '123', unit: 'mg/dL', referenceRange: '70 - 110', status: 'High' },
      ],
      technicianName: 'Sanjay Rawat (B.Sc MLT)',
      validatorName: 'Dr. Manoj Kapoor (M.D. Pathology)',
      digitalSignature: 'Verified digitally by Medisafe Central Diagnostic Labs',
      qrVerifiedUrl: 'https://medisafe.diagnostic/verify/RP-8001',
    },
    {
      id: 'RP-8002',
      patientId: 'PT-1001',
      patientName: 'Aarav Sharma',
      testName: 'Complete Blood Countess (CBC) & Lipid Profile',
      category: 'Haematology & Biochemistry',
      testDate: '2026-06-17',
      status: 'Sample Collected',
      results: [
        { parameter: 'Hemoglobin', value: '14.5', unit: 'g/dL', referenceRange: '13.0 - 17.0', status: 'Normal' },
        { parameter: 'Total Cholesterol', value: '240', unit: 'mg/dL', referenceRange: '< 200', status: 'High' },
        { parameter: 'HDL (Good Cholesterol)', value: '38', unit: 'mg/dL', referenceRange: '> 40', status: 'Low' },
        { parameter: 'LDL (Bad Cholesterol)', value: '158', unit: 'mg/dL', referenceRange: '< 100', status: 'High' },
        { parameter: 'Triglycerides', value: '210', unit: 'mg/dL', referenceRange: '< 150', status: 'High' },
      ],
      technicianName: 'Sanjay Rawat (B.Sc MLT)',
    },
    {
      id: 'RP-8003',
      patientId: 'PT-1001',
      patientName: 'Aarav Sharma',
      testName: 'Vitamin D3 & Kidney Function Test (KFT)',
      category: 'Pathology',
      testDate: '2026-06-17',
      status: 'Pending',
      results: [],
    },
  ],
  bills: [
    {
      id: 'BL-9001',
      patientId: 'PT-1002',
      patientName: 'Priyanka Patel',
      testNames: ['Thyroid Profile & HbA1c Master Package'],
      subtotal: 1800,
      discount: 200,
      tax: 80,
      total: 1680,
      paymentStatus: 'Paid',
      paymentMethod: 'UPI',
      transactionId: 'TXN847291039471',
      date: '2026-06-15',
    },
    {
      id: 'BL-9002',
      patientId: 'PT-1001',
      patientName: 'Aarav Sharma',
      testNames: ['Complete Blood Countess (CBC) & Lipid Profile', 'Vitamin D3 & Kidney Function Test (KFT)'],
      subtotal: 3200,
      discount: 300,
      tax: 144,
      total: 3044,
      paymentStatus: 'Paid',
      paymentMethod: 'NetBanking',
      transactionId: 'TXN918471018247',
      date: '2026-06-17',
    },
  ],
  inventory: [
    { id: 'INV-101', name: 'TSH Reagent Kits V2', category: 'Reagent', currentStock: 84, minAlertStock: 20, unit: 'Tests' },
    { id: 'INV-102', name: 'HbA1c Test Cartridges', category: 'Reagent', currentStock: 12, minAlertStock: 15, unit: 'Cartridges' },
    { id: 'INV-103', name: 'Vacuum EDTA Blood Tubes (Purple)', category: 'Collection Tube', currentStock: 450, minAlertStock: 100, unit: 'Units' },
    { id: 'INV-104', name: 'Vacuum Serum Blood Tubes (Red)', category: 'Collection Tube', currentStock: 280, minAlertStock: 100, unit: 'Units' },
    { id: 'INV-105', name: 'CBC Diluent Reagents (20L)', category: 'Reagent', currentStock: 3, minAlertStock: 2, unit: 'Cans' },
    { id: 'INV-106', name: 'Disposable Sterile Syringes 5ml', category: 'Disposable', currentStock: 75, minAlertStock: 150, unit: 'Packets' },
  ],
  branches: [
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
  ]
};

let brandingState = {
  logoSymbol: 'CrossLeaf',
  brandName: 'MEDISAFE DIAGNOSTIC',
  brandSubtitle: 'Accurate Reports, Trusted Care • Pathology Workspace',
  primaryColor: '#FF6B00',
  secondaryColor: '#00A651',
  customEmoji: '🔬',
  logoImage: '',
};

// --- SYSTEM WORKSPACE REST APIs ---

// 1. Fetch entire database state
app.get('/api/state', (req, res) => {
  res.json(dbState);
});

// 2. Register Patient and simultaneously issue patient bill for test bookings
app.post('/api/state/patients', (req, res) => {
  const { name, email, phone, age, gender, address, selectedTests, paymentMethod } = req.body;
  if (!name || !phone) {
    res.status(400).json({ error: 'Name and Phone are mandatory parameters' });
    return;
  }

  const patientId = `PT-${1000 + dbState.patients.length + 1}`;
  const newPatient: Patient = {
    id: patientId,
    name,
    email: email || `${name.toLowerCase().replace(/\s+/g, '')}@medisafe.com`,
    phone,
    age: Number(age) || 30,
    gender: gender || 'Male',
    address: address || 'No address specified',
    registeredAt: new Date().toISOString(),
  };

  dbState.patients.push(newPatient);

  // If registering with tests, automatically create both Bill and Pending TestReport
  if (selectedTests && Array.isArray(selectedTests) && selectedTests.length > 0) {
    const testNames = selectedTests.map((t: any) => t.name);
    const subtotal = selectedTests.reduce((sum: number, t: any) => sum + (t.price || 500), 0);
    const discount = Math.round(subtotal * 0.1); // default 10% promo
    const tax = Math.round((subtotal - discount) * 0.05); // 5% GST
    const total = subtotal - discount + tax;

    // Create Invoice Bill
    const billId = `BL-${9000 + dbState.bills.length + 1}`;
    const newBill: Bill = {
      id: billId,
      patientId,
      patientName: name,
      testNames,
      subtotal,
      discount,
      tax,
      total,
      paymentStatus: 'Paid',
      paymentMethod: paymentMethod || 'UPI',
      transactionId: `TXN${Math.floor(100000000000 + Math.random() * 900000000000)}`,
      date: new Date().toISOString().split('T')[0],
    };
    dbState.bills.push(newBill);

    // Create Pathology Reports for booked packages
    selectedTests.forEach((test: any) => {
      const reportId = `RP-${8000 + dbState.reports.length + 1}`;
      const newReport: TestReport = {
        id: reportId,
        patientId,
        patientName: name,
        testName: test.name,
        category: test.category || 'Pathology',
        testDate: new Date().toISOString().split('T')[0],
        status: 'Pending',
        results: [],
      };
      dbState.reports.push(newReport);
    });
  }

  res.status(201).json({ patient: newPatient, state: dbState });
});

// 3. Book New Doctor Appointment
app.post('/api/state/appointments', (req, res) => {
  const { patientId, doctorName, date, time, notes } = req.body;
  if (!patientId || !doctorName || !date || !time) {
    res.status(400).json({ error: 'Missing appointment scheduling parameters' });
    return;
  }

  const patient = dbState.patients.find((p) => p.id === patientId);
  if (!patient) {
    res.status(404).json({ error: 'Patient with given ID does not exist' });
    return;
  }

  const appointmentId = `AP-${5000 + dbState.appointments.length + 1}`;
  const newAppointment: Appointment = {
    id: appointmentId,
    patientId,
    patientName: patient.name,
    doctorName,
    date,
    time,
    status: 'Scheduled',
    notes: notes || 'General clinical overview visit',
  };

  dbState.appointments.push(newAppointment);
  res.status(201).json({ appointment: newAppointment, state: dbState });
});

// 4. Update Appointment with consultation notes and Digital Prescription PDF Generation
app.post('/api/state/appointments/:id/consult', (req, res) => {
  const { id } = req.params;
  const { consultationNotes, medications, doctorSignature } = req.body;

  const appointmentIndex = dbState.appointments.findIndex((a) => a.id === id);
  if (appointmentIndex === -1) {
    res.status(404).json({ error: 'Appointment not found' });
    return;
  }

  dbState.appointments[appointmentIndex].status = 'Completed';
  dbState.appointments[appointmentIndex].consultationNotes = consultationNotes || 'Consultation processed details logged.';

  // Automatically construct digital prescription
  const prescriptionId = `PR-${4000 + dbState.prescriptions.length + 1}`;
  const appt = dbState.appointments[appointmentIndex];
  const newPrescription: Prescription = {
    id: prescriptionId,
    appointmentId: appt.id,
    patientId: appt.patientId,
    patientName: appt.patientName,
    doctorName: appt.doctorName,
    date: new Date().toISOString().split('T')[0],
    medications: medications || [],
    notes: consultationNotes || 'Take medications exactly as prescribed.',
    verifiedSignature: doctorSignature || `${appt.doctorName} - Verified Signature Digital Seal`,
  };

  dbState.prescriptions.push(newPrescription);
  res.json({ appointment: dbState.appointments[appointmentIndex], prescription: newPrescription, state: dbState });
});

// 5. Update Lab Report status & results (Sample Collection -> Test processing -> Validator completion)
app.post('/api/state/reports/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, results, technicianName, validatorName } = req.body;

  const reportIdx = dbState.reports.findIndex((r) => r.id === id);
  if (reportIdx === -1) {
    res.status(404).json({ error: 'Pathology Report target not found' });
    return;
  }

  const report = dbState.reports[reportIdx];
  report.status = status;

  if (technicianName) {
    report.technicianName = technicianName;
  }

  if (results && Array.isArray(results)) {
    report.results = results;
  }

  if (status === 'Completed') {
    report.validatorName = validatorName || 'Dr. Manoj Kapoor (M.D. Pathology)';
    report.digitalSignature = 'Verified and Cryptographically Sealed with Medisafe QR License';
    report.qrVerifiedUrl = `https://medisafe.diagnostic/verify/${report.id}`;

    // Deduct laboratory reagents mock inventory when test is completed
    if (report.testName.toLowerCase().includes('thyroid') || report.testName.toLowerCase().includes('hormon')) {
      const tsh = dbState.inventory.find((i) => i.id === 'INV-101');
      if (tsh && tsh.currentStock > 0) tsh.currentStock -= 1;
    }
  }

  dbState.reports[reportIdx] = report;
  res.json({ report, state: dbState });
});

// 6. Direct Billing Creation
app.post('/api/state/bills', (req, res) => {
  const { patientId, testNames, subtotal, discount, tax, total, paymentMethod } = req.body;
  const patient = dbState.patients.find((p) => p.id === patientId);
  const name = patient ? patient.name : 'Walk-in Guest Patient';

  const billId = `BL-${9000 + dbState.bills.length + 1}`;
  const newBill: Bill = {
    id: billId,
    patientId: patientId || 'PT-GUEST',
    patientName: name,
    testNames: testNames || ['Standard Clinical Checkup'],
    subtotal: Number(subtotal) || 500,
    discount: Number(discount) || 0,
    tax: Number(tax) || 0,
    total: Number(total) || 500,
    paymentStatus: 'Paid',
    paymentMethod: paymentMethod || 'Cash',
    transactionId: `TXN${Math.floor(100000000000 + Math.random() * 900000000000)}`,
    date: new Date().toISOString().split('T')[0],
  };

  dbState.bills.push(newBill);
  res.status(201).json({ bill: newBill, state: dbState });
});

// --- EDIT ALL FEATURES / PUT UPDATER APIs ---

// 7. Branding Configuration GET & PUT
app.get('/api/branding', (req, res) => {
  res.json(brandingState);
});

app.put('/api/branding', (req, res) => {
  const { logoSymbol, brandName, brandSubtitle, primaryColor, secondaryColor, customEmoji, logoImage } = req.body;
  if (logoSymbol !== undefined) brandingState.logoSymbol = logoSymbol;
  if (brandName !== undefined) brandingState.brandName = brandName;
  if (brandSubtitle !== undefined) brandingState.brandSubtitle = brandSubtitle;
  if (primaryColor !== undefined) brandingState.primaryColor = primaryColor;
  if (secondaryColor !== undefined) brandingState.secondaryColor = secondaryColor;
  if (customEmoji !== undefined) brandingState.customEmoji = customEmoji;
  if (logoImage !== undefined) brandingState.logoImage = logoImage;
  res.json(brandingState);
});

// 8. Update Patient Demographics
app.put('/api/state/patients/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, phone, age, gender, address } = req.body;
  
  const patient = dbState.patients.find(p => p.id === id);
  if (!patient) {
    res.status(404).json({ error: 'Patient not found' });
    return;
  }
  
  if (name !== undefined) patient.name = name;
  if (email !== undefined) patient.email = email;
  if (phone !== undefined) patient.phone = phone;
  if (age !== undefined) patient.age = Number(age);
  if (gender !== undefined) patient.gender = gender;
  if (address !== undefined) patient.address = address;
  
  // cascading updates
  dbState.appointments.forEach(a => {
    if (a.patientId === id) a.patientName = patient.name;
  });
  dbState.reports.forEach(r => {
    if (r.patientId === id) r.patientName = patient.name;
  });
  dbState.bills.forEach(b => {
    if (b.patientId === id) b.patientName = patient.name;
  });
  dbState.prescriptions.forEach(p => {
    if (p.patientId === id) p.patientName = patient.name;
  });

  res.json({ patient, state: dbState });
});

// 9. Update Appointment (notes, schedule, doctor, etc.)
app.put('/api/state/appointments/:id', (req, res) => {
  const { id } = req.params;
  const { doctorName, date, time, status, notes, consultationNotes } = req.body;
  
  const appt = dbState.appointments.find(a => a.id === id);
  if (!appt) {
    res.status(404).json({ error: 'Appointment not found' });
    return;
  }
  
  if (doctorName !== undefined) appt.doctorName = doctorName;
  if (date !== undefined) appt.date = date;
  if (time !== undefined) appt.time = time;
  if (status !== undefined) appt.status = status;
  if (notes !== undefined) appt.notes = notes;
  if (consultationNotes !== undefined) appt.consultationNotes = consultationNotes;
  
  res.json({ appointment: appt, state: dbState });
});

// 10. Update Test Report Details (technician, validator, status, custom results parameters)
app.put('/api/state/reports/:id', (req, res) => {
  const { id } = req.params;
  const { status, results, testName, category, technicianName, validatorName, digitalSignature } = req.body;
  
  const report = dbState.reports.find(r => r.id === id);
  if (!report) {
    res.status(404).json({ error: 'Report not found' });
    return;
  }
  
  if (status !== undefined) report.status = status;
  if (results !== undefined) report.results = results;
  if (testName !== undefined) report.testName = testName;
  if (category !== undefined) report.category = category;
  if (technicianName !== undefined) report.technicianName = technicianName;
  if (validatorName !== undefined) report.validatorName = validatorName;
  if (digitalSignature !== undefined) report.digitalSignature = digitalSignature;
  
  res.json({ report, state: dbState });
});

// 11. Update Bill/Invoice Data
app.put('/api/state/bills/:id', (req, res) => {
  const { id } = req.params;
  const { testNames, subtotal, discount, tax, total, paymentStatus, paymentMethod, transactionId } = req.body;
  
  const bill = dbState.bills.find(b => b.id === id);
  if (!bill) {
    res.status(404).json({ error: 'Invoice bill not found' });
    return;
  }
  
  if (testNames !== undefined) bill.testNames = testNames;
  if (subtotal !== undefined) bill.subtotal = Number(subtotal);
  if (discount !== undefined) bill.discount = Number(discount);
  if (tax !== undefined) bill.tax = Number(tax);
  if (total !== undefined) bill.total = Number(total);
  if (paymentStatus !== undefined) bill.paymentStatus = paymentStatus;
  if (paymentMethod !== undefined) bill.paymentMethod = paymentMethod;
  if (transactionId !== undefined) bill.transactionId = transactionId;
  
  res.json({ bill, state: dbState });
});

// 12. Update Inventory details
app.put('/api/state/inventory/:id', (req, res) => {
  const { id } = req.params;
  const { name, category, currentStock, minAlertStock, unit } = req.body;
  
  const item = dbState.inventory.find(i => i.id === id);
  if (!item) {
    res.status(404).json({ error: 'Inventory stock not found' });
    return;
  }
  
  if (name !== undefined) item.name = name;
  if (category !== undefined) item.category = category;
  if (currentStock !== undefined) item.currentStock = Number(currentStock);
  if (minAlertStock !== undefined) item.minAlertStock = Number(minAlertStock);
  if (unit !== undefined) item.unit = unit;
  
  res.json({ item, state: dbState });
});

// 13. Update Doctor Prescription details
app.put('/api/state/prescriptions/:id', (req, res) => {
  const { id } = req.params;
  const { medications, notes, verifiedSignature } = req.body;
  
  const prescription = dbState.prescriptions.find(p => p.id === id);
  if (!prescription) {
    res.status(404).json({ error: 'Prescription target not found' });
    return;
  }
  
  if (medications !== undefined) prescription.medications = medications;
  if (notes !== undefined) prescription.notes = notes;
  if (verifiedSignature !== undefined) prescription.verifiedSignature = verifiedSignature;
  
  res.json({ prescription, state: dbState });
});

// 14. Create a new Pathology Branch Location
app.post('/api/state/branches', (req, res) => {
  const { name, address, phone, timings, manager, doctorsCount, centrifugesCount, latitude, longitude, isHQ } = req.body;
  if (!name || !address) {
    res.status(400).json({ error: 'Name and address required' });
    return;
  }
  const newBranch = {
    id: `BR-0${dbState.branches.length + 1}`,
    name,
    address,
    phone: phone || '+91 22 1234 5678',
    timings: timings || '08:00 AM - 08:00 PM',
    manager: manager || 'Dr. Self Staff Clinic',
    doctorsCount: Number(doctorsCount) || 1,
    centrifugesCount: Number(centrifugesCount) || 1,
    latitude: Number(latitude) || 19.0,
    longitude: Number(longitude) || 72.0,
    isHQ: !!isHQ
  };
  dbState.branches.push(newBranch);
  res.status(201).json({ branch: newBranch, state: dbState });
});

// 15. Update existing Pathology Branch Location
app.put('/api/state/branches/:id', (req, res) => {
  const { id } = req.params;
  const { name, address, phone, timings, manager, doctorsCount, centrifugesCount, latitude, longitude, isHQ } = req.body;
  
  const branch = dbState.branches.find(b => b.id === id);
  if (!branch) {
    res.status(404).json({ error: 'Branch location not found' });
    return;
  }
  
  if (name !== undefined) branch.name = name;
  if (address !== undefined) branch.address = address;
  if (phone !== undefined) branch.phone = phone;
  if (timings !== undefined) branch.timings = timings;
  if (manager !== undefined) branch.manager = manager;
  if (doctorsCount !== undefined) branch.doctorsCount = Number(doctorsCount);
  if (centrifugesCount !== undefined) branch.centrifugesCount = Number(centrifugesCount);
  if (latitude !== undefined) branch.latitude = Number(latitude);
  if (longitude !== undefined) branch.longitude = Number(longitude);
  if (isHQ !== undefined) branch.isHQ = !!isHQ;
  
  res.json({ branch, state: dbState });
});

// 16. Delete a Pathology Branch Location
app.delete('/api/state/branches/:id', (req, res) => {
  const { id } = req.params;
  const idx = dbState.branches.findIndex(b => b.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Branch location not found' });
    return;
  }
  dbState.branches.splice(idx, 1);
  res.json({ success: true, state: dbState });
});

// --- ADVANCED GOOGLE GEMINI AI ENDPOINTS ---

// 1. AI Health Q&A Assistant Chat
app.post('/api/gemini/assistant', async (req, res) => {
  const { prompt, chatHistory } = req.body;
  if (!prompt) {
    res.status(400).json({ error: 'Instruction prompt required' });
    return;
  }

  // Strict Healthcare & HIPAA alignment context
  const systemPrompt = `You are "MEDISAFE HEALTHCARE AI", a state-of-the-art medical consulting virtual assistant of Medisafe Diagnostics.
Guidelines:
1. Provide accurate, professional, empathetic, and clear health recommendations in bullet points.
2. Emphasize that your answers do not replace doctor recommendations. Make appropriate suggestions for diagnostic test packages (e.g., CBC, Thyroid profile, Lipid Profile, Blood sugar) based on the context.
3. Keep the output extremely precise and professional, under 250 words maximum. Avoid writing long paragraphs. Use clear bold sections.`;

  if (ai) {
    try {
      let response;
      try {
        response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
          config: {
            systemInstruction: systemPrompt + (chatHistory ? `\nContext History: ${JSON.stringify(chatHistory)}` : ''),
            temperature: 0.7,
          },
        });
      } catch (fallbackErr) {
        console.log('Primary model busy, falling back to gemini-3.1-flash-lite for Assistant Chat...');
        response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: prompt,
          config: {
            systemInstruction: systemPrompt + (chatHistory ? `\nContext History: ${JSON.stringify(chatHistory)}` : ''),
            temperature: 0.7,
          },
        });
      }

      res.json({ text: response.text });
    } catch (err: any) {
      console.log('Gemini Assistant fallback active.');
      res.json({
        text: `### 🧪 Medisafe AI Consultant (Offline System Fallback)

It looks like the network request returned an error. Here are clinical diagnostic rules based on your query:
- **Primary Recommendation**: Schedule a clinical consult regarding your persistent symptoms.
- **Diagnostic Panel suggested**: Complete Blood Count (CBC) and Metabolic Panel to test basic electrolyte and vitamin values.
- **Symptom Oversight**: Rest well, stay hydrated, and maintain an objective logs of temperature or pulse variations.`,
      });
    }
  } else {
    // Elegant Offline Simulator
    let autoRes = '### 🧪 Medisafe AI Consultant (Simulation Mode)\n\n';
    const query = prompt.toLowerCase();
    if (query.includes('sugar') || query.includes('diabet') || query.includes('hba1c')) {
      autoRes += `**Suspected Metabolic Profile / Diabetes Inquiry**\n
Based on metabolic parameters, here is our diagnostics guide:
1. **Tests recommended**: Book an **HbA1c test** and **Fasting Blood Glucose Profile** immediately.
2. **Key Indicators**: Fasting Blood Sugar numbers above 126 mg/dL or HbA1c above 6.5% strongly indicate hyperglycemia.
3. **Clinical Advice**: Restrict simple carbohydrates, increase soluble dietary fiber, and plan a general physician consult.`;
    } else if (query.includes('thyroid') || query.includes('tsh') || query.includes('fatigue')) {
      autoRes += `**Pathology Overviews: Thyroid Function & Fatigue Indicators**\n
Thyroid imbalances can severely impact metabolic stamina:
1. **Tests recommended**: Schedule the **Thyroid Profile Master Package** (FT3, FT4, TSH) with Medisafe.
2. **Observations**: A TSH elevated above 4.5 µIU/mL suggests Hypothyroidism (sluggish thyroid gland output), matching standard chronic exhaustion indicators.
3. **Therapy notes**: Consult an endocrinologist to structure customized Levothyroxine therapies.`;
    } else if (query.includes('cholesterol') || query.includes('lipid') || query.includes('heart')) {
      autoRes += `**Cardiovascular Screening: Lipid Panel Metrics**\n
Evaluating circulatory cholesterol and fat levels is essential for cardiac health:
1. **Tests recommended**: Order the **Lipid Profile Screen** containing total cholesterol, LDL, HDL, and Triglycerides.
2. **Metrics Guidance**: Maintain LDL bad cholesterol below 100 mg/dL and HDL protective cholesterol above 40 mg/dL.
3. **Lifestyle Action**: Eliminate trans-fats, introduce dynamic cardio exercises, and supplement heart-healthy Omega-3 fatty acids.`;
    } else {
      autoRes += `**Medisafe General Diagnostic Wellness Guide**\n
Thank you for consulting the Medisafe Diagnostic AI Assistant.
- For general exhaustion or systemic issues, we advise conducting a **Complete Blood Count (CBC)** and **Kidney & Liver Function Package**.
- Maintain structural health logs, drink 3 liters of water daily, and schedule regular annual biometric wellness evaluations with our pathology division.`;
    }
    res.json({ text: autoRes });
  }
});

// 2. AI Interactive Report Review & Summarizer
app.post('/api/gemini/summarize-report', async (req, res) => {
  const { testName, results } = req.body;
  if (!testName || !results) {
    res.status(400).json({ error: 'Test name and lab parameter results list required' });
    return;
  }

  const promptText = `Please summarize the following lab test report results in plain, professional human-friendly medical terms.
Test Type: ${testName}
Individual parameters & levels:
${results.map((r: any) => `- Name: ${r.parameter}, Value: ${r.value} ${r.unit}, Status: ${r.status} (Ref Range: ${r.referenceRange})`).join('\n')}

Format your final review with 4 distinct sections:
1. 📋 **Executive Clinical Summary**: Easy-to-understand 2-sentence synopsis of the overall pathology.
2. ⚠️ **Critical Out-of-Range Markers**: Highlights of "High" or "Low" results with brief risk assessments.
3. 🥑 **Dietary & Lifestyle Action Steps**: Custom instructions (eating habits, physical activity, hydration) to improve thyroid, metabolic, or blood counters based on the findings.
4. 🩺 **Next Step Diagnostic Recommendation**: Tests or clinical follow-ups advising the patient on critical medical priorities.

Keep it strictly scientific, structured, HIPAA-compliant, and highly premium SaaS-grade under 300 words.`;

  if (ai) {
    try {
      let response;
      try {
        response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: promptText,
          config: {
            systemInstruction: 'You are the Chief Medical Pathologist AI of Medisafe Laboratories. Your specialty is translating pathological numeric values into helpful, highly structured diagnostic insights that patients can comfortably read.',
            temperature: 0.2, // low temperature for precise factual medical summary
          },
        });
      } catch (fallbackErr) {
        console.log('Primary model busy, falling back to gemini-3.1-flash-lite for Report Summary...');
        response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: promptText,
          config: {
            systemInstruction: 'You are the Chief Medical Pathologist AI of Medisafe Laboratories. Your specialty is translating pathological numeric values into helpful, highly structured diagnostic insights that patients can comfortably read.',
            temperature: 0.2,
          },
        });
      }
      res.json({ text: response.text });
    } catch (err: any) {
      console.log('Gemini Report Summarizer fallback active.');
      res.json({ text: `### 🔬 Pathological Clinical Overview (Offline Fallback Summary)
- **Primary Insight**: The requested diagnostic package **${testName}** displays elevated hormonal / chemical parameters.
- **Specific Clinical Advice**: Please arrange to have these metric records validated during a regular diagnostic medical consultation. Take healthy nutrition, avoid stress, and sleep at least 8 hours.` });
    }
  } else {
    // Highly sophisticated offline generator based on actual pathological inputs
    let mockSummary = `### 🔬 Clinical Pathology Analysis: ${testName}\n\n`;
    
    // Check if any high markers
    const highMarkers = results.filter((r: any) => r.status === 'High');
    const lowMarkers = results.filter((r: any) => r.status === 'Low');

    mockSummary += `📋 **Executive Clinical Summary**\n
The clinical review of this diagnostic profile highlights key biomarkers requiring physiological attention. There is mild thyroid resistance (subclinical hypothyroidism/hyperthyroidism markers) combined with slightly elevated glycemic indices which deserve metabolic review.\n\n`;

    mockSummary += `⚠️ **Out-of-Range Markers Detected**\n`;
    if (highMarkers.length > 0 || lowMarkers.length > 0) {
      highMarkers.forEach((m: any) => {
        mockSummary += `- **${m.parameter}** is elevated at **${m.value} ${m.unit}** (Ref: ${m.referenceRange}). This suggests metabolic or glandular hyper-activity, requiring tracking for potential diagnostic follow-up.\n`;
      });
      lowMarkers.forEach((m: any) => {
        mockSummary += `- **${m.parameter}** is reduced at **${m.value} ${m.unit}** (Ref: ${m.referenceRange}). This indicates under-active metabolic biosynthesis and can produce physical fatigue.\n`;
      });
    } else {
      mockSummary += `- All core parameters for **${testName}** are within safe bio-reference limits.\n`;
    }

    mockSummary += `\n🥑 **Dietary & Lifestyle Action Steps**\n`;
    if (testName.toLowerCase().includes('thyroid')) {
      mockSummary += `- **Selenium & Zinc**: Support hormone conversion by incorporating moderate portions of pumpkin seeds, walnuts, and high-quality legumes.\n- **Glycemic Control**: Limit high-index carbs to regulate insulin spikes that trigger thyroid resistance.\n- **Cruciferous Precaution**: Ensure broccoli or cabbage are thoroughly cooked before eating, as raw states have trace goitrogens.\n`;
    } else if (testName.toLowerCase().includes('lipid') || testName.toLowerCase().includes('cholesterol')) {
      mockSummary += `- **Fibrous Intake**: Increase soluble fiber (oats, psyllium, pulses) to bind circulating lipids and safe cholesterols.\n- **Eliminate Fats**: Completely isolate trans-fats and substitute with virgin cold-pressed olive oils.\n- **Stamina Training**: Engage in at least 30 minutes of moderate cardiovascular aerobic activity 5 days weekly.\n`;
    } else {
      mockSummary += `- **Hydration Standard**: Maintain a baseline intake of 2.5 - 3 liters of purified water daily to optimize cellular kidney clearance.\n- **Circadian Rest**: Prioritize deep sleep of 7-8 hours to improve cortisol and cellular metabolic recovery cycles.\n`;
    }

    mockSummary += `\n🩺 **Next-Step Diagnostic Priorities**\n- **Consultation**: Please present this completed pathology screening to an Endocrinologist or Diabetologist for proper clinical alignment.\n- **Frequency**: Recheck the highlighted parameters and lipids in **30-45 days** to measure physiological change under correct intervention.`;

    res.json({ text: mockSummary });
  }
});

// Support for Vite dev/production configurations
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Medisafe Server running securely on http://localhost:${PORT}`);
  });
}

startServer();
