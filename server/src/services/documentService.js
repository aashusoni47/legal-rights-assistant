import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import PDFDocument from 'pdfkit';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { getChatModel, AI_DISCLAIMER } from './aiService.js';
import { hasLiveAI } from '../config/env.js';

export async function extractTextFromUpload(file) {
  const { originalname, mimetype, buffer } = file;
  const lower = originalname.toLowerCase();

  if (mimetype === 'application/pdf' || lower.endsWith('.pdf')) {
    const parsed = await pdfParse(buffer);
    return parsed.text || '';
  }

  if (
    mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    lower.endsWith('.docx')
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value || '';
  }

  return buffer.toString('utf8');
}

const CLAUSE_RISK_RULES = [
  {
    id: 'excessive-deposit',
    pattern: /(security deposit|deposit).{0,80}(6 months|six months|10 months|ten months|12 months|non-refundable)/i,
    severity: 'high',
    title: 'High or Non-Refundable Security Deposit',
    explanation:
      'The Model Tenancy Act recommends capping residential security deposits at 2 months’ rent. Non-refundable deposit clauses are often unfair and risky.',
    suggestion: 'Negotiate deposit down to 1–2 months and specify a clear refund timeline (e.g., within 15–30 days of handover).',
  },
  {
    id: 'arbitrary-eviction',
    pattern: /(evict|terminate|vacate).{0,90}(without notice|at any time|sole discretion|24 hours|immediately without)/i,
    severity: 'high',
    title: 'Immediate / No-Notice Termination or Eviction',
    explanation:
      'Allows one party to terminate or force vacation without reasonable prior notice, violating fair tenancy and contract norms.',
    suggestion: 'Insert a mutual 30-day (1-month) written notice clause for termination.',
  },
  {
    id: 'one-sided-penalty',
    pattern: /(forfeit|penalty|liquidated damages).{0,90}(entire deposit|100%|all amounts|sole discretion)/i,
    severity: 'medium',
    title: 'One-Sided Penalty or Deposit Forfeiture',
    explanation:
      'Automatic forfeiture of the entire deposit for minor breaches can be challenged as an unfair contract term (Pioneer Urban principle).',
    suggestion: 'Limit deductions strictly to documented, itemized unpaid bills or damage beyond normal wear and tear.',
  },
  {
    id: 'lock-in-asymmetry',
    pattern: /(lock-in|lock in)/i,
    severity: 'medium',
    title: 'Lock-In Period Check',
    explanation:
      'Verify that any lock-in period binds BOTH parties equally—if you cannot leave early, the landlord/vendor should also not terminate early.',
    suggestion: 'Ensure lock-in obligations and exit penalties are symmetric for both parties.',
  },
  {
    id: 'blanket-indemnity',
    pattern: /(indemnify|hold harmless).{0,80}(all claims|whatsoever|unlimited|irrespective of fault)/i,
    severity: 'medium',
    title: 'Broad / Unlimited Indemnity Clause',
    explanation:
      'Forces you to cover losses even when caused by the other party’s negligence.',
    suggestion: 'Restrict indemnity strictly to direct losses arising from your own proven breach or gross negligence.',
  },
  {
    id: 'unilateral-amendment',
    pattern: /(right to amend|modify terms|change rules).{0,60}(without prior notice|unilaterally|sole discretion)/i,
    severity: 'high',
    title: 'Unilateral Right to Modify Terms',
    explanation:
      'Allows the drafting party to alter fees or obligations after signing without your written consent.',
    suggestion: 'Require written mutual consent signed by both parties for any amendment.',
  },
];

const ESSENTIAL_TERMS_CHECKLIST = [
  { term: 'Notice Period for Termination', regex: /notice period|days.*notice|month.*notice/i },
  { term: 'Dispute Resolution / Jurisdiction', regex: /jurisdiction|arbitration|courts at|governing law/i },
  { term: 'Maintenance & Repair Responsibility', regex: /maintenance|structural repair|wear and tear/i },
  { term: 'Payment Schedule & Mode', regex: /payable|due date|upi|neft|bank transfer|monthly rent/i },
  { term: 'Refund Timeline', regex: /refund.{0,40}(days|handover|vacating)/i },
];

