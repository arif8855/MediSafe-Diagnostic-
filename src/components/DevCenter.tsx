import React, { useState } from 'react';
import { Database, Code2, Server, Cloud, Globe, Terminal, ChevronRight, CheckSquare } from 'lucide-react';

export const DevCenter: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'sql' | 'api' | 'aws' | 'mobile'>('sql');

  return (
    <div className="card-polished p-6" id="dev-portal-view">
      <div className="flex flex-col md:flex-row items-baseline justify-between gap-4 border-b pb-4 mb-6">
        <div>
          <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
            <Database className="h-5.5 w-5.5 text-orange-600" /> MEDISAFE ARCHITECTURE & SYSTEM ENGINE
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Complete database schema, rest endpoint mapping logs, and AWS enterprise cloud architectures
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setActiveSubTab('sql')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold ${
              activeSubTab === 'sql' ? 'bg-[#FF6B00] text-white shadow-xs' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            🛢️ PostgreSQL DDL & ORM
          </button>
          <button
            onClick={() => setActiveSubTab('api')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold ${
              activeSubTab === 'api' ? 'bg-[#FF6B00] text-white shadow-xs' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            🔌 API Integrations
          </button>
          <button
            onClick={() => setActiveSubTab('aws')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold ${
              activeSubTab === 'aws' ? 'bg-[#FF6B00] text-white shadow-xs' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            ☁️ AWS EC2 & S3 Deployment
          </button>
          <button
            onClick={() => setActiveSubTab('mobile')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold ${
              activeSubTab === 'mobile' ? 'bg-[#FF6B00] text-white shadow-xs' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            📱 Mobile App Source Code
          </button>
        </div>
      </div>

      {activeSubTab === 'sql' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-orange-50 rounded-xl border border-orange-200/60">
              <h3 className="font-extrabold text-[#FF6B00] text-xs uppercase tracking-wider mb-2">Relational Database Schemas</h3>
              <p className="text-xs text-neutral-700 leading-relaxed">
                Structured in PostgreSQL for safe transactions, indexing, and strict HIPAA logging records. Built with custom foreign key cascades supporting multi-branch pathology clinics.
              </p>
            </div>
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200/60">
              <h3 className="font-extrabold text-[#00A651] text-xs uppercase tracking-wider mb-2">Drizzle ORM configuration</h3>
              <p className="text-xs text-neutral-700 leading-relaxed">
                Type-safe typescript database adapters containing tables definitions, composite primary indexing, and cascading delete references for automated migrations.
              </p>
            </div>
          </div>

          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 text-xs font-mono text-neutral-200 overflow-x-auto space-y-4 shadow-inner max-h-[350px] overflow-y-auto select-all">
            <div>
              <span className="text-orange-400">--- PostgreSQL Structural Schema Tables DDL ---</span>
              <pre className="mt-2 text-[11px] leading-relaxed select-all text-neutral-300">
{`CREATE TABLE patients (
  id VARCHAR(30) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE,
  phone VARCHAR(20) NOT NULL,
  age INTEGER NOT NULL,
  gender VARCHAR(10) CHECK (gender IN ('Male', 'Female', 'Other')),
  address TEXT,
  registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE appointments (
  id VARCHAR(30) PRIMARY KEY,
  patient_id VARCHAR(30) REFERENCES patients(id) ON DELETE CASCADE,
  doctor_name VARCHAR(120) NOT NULL,
  date DATE NOT NULL,
  time VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT 'Scheduled',
  notes TEXT,
  consultation_notes TEXT
);

CREATE TABLE prescriptions (
  id VARCHAR(30) PRIMARY KEY,
  appointment_id VARCHAR(30) REFERENCES appointments(id),
  patient_id VARCHAR(30) REFERENCES patients(id),
  doctor_name VARCHAR(120) NOT NULL,
  date DATE DEFAULT CURRENT_DATE,
  medications JSONB NOT NULL,
  notes TEXT,
  signature VARCHAR(150)
);

CREATE TABLE test_reports (
  id VARCHAR(30) PRIMARY KEY,
  patient_id VARCHAR(30) REFERENCES patients(id) ON DELETE CASCADE,
  test_name VARCHAR(150) NOT NULL,
  category VARCHAR(100),
  test_date DATE DEFAULT CURRENT_DATE,
  status VARCHAR(30) CHECK (status IN ('Pending', 'Sample Collected', 'Processing', 'Completed')),
  results JSONB,
  technician_name VARCHAR(100),
  validator_name VARCHAR(100),
  digital_signature TEXT
);

CREATE TABLE invoices (
  id VARCHAR(30) PRIMARY KEY,
  patient_id VARCHAR(30) REFERENCES patients(id),
  test_names TEXT[],
  subtotal NUMERIC(10,2) NOT NULL,
  discount NUMERIC(10,2) DEFAULT 0.00,
  tax NUMERIC(10,2) NOT NULL,
  total NUMERIC(10,2) NOT NULL,
  payment_status VARCHAR(20) DEFAULT 'Paid',
  payment_method VARCHAR(20) CHECK (payment_method IN ('UPI', 'Card', 'Cash', 'NetBanking')),
  transaction_id VARCHAR(100) UNIQUE,
  date DATE DEFAULT CURRENT_DATE
);`}
              </pre>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'api' && (
        <div className="space-y-6">
          <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-100">
            <h3 className="font-extrabold text-neutral-800 text-xs uppercase tracking-wider mb-2">Restful REST Server endpoints mapping logs</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Exposed in Node.js & Express. Contains security controllers, validation models, and interfaces with the Google GenAI API for clinical diagnostics overviews.
            </p>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="p-3 bg-neutral-100 border rounded-lg">
              <div className="flex items-center gap-2 border-b pb-1.5 mb-1.5">
                <span className="bg-emerald-600 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded">GET</span>
                <span className="font-mono font-bold text-neutral-800">/api/state</span>
              </div>
              <p className="text-[11px] text-neutral-500">Fetches entire database system state (patients pool, bookings ledger, active inventory reagents, invoice logs).</p>
            </div>

            <div className="p-3 bg-neutral-100 border rounded-lg">
              <div className="flex items-center gap-2 border-b pb-1.5 mb-1.5">
                <span className="bg-blue-600 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded">POST</span>
                <span className="font-mono font-bold text-neutral-800">/api/state/patients</span>
              </div>
              <p className="text-[11px] text-neutral-500">Params: `name`, `phone`, `email`, `age`, `gender`, `address`, `selectedTests`. Registers a new patient profile and schedules dynamic billing invoice receipts + pending pathology sample collections.</p>
            </div>

            <div className="p-3 bg-neutral-100 border rounded-lg">
              <div className="flex items-center gap-2 border-b pb-1.5 mb-1.5">
                <span className="bg-blue-600 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded">POST</span>
                <span className="font-mono font-bold text-neutral-800">/api/gemini/summarize-report</span>
              </div>
              <p className="text-[11px] text-neutral-500">Params: `testName`, `results: [parameter, value, unit, status, referenceRange][]`. Queries the server-side `@google/genai` model `gemini-3.5-flash` to return structured clinical insights, out-of-bounds reminders, and lifestyle guides.</p>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'aws' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-neutral-50 border rounded-xl space-y-2">
              <div className="font-bold text-neutral-800">1. AWS EC2 Setup (Express App)</div>
              <p className="text-[11px] text-neutral-500 leading-relaxed">
                Configure Ubuntu EC2 Instances, install git/node, clone repositories, configure Nginx reverse proxies with SSL (Let's Encrypt), and run production servers via PM2 runner.
              </p>
            </div>
            <div className="p-4 bg-neutral-50 border rounded-xl space-y-2">
              <div className="font-bold text-neutral-800">2. Amazon S3 (Pathology Uploads)</div>
              <p className="text-[11px] text-neutral-500 leading-relaxed">
                Establish secure AWS S3 PDF buckets. Configure IAM signatures, setup CORS policies enabling web browser requests, and stream completed diagnostic report sheets to secure S3.
              </p>
            </div>
            <div className="p-4 bg-neutral-50 border rounded-xl space-y-2">
              <div className="font-bold text-neutral-800">3. PostgreSQL RDS Relational</div>
              <p className="text-[11px] text-neutral-500 leading-relaxed">
                Deploy Amazon RDS Multi-AZ PostgreSQL servers. Apply security configuration isolating database ports from public access, and configure automatic night backups.
              </p>
            </div>
          </div>

          <div className="bg-neutral-50 border p-4 rounded-xl space-y-3 text-xs leading-relaxed">
            <h4 className="font-bold text-neutral-800 uppercase tracking-wide text-xs">Enterprise Cloud Infrastructure (CI/CD Sequence)</h4>
            <div className="space-y-2 text-neutral-600">
              <div className="flex gap-2">
                <span className="font-mono text-[#FF6B00]">Step 1:</span>
                <span>Developers commit code to Github. Trigger automated **GitHub Action** pipelines in isolated containers.</span>
              </div>
              <div className="flex gap-2">
                <span className="font-mono text-[#FF6B00]">Step 2:</span>
                <span>Run TypeScript type lints, build Vite frontends (`npm run build`), and build clean system server packages.</span>
              </div>
              <div className="flex gap-2">
                <span className="font-mono text-[#FF6B00]">Step 3:</span>
                <span>Build dockerized images, push them to **Amazon ECR (Elastic Container Registry)**, and trigger rolling deployment revisions across **AWS ECS (Fargate Container clusters)** behind **Application Load Balancers**.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'mobile' && (
        <div className="space-y-6">
          <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-100">
            <h3 className="font-extrabold text-neutral-800 text-xs uppercase tracking-wider mb-2">Flutter (Android & iOS) Source Code Blueprint</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Medisafe Diagnostics cross-platform client app structured in clean modular Dart code. Utilizes advanced State Management to connect with the backend rest routes securely.
            </p>
          </div>

          {/* Source code previewer */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 text-xs font-mono text-neutral-200 overflow-x-auto space-y-4 shadow-inner max-h-[300px] overflow-y-auto select-all">
            <div>
              <span className="text-emerald-400">/// lib/services/api_service.dart</span>
              <pre className="mt-2 text-[11px] leading-relaxed select-all text-neutral-300">
{`import 'dart:convert';
import 'http/http.dart' as http;

class MedisafeApiService {
  static const String baseUrl = 'https://api.medisafe-diagnostic.com/api';
  
  // Register Walk-in / Mobile Test booking
  Future<Map<String, dynamic>> registerPatientAndBookTests({
    required String name,
    required String phone,
    required List<String> testCodes,
    required String paymentMode,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/state/patients'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'name': name,
        'phone': phone,
        'selectedTests': testCodes.map((code) => {'id': code}).toList(),
        'paymentMethod': paymentMode,
      }),
    );
    
    if (response.statusCode == 201) {
      return jsonDecode(response.body);
    } else {
      throw Exception('Server failed to register clinical diagnostics');
    }
  }
}`}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
