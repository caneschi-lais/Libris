import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { BooksProvider } from './context/BooksContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

// Carregamento sob demanda (Code Splitting por rota)
const Sobre = lazy(() => import('./pages/Sobre'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const EstantePage = lazy(() => import('./pages/EstantePage'));
const CadastroPage = lazy(() => import('./pages/CadastroPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ConquistasPage = lazy(() => import('./pages/ConquistasPage'));

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <span className="loading loading-spinner loading-lg text-primary"></span>
    </div>
  );
}

/**
 * Componente de Layout comum que renderiza o Navbar de navegação superior,
 * o container principal com as rotas ativas e o rodapé.
 */
function AppLayout() {
  const location = useLocation();
  const hideNavbar = ['/', '/login', '/registrar', '/redefinir-senha'].includes(location.pathname);

  // Garante que o tema salvo seja aplicado mesmo ao carregar na landing page
  useEffect(() => {
    const savedTheme = localStorage.getItem('libris-theme') || 'librisDark';
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-base-100 flex flex-col overflow-x-hidden">
      {/* Exibe a Navbar apenas nas rotas internas */}
      {!hideNavbar && <Navbar />}

      {/* Main Container */}
      <main className="flex-1 px-3 py-4 sm:px-6 sm:py-6 max-w-7xl mx-auto w-full">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Sobre />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/registrar" element={<RegisterPage />} />
            <Route path="/redefinir-senha" element={<ResetPasswordPage />} />
            <Route
              path="/estante"
              element={
                <PrivateRoute>
                  <EstantePage />
                </PrivateRoute>
              }
            />
            <Route
              path="/cadastro"
              element={
                <PrivateRoute>
                  <CadastroPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <DashboardPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/conquistas"
              element={
                <PrivateRoute>
                  <ConquistasPage />
                </PrivateRoute>
              }
            />
          </Routes>
        </Suspense>
      </main>

      {/* Footer Premium */}
      <footer className="footer footer-center p-4 bg-base-200 text-base-content border-t border-base-300 mt-12">
        <aside>
          <p className="text-xs text-gray-500">
            Libris © {new Date().getFullYear()} — Desenvolvido como Gerenciador Pessoal de Leituras & Métricas
          </p>
        </aside>
      </footer>
    </div>
  );
}

/**
 * Componente Raiz da Aplicação encapsulada no AuthProvider + BooksProvider
 * e Router para navegação multi-páginas.
 */
export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BooksProvider>
          <Router>
            <AppLayout />
          </Router>
        </BooksProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