export async function analyzeLegalDocument({ text, documentType = 'Rental Agreement / Contract' }) {
  const cleanText = (text || '').trim();
  if (!cleanText || cleanText.length < 20) {
    throw new Error('Document text is too short to analyze. Please upload a valid PDF, DOCX, or paste contract text.');
  }

  const model = getChatModel();
  if (model) {
    try {
      const truncated = cleanText.slice(0, 12000);
      const prompt = `Analyze this ${documentType} for an ordinary Indian citizen or small business.
Identify risky or one-sided clauses, missing essential legal terms, and give an overall risk score (0-100).
Return ONLY valid JSON:
{
  "summary": "string",
  "overallRiskScore": 0,
  "riskLevel": "Low | Moderate | High",
  "riskyClauses": [
    { "severity": "high | medium | low", "title": "string", "excerpt": "string", "explanation": "string", "suggestion": "string" }
  ],
  "missingTerms": ["string"],
  "positiveProtections": ["string"]
}
Document text:
"""
${truncated}
"""`;
      const res = await model.invoke([
        new SystemMessage('You are an Indian contract review assistant. Return strict JSON only.'),
        new HumanMessage(prompt),
      ]);
      const raw = String(res.content).replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(raw);
      return {
        ...parsed,
        wordCount: cleanText.split(/\s+/).length,
        disclaimer: AI_DISCLAIMER,
        mode: hasLiveAI(),
      };
    } catch (err) {
      console.warn('[DocAnalyser] Live AI failed, using deterministic clause engine:', err.message);
    }
  }

  const riskyClauses = [];
  for (const rule of CLAUSE_RISK_RULES) {
    const match = cleanText.match(rule.pattern);
    if (match) {
      const idx = match.index || 0;
      const excerpt = cleanText.slice(Math.max(0, idx - 30), Math.min(cleanText.length, idx + 140)).trim();
      riskyClauses.push({
        severity: rule.severity,
        title: rule.title,
        excerpt: `"...${excerpt}..."`,
        explanation: rule.explanation,
        suggestion: rule.suggestion,
      });
    }
  }

  const missingTerms = ESSENTIAL_TERMS_CHECKLIST.filter((item) => !item.regex.test(cleanText)).map(
    (item) => item.term
  );

  const positiveProtections = ESSENTIAL_TERMS_CHECKLIST.filter((item) => item.regex.test(cleanText)).map(
    (item) => `${item.term} is addressed in the document`
  );

  const highCount = riskyClauses.filter((c) => c.severity === 'high').length;
  const medCount = riskyClauses.filter((c) => c.severity === 'medium').length;
  const score = Math.min(95, highCount * 24 + medCount * 12 + missingTerms.length * 8 + 10);
  const riskLevel = score >= 60 ? 'High' : score >= 35 ? 'Moderate' : 'Low';

  return {
    summary: `Scanned ${cleanText.split(/\s+/).length} words as ${documentType}. Found ${riskyClauses.length} potential clause risk(s) and ${missingTerms.length} missing standard protection(s).`,
    overallRiskScore: score,
    riskLevel,
    riskyClauses,
    missingTerms,
    positiveProtections,
    wordCount: cleanText.split(/\s+/).length,
    disclaimer: AI_DISCLAIMER,
    mode: 'clause-rule-engine',
  };
}

