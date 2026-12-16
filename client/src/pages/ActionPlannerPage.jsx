import React, { useState } from 'react';
import {
  MapPin,
  Clock,
  CheckCircle2,
  Circle,
  FileText,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import DisclaimerBanner from '../components/DisclaimerBanner';

const QUICK_SCENARIOS = [
  {
    label: 'UPI / Cyber Fraud',
    text: 'I clicked a fake KYC link and ₹25,000 was debited via UPI from my bank account an hour ago.',
  },
  {
    label: 'Deposit Withheld by Landlord',
    text: 'I vacated my rented flat after giving 1 month notice, and my landlord is refusing to return my ₹45,000 security deposit.',
  },
  {
    label: 'Police Refusing FIR',
    text: 'My laptop was stolen from a train station and the local police station is refusing to register an FIR.',
  },
  {
    label: 'Consumer Refund Denied',
    text: 'An airline cancelled my flight and has not refunded ₹12,500 even after 45 days.',
  },
];

export default function ActionPlannerPage({ onNavigateTab }) {
  const [situation, setSituation] = useState('');
  const [city, setCity] = useState('Delhi');
  const [plan, setPlan] = useState(null);
  const [completedSteps, setCompletedSteps] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGenerate(e) {
    e?.preventDefault();
    if (!situation.trim()) return;
    setLoading(true);
    setError('');
    setCompletedSteps({});
    try {
      const data = await apiRequest('/legal/planner', {
        method: 'POST',
        body: JSON.stringify({ situation, city }),
      });
      setPlan(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function toggleStep(num) {
    setCompletedSteps((prev) => ({ ...prev, [num]: !prev[num] }));
  }

  const doneCount = Object.values(completedSteps).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="font-serif text-3xl text-[#132238]">Situation-Based Action Planner</h1>
        <p className="mt-1 text-sm text-slate-600">
          Describe what happened and get a clear step-by-step checklist of what to do, where to go, and what documents to carry.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_SCENARIOS.map((sc) => (
            <button
              key={sc.label}
              type="button"
              onClick={() => setSituation(sc.text)}
              className="rounded-full border border-slate-200 bg-[#F8F6F1] px-3 py-1 text-xs font-medium text-[#132238] hover:border-[#C26D1F] hover:bg-amber-50/50 transition cursor-pointer"
            >
              + {sc.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleGenerate} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-3">
              <textarea
                rows={3}
                value={situation}
                onChange={(e) => setSituation(e.target.value)}
                placeholder="Explain your situation in plain words (who, what happened, when, amount involved)..."
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-[#132238] focus:outline-none"
              />
            </div>
            <div className="flex flex-col justify-between gap-2">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
                  Your City / State
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading || situation.trim().length < 8}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#132238] py-2.5 text-sm font-semibold text-white hover:bg-[#1e3556] transition cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Building Plan...' : 'Build Action Plan'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </form>

        {error && (
          <div className="mt-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
      </div>

      {plan && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                <AlertCircle className="h-3.5 w-3.5" />
                {plan.urgency}
              </span>
              <h2 className="mt-2 font-serif text-2xl text-[#132238]">{plan.title}</h2>
              <p className="text-sm text-slate-600 mt-1">{plan.summary}</p>
            </div>
            <div className="text-right">
              <div className="text-xs font-semibold text-slate-500">Checklist Progress</div>
              <div className="text-xl font-bold text-[#132238]">
                {doneCount} / {plan.steps?.length || 0} Done
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {plan.steps?.map((step) => {
              const checked = Boolean(completedSteps[step.stepNumber]);
              return (
                <div
                  key={step.stepNumber}
                  onClick={() => toggleStep(step.stepNumber)}
                  className={`rounded-xl border p-4 transition cursor-pointer ${
                    checked
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-slate-200 bg-[#F8F6F1]/60 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      {checked ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3
                          className={`font-semibold text-base ${
                            checked ? 'line-through text-slate-500' : 'text-[#132238]'
                          }`}
                        >
                          Step {step.stepNumber}: {step.title}
                        </h3>
                        <span className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                          <Clock className="h-3 w-3 text-[#C26D1F]" />
                          {step.timeline}
                        </span>
                      </div>

                      <p className="text-sm text-slate-700 leading-relaxed">{step.details}</p>

                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#132238]">
                          <MapPin className="h-3.5 w-3.5 text-[#C26D1F]" />
                          Where to go: {step.whereToGo}
                        </span>
                      </div>

                      {step.documentsNeeded?.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <FileText className="h-3.5 w-3.5 text-slate-400" />
                          {step.documentsNeeded.map((doc) => (
                            <span
                              key={doc}
                              className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[11px] text-slate-600"
                            >
                              {doc}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="text-xs text-slate-600">
              <span className="font-semibold text-[#132238]">Legal Basis: </span>
              {plan.legalRefs?.join(' • ')}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onNavigateTab('draft')}
                className="rounded-lg bg-[#C26D1F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#a95c17] cursor-pointer"
              >
                Draft Notice / Complaint
              </button>
              <button
                onClick={() => onNavigateTab('lawyers')}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#132238] hover:bg-slate-50 cursor-pointer"
              >
                Consult Verified Lawyer
              </button>
            </div>
          </div>

          <DisclaimerBanner compact text={plan.disclaimer} />
        </div>
      )}
    </div>
  );
}
