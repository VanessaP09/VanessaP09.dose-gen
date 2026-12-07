import React, { useState } from 'react';
import { CheckCircle2, Info, XCircle } from 'lucide-react';
import { SafetyDisclaimerBanner } from '@/components/clinical/SafetyDisclaimerBanner';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { useApp } from '@/context/AppContext';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toastMessage } = useApp();

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <SafetyDisclaimerBanner />
      <div className="flex flex-1">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar onMenuClick={() => setSidebarOpen(true)} />
          <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 md:p-6">
            {children}
          </main>
        </div>
      </div>

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-navy-900 px-4 py-3 text-sm text-white shadow-xl">
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-teal-400" />
          ) : toastMessage.type === 'error' ? (
            <XCircle className="h-4 w-4 text-rose-400" />
          ) : (
            <Info className="h-4 w-4 text-blue-300" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}
    </div>
  );
}
