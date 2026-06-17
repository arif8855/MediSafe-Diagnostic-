import React, { useState } from 'react';
import { Send, Sparkles, Brain, AlertTriangle, Apple, Calendar, Loader2, RefreshCw } from 'lucide-react';

interface Parameter {
  parameter: string;
  value: string;
  unit: string;
  referenceRange: string;
  status: 'Normal' | 'High' | 'Low';
}

export const AIAssistant: React.FC = () => {
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model'; text: string }[]>([
    {
      role: 'model',
      text: '### Welcome to Medisafe AI Consult\nI can answer common physiological doubts, explain thyroid/lipid/hematology markers, or recommend clinical laboratory tests based on your chronic symptoms. How may I assist you today?',
    },
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Report summarizer state
  const [selectedReportType, setSelectedReportType] = useState<'Thyroid' | 'Lipid' | 'CBC'>('Thyroid');
  const [customValues, setCustomValues] = useState<Parameter[]>([
    { parameter: 'TSH (Thyroid Stimulating Hormone)', value: '6.8', unit: 'µIU/mL', referenceRange: '0.4 - 4.5', status: 'High' },
    { parameter: 'Free T4 (Thyroxine)', value: '0.7', unit: 'ng/dL', referenceRange: '0.8 - 2.0', status: 'Low' },
    { parameter: 'Free T3 (Triiodothyronine)', value: '2.4', unit: 'pg/mL', referenceRange: '2.0 - 4.4', status: 'Normal' },
  ]);
  const [reportSummary, setReportSummary] = useState<string>('');
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);

  const applyReportPreset = (type: 'Thyroid' | 'Lipid' | 'CBC') => {
    setSelectedReportType(type);
    if (type === 'Thyroid') {
      setCustomValues([
        { parameter: 'TSH (Thyroid Stimulating Hormone)', value: '6.8', unit: 'µIU/mL', referenceRange: '0.4 - 4.5', status: 'High' },
        { parameter: 'Free T4 (Thyroxine)', value: '0.7', unit: 'ng/dL', referenceRange: '0.8 - 2.0', status: 'Low' },
        { parameter: 'Free T3 (Triiodothyronine)', value: '2.4', unit: 'pg/mL', referenceRange: '2.0 - 4.4', status: 'Normal' },
      ]);
    } else if (type === 'Lipid') {
      setCustomValues([
        { parameter: 'Total Cholesterol', value: '242', unit: 'mg/dL', referenceRange: '< 200', status: 'High' },
        { parameter: 'LDL (Bad Cholesterol)', value: '161', unit: 'mg/dL', referenceRange: '< 100', status: 'High' },
        { parameter: 'HDL (Good Cholesterol)', value: '38', unit: 'mg/dL', referenceRange: '> 40', status: 'Low' },
        { parameter: 'Triglycerides', value: '190', unit: 'mg/dL', referenceRange: '< 150', status: 'High' },
      ]);
    } else {
      setCustomValues([
        { parameter: 'Hemoglobin', value: '10.8', unit: 'g/dL', referenceRange: '12.0 - 15.0', status: 'Low' },
        { parameter: 'Red Blood Cell (RBC)', value: '3.6', unit: 'million/cumm', referenceRange: '4.0 - 5.2', status: 'Low' },
        { parameter: 'Hematocrit (PCV)', value: '32', unit: '%', referenceRange: '36 - 46', status: 'Low' },
        { parameter: 'White Blood Cell (WBC)', value: '8500', unit: 'cells/cumm', referenceRange: '4000 - 11000', status: 'Normal' },
      ]);
    }
    setReportSummary('');
  };

  const handleSendChat = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userPrompt = chatInput.trim();
    setChatHistory((prev) => [...prev, { role: 'user', text: userPrompt }]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/gemini/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userPrompt, chatHistory }),
      });
      const data = await res.json();
      setChatHistory((prev) => [...prev, { role: 'model', text: data.text }]);
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        {
          role: 'model',
          text: '### 🧪 System Alert\nOffline backup triggered. If you are experiencing exhaustion, chronic stress, or rapid weight fluctuations, please book a full biometric wellness panel or a local endocrinology consultation with Medisafe.',
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const generateAISummary = async () => {
    setIsSummaryLoading(true);
    setReportSummary('');

    try {
      const res = await fetch('/api/gemini/summarize-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testName: `${selectedReportType} Pathology Panel Screen`,
          results: customValues,
        }),
      });
      const data = await res.json();
      setReportSummary(data.text);
    } catch (err) {
      setReportSummary('Unable to contact pathology AI service. Standard advice: consult primary care doctor regarding out-of-range indicators.');
    } finally {
      setIsSummaryLoading(false);
    }
  };

  const updateParameterValue = (index: number, val: string) => {
    const updated = [...customValues];
    updated[index].value = val;
    // Auto status determination
    const num = parseFloat(val);
    if (!isNaN(num)) {
      if (updated[index].parameter.includes('TSH')) {
        updated[index].status = num > 4.5 ? 'High' : num < 0.4 ? 'Low' : 'Normal';
      } else if (updated[index].parameter.includes('Total Cholesterol')) {
        updated[index].status = num > 200 ? 'High' : 'Normal';
      } else if (updated[index].parameter.includes('Hemoglobin')) {
        updated[index].status = num < 12.0 ? 'Low' : num > 15.0 ? 'High' : 'Normal';
      }
    }
    setCustomValues(updated);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="ai-assistant-view">
      {/* LEFT COLUMN: CHAT BOT */}
      <div className="lg:col-span-6 bg-white rounded-2xl shadow-sm border border-neutral-100 flex flex-col h-[650px] overflow-hidden">
        {/* Chat Header */}
        <div className="p-4 bg-gradient-to-r from-orange-500 to-green-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/15 p-2 rounded-xl">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-base leading-tight">Medisafe Health AI</h3>
              <p className="text-xs text-orange-100">Empathetic Doctor Advisor & Clinician Bot</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse"></span>
            Gemini 3.5 Active
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-neutral-50/50">
          {chatHistory.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-[#FF6B00] to-orange-600 text-white shadow-sm'
                    : 'bg-white border border-neutral-100 text-neutral-800 shadow-sm'
                }`}
              >
                {/* Parse simple markdown title headers & checkmarks */}
                <div className="space-y-1.5 whitespace-pre-line leading-relaxed">
                  {msg.text.split('\n').map((line, idx) => {
                    if (line.startsWith('### ')) {
                      return <h4 key={idx} className="font-bold text-orange-600 text-sm mt-3 border-b pb-1 border-orange-100">{line.replace('### ', '')}</h4>;
                    }
                    if (line.startsWith('**') || line.startsWith('1.') || line.startsWith('-')) {
                      return <div key={idx} className="font-medium text-neutral-900 mt-2">{line}</div>;
                    }
                    return <p key={idx}>{line}</p>;
                  })}
                </div>
              </div>
            </div>
          ))}
          {isChatLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-neutral-100 text-neutral-500 rounded-2xl px-4 py-3 text-sm flex items-center gap-2 shadow-sm rounded-tl-none">
                <Loader2 className="h-4 w-4 animate-spin text-[#00A651]" />
                Medisafe AI is synthesizing pathology response...
              </div>
            </div>
          )}
        </div>

        {/* Quick Suggest Prompts */}
        <div className="p-3 bg-neutral-50 border-t border-neutral-100 flex flex-wrap gap-2">
          <button
            onClick={() => {
              setChatInput('Suggest screening tests for unexplained thyroid exhaustion.');
            }}
            className="text-xs bg-white text-neutral-600 border border-neutral-200 px-3 py-1.5 rounded-xl hover:border-orange-500 hover:text-orange-600 transition"
          >
            🔍 Test suggestions for Fatigue
          </button>
          <button
            onClick={() => {
              setChatInput('Explain TSH levels of 6.8 µIU/mL.');
            }}
            className="text-xs bg-white text-neutral-600 border border-neutral-200 px-3 py-1.5 rounded-xl hover:border-green-600 hover:text-green-600 transition"
          >
            🦋 Elevated TSH Guide
          </button>
          <button
            onClick={() => {
              setChatInput('Provide high cholesterol lifestyle control methods.');
            }}
            className="text-xs bg-white text-neutral-600 border border-neutral-200 px-3 py-1.5 rounded-xl hover:border-orange-500 hover:text-orange-600 transition"
          >
            🥑 High Lipid Remedies
          </button>
        </div>

        {/* Chat Input */}
        <form onSubmit={handleSendChat} className="p-4 bg-white border-t border-neutral-100 flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask about pathology values, diagnostic symptoms or healthy diets..."
            className="flex-1 border border-neutral-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-[#FF6B00]"
          />
          <button
            type="submit"
            disabled={isChatLoading}
            className="bg-[#FF6B00] hover:bg-orange-600 text-white p-2.5 rounded-xl flex items-center justify-center transition disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* RIGHT COLUMN: REPORT SUMMARIZER */}
      <div className="lg:col-span-6 bg-white rounded-2xl shadow-sm border border-neutral-100 p-6 h-[650px] flex flex-col">
        <div className="flex items-center gap-3 border-b pb-4 mb-4">
          <div className="bg-emerald-50 p-2.5 rounded-xl text-[#00A651]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-lg text-neutral-900 leading-tight">AI Diagnostic Report Summary</h3>
            <p className="text-sm text-neutral-500">Transcribe pathological numeric values into layperson medical insights</p>
          </div>
        </div>

        {/* Preset Selector */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {(['Thyroid', 'Lipid', 'CBC'] as const).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => applyReportPreset(preset)}
              className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                selectedReportType === preset
                  ? 'border-green-600 text-[#00A651] bg-green-50'
                  : 'border-neutral-200 text-neutral-600 hover:bg-neutral-50 bg-white'
              }`}
            >
              {preset === 'Thyroid' && '🦋'}
              {preset === 'Lipid' && '🥑'}
              {preset === 'CBC' && '🩸'}
              {preset} Template
            </button>
          ))}
        </div>

        {/* Parameter Edit Simulator Grid */}
        <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200/60 overflow-y-auto max-h-[180px] space-y-3 mb-4">
          <div className="text-xs font-bold text-neutral-700 tracking-wider uppercase mb-1">Interactive Diagnostic Inputs</div>
          {customValues.map((item, idx) => (
            <div key={idx} className="flex items-center gap-3 justify-between text-xs bg-white p-2 rounded-lg border border-neutral-200 shadow-xs">
              <span className="font-medium text-neutral-800 truncate max-w-[170px]">{item.parameter}</span>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="text"
                  value={item.value}
                  onChange={(e) => updateParameterValue(idx, e.target.value)}
                  className="w-16 border border-neutral-200 rounded px-1.5 py-0.5 text-center font-semibold text-neutral-800 focus:outline-none focus:ring-1 focus:ring-orange-400"
                />
                <span className="text-neutral-500 text-[10px] w-12 truncate">{item.unit}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                    item.status === 'High'
                      ? 'bg-rose-100 text-rose-700'
                      : item.status === 'Low'
                      ? 'bg-[#FF6B00]/15 text-[#FF6B00]'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Output Box */}
        <div className="flex-1 bg-neutral-900 text-neutral-100 rounded-xl p-4 overflow-y-auto font-sans text-xs leading-relaxed border border-neutral-800 relative">
          {isSummaryLoading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-xs gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-green-400" />
              <div className="text-xs text-neutral-300 font-medium">Medisafe Pathologist AI processing metrics...</div>
            </div>
          ) : reportSummary ? (
            <div className="space-y-3">
              {reportSummary.split('\n\n').map((para, i) => {
                if (para.startsWith('📋') || para.startsWith('⚠️') || para.startsWith('🥑') || para.startsWith('🩺')) {
                  return <div key={i} className="font-semibold text-emerald-400 text-sm border-b border-neutral-800 pb-1 mt-3">{para}</div>;
                }
                return <p key={i} className="text-neutral-300">{para}</p>;
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-neutral-500 p-6 space-y-2">
              <Sparkles className="h-8 w-8 text-neutral-700" />
              <div>Review details will generate here. Ensure your input levels are set, then hit the "Generate Pathology Review" button below.</div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={generateAISummary}
          disabled={isSummaryLoading}
          className="mt-4 bg-gradient-to-r from-emerald-600 to-[#00A651] hover:from-emerald-700 hover:to-green-700 text-white font-semibold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" />
          Generate Instantly with Medisafe Pathology AI
        </button>
      </div>
    </div>
  );
};
