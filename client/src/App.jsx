import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import LegalQAPage from './pages/LegalQAPage';
import ActionPlannerPage from './pages/ActionPlannerPage';
import DocumentAnalyserPage from './pages/DocumentAnalyserPage';
import AutoDraftPage from './pages/AutoDraftPage';
import CasesPage from './pages/CasesPage';
import LawyerConnectPage from './pages/LawyerConnectPage';
import RightsCardsPage from './pages/RightsCardsPage';

export default function App() {
  const [activeTab, setActiveTab] = useState('qa');
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col bg-[#F8F6F1]">
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenAuth={() => setAuthOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 py-6">
          {activeTab === 'qa' && <LegalQAPage onOpenAuth={() => setAuthOpen(true)} />}
          {activeTab === 'planner' && (
            <ActionPlannerPage onNavigateTab={(tab) => setActiveTab(tab)} />
          )}
          {activeTab === 'analyser' && <DocumentAnalyserPage />}
          {activeTab === 'draft' && <AutoDraftPage />}
          {activeTab === 'cases' && <CasesPage />}
          {activeTab === 'lawyers' && (
            <LawyerConnectPage onOpenAuth={() => setAuthOpen(true)} />
          )}
          {activeTab === 'rights' && <RightsCardsPage />}
        </main>

        <footer className="border-t border-slate-200/80 bg-white/80 py-4 text-center text-xs text-slate-500">
          NyayaSetu • Citizens, Students, Small Businesses &amp; Law Interns • Emergency Helplines: Police 112 | Cyber Fraud 1930 | Consumer 1915 | NALSA Free Legal Aid 15100
        </footer>

        <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      </div>
    </AuthProvider>
  );
}
