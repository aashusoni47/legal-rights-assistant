import React from 'react';
import {
  Scale,
  MessageSquareText,
  ListChecks,
  FileSearch,
  FilePenLine,
  Gavel,
  UserCheck,
  BookOpenCheck,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PrivacyBadge } from './DisclaimerBanner';

export const NAV_ITEMS = [
  { id: 'qa', label: 'Legal Q&A', icon: MessageSquareText },
  { id: 'planner', label: 'Action Planner', icon: ListChecks },
  { id: 'analyser', label: 'Doc Analyser', icon: FileSearch },
  { id: 'draft', label: 'Auto-Drafting', icon: FilePenLine },
  { id: 'cases', label: 'Case Insights', icon: Gavel },
  { id: 'lawyers', label: 'Lawyer Connect', icon: UserCheck },
  { id: 'rights', label: 'Know Your Rights', icon: BookOpenCheck },
];

export default function Navbar({ activeTab, setActiveTab, onOpenAuth }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#132238] text-amber-400 shadow-xs">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-2xl leading-none tracking-tight text-[#132238]">
                  NyayaSetu
                </span>
                <span className="hidden sm:inline-block rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                  Citizen Legal AI
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Plain-Language Rights, Procedures &amp; Document Help
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:block">
              <PrivacyBadge />
            </div>
            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-semibold text-[#132238]">{user.name}</div>
                  <div className="text-[11px] capitalize text-slate-500">
                    {user.persona?.replace('_', ' ')} • {user.city}
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#132238] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1e3556] transition cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In / E2E Vault
              </button>
            )}
          </div>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto pb-2.5 pt-1 no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#132238] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#132238]'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
