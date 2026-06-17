export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  address: string;
  registeredAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  date: string;
  time: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  notes: string;
  consultationNotes?: string;
}

export interface Prescription {
  id: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  date: string;
  medications: {
    name: string;
    dosage: string; // e.g., "500mg"
    frequency: string; // e.g., "Once daily after food"
    duration: string; // e.g., "5 Days"
  }[];
  notes?: string;
  verifiedSignature?: string;
}

export interface TestReport {
  id: string;
  patientId: string;
  patientName: string;
  testName: string;
  category: string;
  testDate: string;
  status: 'Pending' | 'Sample Collected' | 'Processing' | 'Completed';
  results: {
    parameter: string;
    value: string;
    unit: string;
    referenceRange: string;
    status: 'Normal' | 'High' | 'Low';
  }[];
  technicianName?: string;
  validatorName?: string;
  digitalSignature?: string;
  qrVerifiedUrl?: string;
  rejectionReason?: string;
}

export interface Bill {
  id: string;
  patientId: string;
  patientName: string;
  testNames: string[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentStatus: 'Paid' | 'Unpaid' | 'Refunded';
  paymentMethod: 'UPI' | 'Card' | 'Cash' | 'NetBanking';
  transactionId?: string;
  date: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Reagent' | 'Disposable' | 'Collection Tube' | 'Safety Wear' | 'Standard';
  currentStock: number;
  minAlertStock: number;
  unit: string;
}

export interface BranchLocation {
  id: string;
  name: string;
  address: string;
  phone: string;
  timings: string;
  manager: string;
  doctorsCount: number;
  centrifugesCount: number;
  latitude: number;
  longitude: number;
  isHQ?: boolean;
}

export interface SystemState {
  patients: Patient[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  reports: TestReport[];
  bills: Bill[];
  inventory: InventoryItem[];
  branches: BranchLocation[];
}

export interface BrandingConfig {
  logoSymbol: string;      // 'CrossLeaf' | 'Microscope' | 'Pulse' | 'Shield' | 'Beaker'
  brandName: string;
  brandSubtitle: string;
  primaryColor: string;    // Orange hex
  secondaryColor: string;  // Green hex
  customEmoji: string;     // emoji if custom symbol selected
  logoImage?: string;      // base64 uploaded custom logo image
}
