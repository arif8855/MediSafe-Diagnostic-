export interface LabTestDetail {
  id: string;
  name: string;
  category: 'Pathology' | 'Haematology' | 'Biochemistry' | 'Hormonal' | 'Radiology' | 'Cardiology';
  price: number;
  duration: string; // e.g. "SAME DAY"
  parameters: {
    name: string;
    unit: string;
    refRange: string;
    defaultValue: string;
  }[];
}

export const MEDISAFE_AVAILABLE_TESTS: LabTestDetail[] = [
  {
    id: 'T-CBC',
    name: 'Complete Blood Count (CBC)',
    category: 'Haematology',
    price: 350,
    duration: '6 HOURS',
    parameters: [
      { name: 'Hemoglobin', unit: 'g/dL', refRange: '13.0 - 17.0', defaultValue: '14.5' },
      { name: 'Red Blood Cell (RBC)', unit: 'million/cumm', refRange: '4.5 - 5.5', defaultValue: '4.8' },
      { name: 'White Blood Cell (WBC)', unit: 'cells/cumm', refRange: '4000 - 11000', defaultValue: '6500' },
      { name: 'Platelet Count', unit: 'lakhs/cumm', refRange: '1.5 - 4.5', defaultValue: '2.5' },
      { name: 'Hematocrit (PCV)', unit: '%', refRange: '40 - 50', defaultValue: '44' },
    ],
  },
  {
    id: 'T-THYROID',
    name: 'Thyroid Profile (FT3, FT4, TSH)',
    category: 'Hormonal',
    price: 650,
    duration: 'Same Day',
    parameters: [
      { name: 'TSH (Thyroid Stimulating Hormone)', unit: 'µIU/mL', refRange: '0.4 - 4.5', defaultValue: '2.3' },
      { name: 'Free T3', unit: 'pg/mL', refRange: '2.0 - 4.4', defaultValue: '2.8' },
      { name: 'Free T4', unit: 'ng/dL', refRange: '0.8 - 2.0', defaultValue: '1.2' },
    ],
  },
  {
    id: 'T-LIPID',
    name: 'Lipid Profile Screen',
    category: 'Biochemistry',
    price: 750,
    duration: 'Same Day',
    parameters: [
      { name: 'Total Cholesterol', unit: 'mg/dL', refRange: '< 200', defaultValue: '185' },
      { name: 'HDL (Good Cholesterol)', unit: 'mg/dL', refRange: '> 40', defaultValue: '45' },
      { name: 'LDL (Bad Cholesterol)', unit: 'mg/dL', refRange: '< 100', defaultValue: '95' },
      { name: 'Triglycerides', unit: 'mg/dL', refRange: '< 150', defaultValue: '120' },
    ],
  },
  {
    id: 'T-HBA1C',
    name: 'HbA1c & Blood Sugar Master Package',
    category: 'Biochemistry',
    price: 500,
    duration: 'Same Day',
    parameters: [
      { name: 'HbA1c (Glycosylated Hemoglobin)', unit: '%', refRange: '4.0 - 5.6', defaultValue: '5.4' },
      { name: 'Fasting Blood Sugar', unit: 'mg/dL', refRange: '70 - 100', defaultValue: '88' },
      { name: 'Post-Prandial Blood Sugar', unit: 'mg/dL', refRange: '100 - 140', defaultValue: '115' },
    ],
  },
  {
    id: 'T-KFT',
    name: 'Kidney Function Test (KFT)',
    category: 'Biochemistry',
    price: 600,
    duration: 'Same Day',
    parameters: [
      { name: 'Serum Creatinine', unit: 'mg/dL', refRange: '0.6 - 1.2', defaultValue: '0.9' },
      { name: 'Blood Urea Nitrogen (BUN)', unit: 'mg/dL', refRange: '7 - 20', defaultValue: '14' },
      { name: 'Uric Acid', unit: 'mg/dL', refRange: '3.5 - 7.2', defaultValue: '5.8' },
    ],
  },
  {
    id: 'T-LFT',
    name: 'Liver Function Test (LFT)',
    category: 'Biochemistry',
    price: 650,
    duration: 'Same Day',
    parameters: [
      { name: 'SGOT (AST)', unit: 'U/L', refRange: '5 - 40', defaultValue: '24' },
      { name: 'SGPT (ALT)', unit: 'U/L', refRange: '5 - 40', defaultValue: '28' },
      { name: 'Total Bilirubin', unit: 'mg/dL', refRange: '0.2 - 1.2', defaultValue: '0.7' },
      { name: 'Alkaline Phosphatase (ALP)', unit: 'U/L', refRange: '30 - 120', defaultValue: '76' },
    ],
  },
  {
    id: 'T-VIT',
    name: 'Vitamin D3 & B12 Screening',
    category: 'Pathology',
    price: 1200,
    duration: '24 HOURS',
    parameters: [
      { name: 'Vitamin D3 (25-Hydroxy)', unit: 'ng/mL', refRange: '30 - 100', defaultValue: '25' },
      { name: 'Vitamin B12', unit: 'pg/mL', refRange: '211 - 911', defaultValue: '350' },
    ],
  },
  {
    id: 'T-URINE',
    name: 'Complete Urine Routine Analysis',
    category: 'Pathology',
    price: 250,
    duration: 'Same Day',
    parameters: [
      { name: 'Urine pH', unit: 'pH', refRange: '4.5 - 8.0', defaultValue: '6.0' },
      { name: 'Urine Albumin', unit: '', refRange: 'Negative', defaultValue: 'Negative' },
      { name: 'Urine Glucose', unit: '', refRange: 'Negative', defaultValue: 'Negative' },
      { name: 'Pus Cells', unit: 'HPF', refRange: '0 - 5', defaultValue: '1-2' },
    ],
  },
  {
    id: 'T-ECG',
    name: 'Electrocardiogram (ECG)',
    category: 'Cardiology',
    price: 400,
    duration: '1 HOUR',
    parameters: [
      { name: 'Heart Rate', unit: 'bpm', refRange: '60 - 100', defaultValue: '72' },
      { name: 'PR Interval', unit: 'ms', refRange: '120 - 200', defaultValue: '144' },
      { name: 'QRS Duration', unit: 'ms', refRange: '70 - 100', defaultValue: '88' },
      { name: 'Rhythm Diagnostic Summary', unit: 'Interpretation', refRange: 'Normal Sinus Rhythm', defaultValue: 'Normal Sinus Rhythm, No ST-T Elevation' },
    ],
  },
  {
    id: 'T-XRAY',
    name: 'Chest X-Ray Digital',
    category: 'Radiology',
    price: 500,
    duration: 'Same Day',
    parameters: [
      { name: 'Lungs Visual Diagnostic', unit: 'Diagnostic', refRange: 'Clear Fields', defaultValue: 'Bronchovascular markings within normal limits. Both lung fields clear.' },
      { name: 'Cardiomegaly Marker', unit: 'Diagnostic', refRange: 'No Enlargement', defaultValue: 'Normal cardio-thoracic ratio. No sign of cardiomegaly.' },
    ],
  },
];