export async function generateLegalDraftText({ templateType, details }) {
  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const {
    senderName = '[Your Full Name]',
    senderAddress = '[Your Full Address & Contact]',
    recipientName = '[Recipient / Company / PIO Name]',
    recipientAddress = '[Recipient Address]',
    subject = 'Formal Legal Communication',
    facts = '[Describe key dates, invoice/agreement numbers, and events clearly]',
    amountOrRelief = '[Specify exact refund amount, action, or documents requested]',
    deadlineDays = '15',
  } = details || {};

  const model = getChatModel();
  if (model) {
    try {
      const prompt = `Draft a crisp, formal Indian ${templateType} using these details:
Date: ${today}
Sender: ${senderName}, ${senderAddress}
Recipient: ${recipientName}, ${recipientAddress}
Subject: ${subject}
Facts: ${facts}
Relief/Request: ${amountOrRelief}
Response Deadline: ${deadlineDays} days

Format cleanly as plain formal legal text ready for PDF/DOCX export with placeholders only where details are missing.`;

      const res = await model.invoke([
        new SystemMessage('You are an Indian legal drafting assistant. Produce formal, accurate drafts.'),
        new HumanMessage(prompt),
      ]);
      return {
        title: `${templateType} — ${subject}`,
        content: String(res.content).trim(),
        mode: hasLiveAI(),
        disclaimer: AI_DISCLAIMER,
      };
    } catch (err) {
      console.warn('[Drafting] Live AI failed, using statutory template:', err.message);
    }
  }

  let content = '';
  if (templateType === 'RTI Application') {
    content = `APPLICATION UNDER RIGHT TO INFORMATION ACT, 2005 (SECTION 6(1))

Date: ${today}

To,
The Public Information Officer (PIO),
${recipientName}
${recipientAddress}

Subject: Request for Information under Section 6(1) of the RTI Act, 2005 — ${subject}

Respected Sir/Madam,

I, ${senderName}, a citizen of India residing at ${senderAddress}, request the following official information/records under the Right to Information Act, 2005:

1. Background / Reference:
${facts}

2. Specific Information Requested:
${amountOrRelief}

3. Statutory Fee:
Application fee of Rs. 10/- is enclosed / paid online as prescribed under the RTI Rules.

4. Declaration:
I hereby declare that I am a citizen of India and that the information sought does not fall under any exemptions of Section 8 or Section 9 of the RTI Act, 2005. Kindly provide the certified information within 30 days as mandated under Section 7(1) of the Act.

Yours faithfully,
${senderName}
Address: ${senderAddress}`;
  } else if (templateType === 'Affidavit') {
    content = `AFFIDAVIT

I, ${senderName}, residing at ${senderAddress}, do hereby solemnly affirm and state on oath as follows:

1. That I am the deponent herein and am fully competent to swear this affidavit.
2. Subject Matter: ${subject}
3. That the facts pertaining to this matter are as under:
${facts}
4. That the relief / declaration sought is:
${amountOrRelief}
5. That the statements made above are true and correct to the best of my personal knowledge and belief, and nothing material has been concealed therefrom.

Verified at [City] on this ${today}.

DEPONENT
(${senderName})`;
  } else if (templateType === 'Consumer Complaint Letter') {
    content = `FORMAL CONSUMER GRIEVANCE & DEMAND LETTER
(Under Consumer Protection Act, 2019)

Date: ${today}

From:
${senderName}
${senderAddress}

To:
The Grievance Redressal Officer / Managing Director,
${recipientName}
${recipientAddress}

Subject: Formal Complaint Regarding Deficiency in Service / Defective Goods — ${subject}

Dear Sir/Madam,

1. I am writing as an aggrieved consumer regarding the following transaction/incident:
${facts}

2. Despite prior communication, the grievance remains unresolved, amounting to deficiency in service / unfair trade practice under Section 2(11) & 2(47) of the Consumer Protection Act, 2019.

3. Relief Demanded:
You are hereby requested to provide the following resolution within ${deadlineDays} days of receipt of this letter:
${amountOrRelief}

4. Please note that if this grievance is not resolved within ${deadlineDays} days, I shall be constrained to escalate this matter to the National Consumer Helpline (1915) and file a formal complaint before the District Consumer Disputes Redressal Commission via E-Daakhil for refund, compensation, and litigation costs.

Sincerely,
${senderName}
${senderAddress}`;
  } else {
    content = `LEGAL NOTICE
(Sent via Registered Post AD / Speed Post & Email)

Date: ${today}

FROM:
${senderName}
${senderAddress}

TO:
${recipientName}
${recipientAddress}

SUBJECT: ${subject}

Sir/Madam,

Under clear instructions and on my own behalf as the aggrieved party, I hereby serve upon you the following formal Legal Notice:

1. FACTS OF THE MATTER:
${facts}

2. LEGAL BREACH & LIABILITY:
Your actions/omissions constitute an unlawful withholding of lawful dues / breach of contractual and statutory obligations under applicable Indian laws.

3. DEMAND & NOTICE PERIOD:
You are hereby called upon to comply with the following within ${deadlineDays} days from the receipt of this Notice:
${amountOrRelief}

4. CONSEQUENCE OF NON-COMPLIANCE:
Kindly take notice that failing compliance within the stipulated ${deadlineDays} days, I shall be constrained to initiate appropriate civil, consumer, or criminal proceedings before the competent Court/Authority entirely at your risk as to costs and consequences.

A copy of this Notice is retained for record and future production before the Hon'ble Court.

Yours sincerely,
${senderName}
${senderAddress}`;
  }

  return {
    title: `${templateType} — ${subject}`,
    content,
    mode: 'statutory-template-engine',
    disclaimer: AI_DISCLAIMER,
  };
}

export async function buildPdfBuffer({ title, content }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 54, size: 'A4' });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(14).font('Helvetica-Bold').text(title, { align: 'center' });
    doc.moveDown(0.6);
    doc
      .fontSize(8.5)
      .font('Helvetica-Oblique')
      .fillColor('#555555')
      .text('Generated by NyayaSetu AI Legal Assistant — Review & verify facts before formal submission.', {
        align: 'center',
      });
    doc.moveDown(1.2);

    doc.fontSize(11).font('Helvetica').fillColor('#111111').text(content, {
      align: 'left',
      lineGap: 4,
    });

    doc.end();
  });
}

export async function buildDocxBuffer({ title, content }) {
  const lines = content.split(/\r?\n/);
  const paragraphs = [
    new Paragraph({
      text: title,
      heading: HeadingLevel.HEADING_2,
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: 'Draft generated by NyayaSetu Legal Assistant. Please verify all names, dates, and figures before signing.',
          italics: true,
          size: 18,
          color: '666666',
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 300 },
    }),
    ...lines.map(
      (line) =>
        new Paragraph({
          children: [new TextRun({ text: line, size: 22 })],
          spacing: { after: 100 },
        })
    ),
  ];

  const doc = new Document({
    sections: [{ properties: {}, children: paragraphs }],
  });

  return Packer.toBuffer(doc);
}
