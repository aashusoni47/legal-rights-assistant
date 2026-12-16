import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Send,
  Shield,
  Lock,
  BookMarked,
  ExternalLink,
  Trash2,
  Save,
  Sparkles,
  Scale,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { encryptChatPayload, decryptChatPayload } from '../utils/crypto';
import { useAuth } from '../context/AuthContext';
import DisclaimerBanner from '../components/DisclaimerBanner';

const SAMPLE_QUESTIONS = [
  'My landlord is refusing to return my security deposit. What can I do?',
  'Someone scammed ₹18,000 via fake UPI link. What sections & steps apply?',
  'Police at the local station refused to file my FIR. How do I escalate?',
  'An e-commerce site sent a defective laptop and denied a refund.',
];

export default function LegalQAPage({ onOpenAuth }) {
  const { user } = useAuth();
  const [question, setQuestion] = useState('');
  const [language, setLanguage] = useState('English');
  const [persona, setPersona] = useState(user?.persona || 'citizen');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [vaultChats, setVaultChats] = useState([]);
  const [activeVaultId, setActiveVaultId] = useState(null);
  const [vaultStatus, setVaultStatus] = useState('');

  useEffect(() => {
    if (user) {
      loadVaultChats();
    } else {
      setVaultChats([]);
    }
  }, [user]);

  async function loadVaultChats() {
    try {
      const data = await apiRequest('/legal/chats');
      setVaultChats(data.chats || []);
    } catch {
      setVaultChats([]);
    }
  }

  async function handleAsk(customQuestion) {
    const q = (customQuestion ?? question).trim();
    if (!q || loading) return;
    setQuestion('');
    const userMsg = { role: 'user', text: q, timestamp: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const data = await apiRequest('/legal/qa', {
        method: 'POST',
        body: JSON.stringify({ question: q, language, persona }),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.answer,
          citations: data.citations || [],
          relatedCases: data.relatedCases || [],
          disclaimer: data.disclaimer,
          mode: data.mode,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `Error: ${err.message}`, citations: [], isError: true },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveToEncryptedVault() {
    if (!user) {
      onOpenAuth();
      return;
    }
    if (messages.length === 0) return;

    try {
      setVaultStatus('Encrypting locally with AES-256-GCM...');
      const firstUserMsg = messages.find((m) => m.role === 'user')?.text || 'Legal Q&A';
      const title = firstUserMsg.slice(0, 48) + (firstUserMsg.length > 48 ? '...' : '');
      const { ciphertext, iv } = await encryptChatPayload({ messages, persona, language });

      const res = await apiRequest('/legal/chats', {
        method: 'POST',
        body: JSON.stringify({ _id: activeVaultId, title, ciphertext, iv }),
      });
      setActiveVaultId(res.chat._id);
      setVaultStatus('Saved to E2E Encrypted Vault');
      await loadVaultChats();
      setTimeout(() => setVaultStatus(''), 3000);
    } catch (err) {
      setVaultStatus('Save failed: ' + err.message);
    }
  }

  async function handleOpenVaultChat(chat) {
    try {
      const decrypted = await decryptChatPayload(chat.ciphertext, chat.iv);
      setMessages(decrypted.messages || []);
      setPersona(decrypted.persona || 'citizen');
      setLanguage(decrypted.language || 'English');
      setActiveVaultId(chat._id);
      setVaultStatus('Decrypted locally in your browser');
      setTimeout(() => setVaultStatus(''), 2500);
    } catch {
      setVaultStatus('Cannot decrypt: key belongs to another browser device.');
    }
  }

  async function handleDeleteVaultChat(id, e) {
    e.stopPropagation();
    try {
      await apiRequest(`/legal/chats/${id}`, { method: 'DELETE' });
      if (activeVaultId === id) {
        setActiveVaultId(null);
      }
      await loadVaultChats();
    } catch (err) {
      setVaultStatus(err.message);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Sidebar: E2E Encrypted Vault & Settings */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[#132238] flex items-center gap-2 text-sm">
              <Sparkles className="h-4 w-4 text-[#C26D1F]" />
              Context &amp; Language
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
                Target User
              </label>
              <select
                value={persona}
                onChange={(e) => setPersona(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium bg-slate-50"
              >
                <option value="citizen">Citizen</option>
                <option value="student">Student</option>
                <option value="small_business">Small Business</option>
                <option value="law_intern">Law Intern</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
                Response Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium bg-slate-50"
              >
                <option value="English">English (Simple)</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
                <option value="Hinglish">Hinglish</option>
                <option value="Tamil">Tamil (தமிழ்)</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
              Common Questions
            </p>
            <div className="space-y-1.5">
              {SAMPLE_QUESTIONS.map((sq) => (
                <button
                  key={sq}
                  onClick={() => handleAsk(sq)}
                  className="w-full text-left rounded-lg border border-slate-200/80 bg-[#F8F6F1] px-3 py-2 text-xs text-slate-700 hover:border-[#132238] hover:bg-white transition cursor-pointer"
                >
                  {sq}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* End-to-End Encrypted Vault */}
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#132238] flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-emerald-700" />
              E2E Encrypted Chat Vault
            </h3>
            <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800">
              Zero-Knowledge
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Chats are encrypted inside your browser with Web Crypto (AES-256-GCM) before saving. The server only stores ciphertext.
          </p>

          {vaultStatus && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs text-emerald-800">
              {vaultStatus}
            </div>
          )}

          {!user ? (
            <button
              onClick={onOpenAuth}
              className="w-full rounded-lg border border-emerald-700/30 bg-emerald-50 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 transition cursor-pointer"
            >
              Sign In to Save &amp; Sync Encrypted Chats
            </button>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {vaultChats.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No saved encrypted chats yet.</p>
              ) : (
                vaultChats.map((chat) => (
                  <div
                    key={chat._id}
                    onClick={() => handleOpenVaultChat(chat)}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs cursor-pointer transition ${
                      activeVaultId === chat._id
                        ? 'border-emerald-600 bg-emerald-50/70'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="truncate pr-2">
                      <div className="font-medium text-slate-800 truncate">{chat.title}</div>
                      <div className="text-[10px] text-slate-400">
                        {new Date(chat.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      onClick={(e) => handleDeleteVaultChat(chat._id, e)}
                      className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                      title="Delete encrypted chat"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Main Q&A Thread */}
      <section className="lg:col-span-8 flex flex-col rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden min-h-[600px]">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 bg-slate-50/70">
          <div>
            <h1 className="font-serif text-2xl text-[#132238] leading-tight">
              Plain-Language Legal Q&amp;A
            </h1>
            <p className="text-xs text-slate-500">
              IPC / BNS, Consumer Protection Act, Rent Control, RTI &amp; Cyber Law explained simply
            </p>
          </div>
          {messages.length > 0 && (
            <button
              onClick={handleSaveToEncryptedVault}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/30 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              Save Encrypted
            </button>
          )}
        </div>

        <div className="p-4 border-b border-slate-100">
          <DisclaimerBanner compact />
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-14 px-4">
              <div className="h-14 w-14 rounded-2xl bg-[#132238]/5 flex items-center justify-center mb-4">
                <Scale className="h-7 w-7 text-[#132238]" />
              </div>
              <h3 className="text-base font-semibold text-[#132238]">
                Ask any everyday legal question in plain words
              </h3>
              <p className="mt-1.5 max-w-md text-xs text-slate-500 leading-relaxed">
                Get relevant BNS/IPC sections, consumer or tenancy protections, exact next steps, and verified source citations.
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3.5 ${
                    msg.role === 'user'
                      ? 'bg-[#132238] text-white text-sm'
                      : 'bg-[#F8F6F1] border border-slate-200/80 text-slate-800 text-sm'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <p>{msg.text}</p>
                  ) : (
                    <div className="space-y-3">
                      <div className="markdown-body">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                      </div>

                      {msg.citations?.length > 0 && (
                        <div className="pt-2.5 border-t border-slate-200/80">
                          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5 flex items-center gap-1">
                            <BookMarked className="h-3.5 w-3.5 text-[#C26D1F]" />
                            Statutory Citations &amp; Official Sources
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {msg.citations.map((c, i) => (
                              <a
                                key={i}
                                href={c.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#132238] hover:border-[#C26D1F]"
                              >
                                <span>{c.section}</span>
                                <ExternalLink className="h-3 w-3 text-slate-400" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {msg.relatedCases?.length > 0 && (
                        <div className="rounded-lg bg-white/80 border border-slate-200/80 p-2.5 text-xs">
                          <span className="font-semibold text-[#132238]">Related Precedent: </span>
                          {msg.relatedCases[0].caseName} ({msg.relatedCases[0].year}) —{' '}
                          <span className="text-slate-600">{msg.relatedCases[0].citizenTakeaway}</span>
                        </div>
                      )}

                      {msg.disclaimer && (
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 pt-1">
                          <Shield className="h-3 w-3 text-amber-600 shrink-0" />
                          <span>{msg.disclaimer}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-[#F8F6F1] border border-slate-200 px-4 py-3 text-xs text-slate-500 animate-pulse">
                Searching Indian statutes &amp; preparing plain-language explanation...
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="border-t border-slate-200 bg-white p-3.5 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Describe your legal question (e.g., 'Can police check my phone without a warrant?')"
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-[#132238] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C26D1F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#a95c17] transition cursor-pointer disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Ask
          </button>
        </form>
      </section>
    </div>
  );
}
