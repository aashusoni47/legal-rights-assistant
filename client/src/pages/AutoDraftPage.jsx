import React, { useState } from 'react';
import { FilePenLine, Download, Copy, Check, FileText } from 'lucide-react';
import { apiRequest } from '../utils/api';
import DisclaimerBanner from '../components/DisclaimerBanner';

const TEMPLATE_TYPES = [
  'Legal Notice',
  'RTI Application',
  'Consumer Complaint Letter',
  'Affidavit',
];

export default function AutoDraftPage() {
  const [templateType, setTemplateType] = useState('Legal Notice');
  const [details, setDetails] = useState({
    senderName: '',
    senderAddress: '',
    recipientName: '',
    recipientAddress: '',
    subject: '',
    facts: '',
    amountOrRelief: '',
    deadlineDays: '15',
  });
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  function fillExample() {
    if (templateType === 'RTI Application') {
      setDetails({
        senderName: 'Priya Verma',
        senderAddress: 'B-14, Indiranagar, Bengaluru 560038',
        recipientName: 'Municipal Commissioner / BBMP Office',
        recipientAddress: 'N.R. Square, Bengaluru 560002',
        subject: 'Status of road repair work & sanctioned budget in Ward 82',
        facts: 'Road outside 12th Main Indiranagar has remained damaged since August 2026 despite complaint #BBMP-4910.',
        amountOrRelief:
          '1. Certified copy of work order & contractor name for Ward 82 road repairs.\n2. Total funds sanctioned and released.\n3. Expected completion date as per official record.',
        deadlineDays: '30',
      });
    } else {
      setDetails({
        senderName: 'Rohan Mehta',
        senderAddress: 'Flat 302, Green Park Residency, Pune 411001',
        recipientName: 'Mr. Suresh Patil (Landlord)',
        recipientAddress: '18, Koregaon Park, Pune 411001',
        subject: 'Refund of Security Deposit of Rs. 40,000/- for Flat 302',
        facts:
          'I vacated Flat 302 on 30 November 2026 after serving 30 days prior written notice and handing over keys in good condition.',
        amountOrRelief: 'Refund the full security deposit of Rs. 40,000/- via NEFT/UPI to the tenant’s bank account.',
        deadlineDays: '15',
      });
    }
  }

  async function handleGenerate(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/documents/draft', {
        method: 'POST',
        body: JSON.stringify({ templateType, details }),
      });
      setDraftTitle(data.title);
      setDraftContent(data.content);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleExport(format) {
    try {
      const res = await apiRequest(`/documents/export/${format}`, {
        method: 'POST',
        body: JSON.stringify({ title: draftTitle || templateType, content: draftContent }),
        rawResponse: true,
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nyayasetu-${templateType.toLowerCase().replace(/\s+/g, '-')}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(draftContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="font-serif text-3xl text-[#132238]">Auto-Drafting Studio</h1>
            <p className="text-xs text-slate-600 mt-1">
              Generate editable Legal Notices, RTI Applications, Consumer Complaints &amp; Affidavits and export as PDF or DOCX.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {TEMPLATE_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTemplateType(type)}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                templateType === type
                  ? 'border-[#132238] bg-[#132238] text-white'
                  : 'border-slate-200 bg-[#F8F6F1] text-slate-700 hover:border-slate-400'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={fillExample}
            className="text-xs font-semibold text-[#C26D1F] hover:underline cursor-pointer"
          >
            Fill Sample Details
          </button>
        </div>

        <form onSubmit={handleGenerate} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Your Full Name"
              value={details.senderName}
              onChange={(e) => setDetails({ ...details, senderName: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Recipient / PIO Name"
              value={details.recipientName}
              onChange={(e) => setDetails({ ...details, recipientName: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Your Address"
              value={details.senderAddress}
              onChange={(e) => setDetails({ ...details, senderAddress: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Recipient Address"
              value={details.recipientAddress}
              onChange={(e) => setDetails({ ...details, recipientAddress: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <input
            type="text"
            placeholder="Subject (e.g., Refund of Security Deposit / Defective Product)"
            value={details.subject}
            onChange={(e) => setDetails({ ...details, subject: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />

          <textarea
            rows={3}
            placeholder="Key Facts & Dates (invoice/order/agreement numbers, what happened)"
            value={details.facts}
            onChange={(e) => setDetails({ ...details, facts: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />

          <textarea
            rows={2}
            placeholder="Exact Relief / Information / Amount Demanded"
            value={details.amountOrRelief}
            onChange={(e) => setDetails({ ...details, amountOrRelief: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#C26D1F] py-2.5 text-sm font-semibold text-white hover:bg-[#a95c17] transition cursor-pointer disabled:opacity-60"
          >
            <FilePenLine className="h-4 w-4" />
            {loading ? 'Generating Draft...' : `Generate ${templateType}`}
          </button>
        </form>
      </div>

      <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="font-semibold text-[#132238] text-sm">
              {draftTitle || 'Editable Legal Draft Preview'}
            </h2>
            <p className="text-[11px] text-slate-500">
              You can edit the generated text directly below before exporting.
            </p>
          </div>
          {draftContent && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                onClick={() => handleExport('pdf')}
                className="inline-flex items-center gap-1 rounded-lg bg-[#132238] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1e3556] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                PDF
              </button>
              <button
                onClick={() => handleExport('docx')}
                className="inline-flex items-center gap-1 rounded-lg border border-[#132238] px-3 py-1.5 text-xs font-semibold text-[#132238] hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                DOCX
              </button>
            </div>
          )}
        </div>

        {!draftContent ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16 text-center">
            <FileText className="h-10 w-10 text-slate-300 mb-3" />
            <p className="text-sm font-medium text-slate-600">
              Select a template, click &ldquo;Fill Sample Details&rdquo; or enter your details, and generate your draft.
            </p>
          </div>
        ) : (
          <textarea
            rows={18}
            value={draftContent}
            onChange={(e) => setDraftContent(e.target.value)}
            className="w-full flex-1 rounded-xl border border-slate-200 bg-[#F8F6F1] p-4 font-mono text-xs leading-relaxed text-slate-800 focus:border-[#132238] focus:outline-none"
          />
        )}

        <DisclaimerBanner compact />
      </div>
    </div>
  );
}
