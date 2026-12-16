import React from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';

export default function DisclaimerBanner({ compact = false, text }) {
  return (
    <div
      className={`rounded-xl border border-amber-300/70 bg-amber-50/85 text-amber-950 ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-sm'
      } flex items-start gap-2.5`}
    >
      <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
      <div className="leading-relaxed">
        <span className="font-semibold">Legal Disclaimer: </span>
        {text ||
          'NyayaSetu explains Indian laws, procedures, and document risks in simple language for educational & informational purposes. It is not formal legal advice. Consult a Bar Council–registered advocate for court representation.'}
      </div>
    </div>
  );
}

export function PrivacyBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-800">
      <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
      AES-256 E2E Encrypted Vault
    </span>
  );
}
