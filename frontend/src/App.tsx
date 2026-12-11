import React from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { AnnouncementTicker } from './components/common/AnnouncementTicker';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { AiAssistantDrawer } from './components/common/AiAssistantDrawer';
import { AppRoutes } from './routes/AppRoutes';

const AppContent: React.FC = () => {
  const location = useLocation();
  const isDashboardRoute = location.pathname.startsWith('/dashboard');

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-900 bg-slate-50 selection:bg-orange-500 selection:text-white">
      {/* Top Advisory Ticker (Global) */}
      <AnnouncementTicker />

      {/* Main Public Navbar (hidden on dashboard routes since DashboardLayout provides its own shell) */}
      {!isDashboardRoute && <Navbar />}

      {/* Main Viewport */}
      <div className="flex-1">
        <AppRoutes />
      </div>

      {/* Public Footer */}
      {!isDashboardRoute && <Footer />}

      {/* Floating 24/7 Multilingual AI Assistant */}
      <AiAssistantDrawer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppContent />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
