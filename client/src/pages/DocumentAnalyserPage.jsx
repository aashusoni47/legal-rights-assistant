import React, { useState } from 'react';
import {
  Upload,
  FileWarning,
  CheckCircle,
  AlertOctagon,
  Sparkles,
  FileText,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import DisclaimerBanner from '../components/DisclaimerBanner';

const SAMPLE_CONTRACT = `RESIDENTIAL RENTAL AGREEMENT
This Rental Agreement is made for a monthly rent of Rs. 22,000 payable on the 5th of every month via UPI.
1. Security Deposit: The Tenant shall pay an interest-free security deposit of 10 months rent (Rs. 2,20,000), which shall be non-refundable if the Tenant vacates within the 11-month lock-in period.
2. Termination & Eviction: The Landlord reserves the right to terminate this agreement and evict the Tenant immediately without notice at the Landlord's sole discretion.
3. Forfeiture: Any delay in rent beyond 3 days shall entitle the Landlord to forfeit the entire deposit and modify terms unilaterally without prior notice.
4. Indemnity: Tenant agrees to indemnify and hold harmless the Landlord against all claims whatsoever irrespective of fault.`;

export default function DocumentAnalyserPage() {
  const [file, setFile] = useState(null);
  const [pastedText, setPastedText] = useState('');
  const [documentType, setDocumentType] = useState('Rental / Lease Agreement');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleAnalyze(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('documentType', documentType);
      if (file) {
        formData.append('document', file);
      } else {
        formData.append('text', pastedText);
      }

      const data = await apiRequest('/documents/analyze', {
        method: 'POST',
        body: formData,
      });
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const analysis = result?.analysis;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div>
          <h1 className="font-serif text-3xl text-[#132238]">Document Analyser</h1>
          <p className="mt-1 text-xs text-slate-600">
            Upload a PDF, DOCX, or TXT contract (or paste text) to detect risky, one-sided clauses and missing legal protections.
          </p>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
              Document Category
            </label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option>Rental / Lease Agreement</option>
              <option>Employment / Internship Offer Letter</option>
              <option>Freelance / Vendor Service Contract</option>
              <option>Loan / Vendor Agreement</option>
            </select>
          </div>

          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-[#F8F6F1] p-5 text-center cursor-pointer hover:border-[#132238] transition">
            <Upload className="h-6 w-6 text-[#C26D1F] mb-2" />
            <span className="text-xs font-semibold text-[#132238]">
              {file ? file.name : 'Click to upload PDF, DOCX, or TXT (Max 8 MB)'}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5">
              Parsed securely via pdf-parse &amp; Mammoth
            </span>
            <input
              type="file"
              accept=".pdf,.docx,.txt"
              className="hidden"
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
              }}
            />
          </label>

          {file && (
            <button
              type="button"
              onClick={() => setFile(null)}
              className="text-xs text-red-600 hover:underline cursor-pointer"
            >
              Remove uploaded file &amp; paste text instead
            </button>
          )}

          {!file && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Or Paste Contract Text
                </label>
                <button
                  type="button"
                  onClick={() => setPastedText(SAMPLE_CONTRACT)}
                  className="text-xs font-semibold text-[#C26D1F] hover:underline cursor-pointer"
                >
                  Load Sample Risky Rent Agreement
                </button>
              </div>
              <textarea
                rows={7}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Paste clauses from your agreement here..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs leading-relaxed focus:border-[#132238] focus:outline-none"
              />
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (!file && pastedText.trim().length < 20)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#132238] py-2.5 text-sm font-semibold text-white hover:bg-[#1e3556] transition cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4 text-amber-400" />
            {loading ? 'Scanning Clauses...' : 'Scan for Risky Clauses'}
          </button>
        </form>
      </div>

      <div className="lg:col-span-7 space-y-4">
        {!analysis ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs h-full flex flex-col items-center justify-center">
            <FileText className="h-10 w-10 text-slate-300 mb-3" />
            <h3 className="text-base font-semibold text-[#132238]">
              Clause Risk Report Will Appear Here
            </h3>
            <p className="mt-1 max-w-md text-xs text-slate-500">
              Try clicking &ldquo;Load Sample Risky Rent Agreement&rdquo; on the left to see how NyayaSetu flags unfair security deposits, no-notice evictions, and missing terms.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs text-slate-500 font-medium">
                  Analyzed: {result.fileName} ({analysis.wordCount} words)
                </div>
                <h2 className="font-serif text-2xl text-[#132238]">Risk &amp; Missing Terms Report</h2>
                <p className="text-xs text-slate-600 mt-1">{analysis.summary}</p>
              </div>
              <div
                className={`rounded-2xl px-4 py-2.5 text-center border ${
                  analysis.riskLevel === 'High'
                    ? 'bg-red-50 border-red-200 text-red-800'
                    : analysis.riskLevel === 'Moderate'
                    ? 'bg-amber-50 border-amber-200 text-amber-800'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}
              >
                <div className="text-[11px] font-semibold uppercase">Risk Score</div>
                <div className="text-2xl font-bold">{analysis.overallRiskScore}/100</div>
                <div className="text-xs font-semibold">{analysis.riskLevel} Risk</div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[#132238] flex items-center gap-1.5">
                <AlertOctagon className="h-4 w-4 text-red-600" />
                Highlighted Risky Clauses ({analysis.riskyClauses?.length || 0})
              </h3>
              {analysis.riskyClauses?.length === 0 ? (
                <p className="text-xs text-emerald-700 bg-emerald-50 rounded-lg p-3">
                  No major red-flag clause patterns detected.
                </p>
              ) : (
                analysis.riskyClauses?.map((clause, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border p-4 space-y-1.5 ${
                      clause.severity === 'high'
                        ? 'border-red-200 bg-red-50/50'
                        : 'border-amber-200 bg-amber-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[#132238]">{clause.title}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          clause.severity === 'high'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {clause.severity} risk
                      </span>
                    </div>
                    {clause.excerpt && (
                      <p className="text-xs italic text-slate-600 bg-white/80 rounded-md p-2 border border-slate-200/70">
                        {clause.excerpt}
                      </p>
                    )}
                    <p className="text-xs text-slate-700">{clause.explanation}</p>
                    <p className="text-xs font-medium text-emerald-800">
                      Suggested fix: {clause.suggestion}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-amber-900 flex items-center gap-1.5 mb-2">
                  <FileWarning className="h-4 w-4 text-amber-700" />
                  Missing Essential Terms
                </h4>
                {analysis.missingTerms?.length === 0 ? (
                  <p className="text-xs text-slate-600">All essential standard terms appear covered.</p>
                ) : (
                  <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                    {analysis.missingTerms?.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-emerald-900 flex items-center gap-1.5 mb-2">
                  <CheckCircle className="h-4 w-4 text-emerald-700" />
                  Protections Found
                </h4>
                {analysis.positiveProtections?.length === 0 ? (
                  <p className="text-xs text-slate-600">Very few protective clauses detected.</p>
                ) : (
                  <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                    {analysis.positiveProtections?.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <DisclaimerBanner compact text={analysis.disclaimer} />
          </div>
        )}
      </div>
    </div>
  );
}
