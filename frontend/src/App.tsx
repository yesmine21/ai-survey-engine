import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppShell } from './components/layout';
import {
  HomePage,
  PersonasPage,
  PersonaDetailPage,
  CreatePersonaPage,
  EditPersonaPage,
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
      <Routes>
        <Route element={<AppShell />}>
          {/* Home */}
          <Route path="/" element={<HomePage />} />

          {/* Personas */}
          <Route path="/personas" element={<PersonasPage />} />
          <Route path="/personas/new" element={<CreatePersonaPage />} />
          <Route path="/personas/:id" element={<PersonaDetailPage />} />
          <Route path="/personas/:id/edit" element={<EditPersonaPage />} />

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
    </BrowserRouter>
  );
}

export default App;
