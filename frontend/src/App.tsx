import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppShell } from './components/layout';
import { ErrorBoundary } from './components/ui';
import {
  HomePage,
  PersonasPage,
  PersonaDetailPage,
  PersonaFeedbackHistoryPage,
  CreatePersonaPage,
  EditPersonaPage,
  GeneratePersonaPage,
  ServicesPage,
  ServiceDetailPage,
  CreateServicePage,
  EditServicePage,
  ChatPage,
  MessengerPage,
} from './pages';

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#fff',
            color: '#1f2937',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <ErrorBoundary>
        <Routes>
          <Route element={<AppShell />}>
            {/* Home */}
            <Route path="/" element={<HomePage />} />

            {/* Personas */}
            <Route path="/personas" element={<PersonasPage />} />
            <Route path="/personas/new" element={<CreatePersonaPage />} />
            <Route path="/personas/generate" element={<GeneratePersonaPage />} />
            <Route path="/personas/:id" element={<PersonaDetailPage />} />
            <Route path="/personas/:id/edit" element={<EditPersonaPage />} />
            <Route path="/personas/:personaId/feedback" element={<PersonaFeedbackHistoryPage />} />

            {/* Services */}
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/new" element={<CreateServicePage />} />
            <Route path="/services/:id" element={<ServiceDetailPage />} />
            <Route path="/services/:id/edit" element={<EditServicePage />} />

            {/* Chat & Messenger */}
            <Route path="/chat/:personaId" element={<ChatPage />} />
            <Route path="/messenger" element={<MessengerPage />} />
          </Route>
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default App;
