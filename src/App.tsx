import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { AppProvider } from '@/context/AppContext';
import { AnalysisHistoryPage } from '@/pages/AnalysisHistoryPage';
import { ClinicalDecisionSupportPage } from '@/pages/ClinicalDecisionSupportPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DoseCalculatorPage } from '@/pages/DoseCalculatorPage';
import { DrugDatabasePage } from '@/pages/DrugDatabasePage';
import { InteractionsPage } from '@/pages/InteractionsPage';
import { LandingPage } from '@/pages/LandingPage';
import { PatientDetailPage } from '@/pages/PatientDetailPage';
import { PatientsPage } from '@/pages/PatientsPage';
import { PharmacogenomicsPage } from '@/pages/PharmacogenomicsPage';
import { ReferencesPage } from '@/pages/ReferencesPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { SettingsPage } from '@/pages/SettingsPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/patients/:id" element={<PatientDetailPage />} />
            <Route path="/dose-calculator" element={<DoseCalculatorPage />} />
            <Route path="/pharmacogenomics" element={<PharmacogenomicsPage />} />
            <Route path="/drugs" element={<DrugDatabasePage />} />
            <Route path="/interactions" element={<InteractionsPage />} />
            <Route path="/cds" element={<ClinicalDecisionSupportPage />} />
            <Route path="/history" element={<AnalysisHistoryPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/references" element={<ReferencesPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
