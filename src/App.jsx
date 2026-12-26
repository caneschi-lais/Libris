import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { BooksProvider } from './context/BooksContext';
import Sobre from './pages/Sobre';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import EstantePage from './pages/EstantePage';
import CadastroPage from './pages/CadastroPage';
import DashboardPage from './pages/DashboardPage';
import ConquistasPage from './pages/ConquistasPage';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

/**
 * Componente de Layout comum que renderiza o Navbar de navegação superior,
 * o container principal com as rotas ativas e o rodapé.
 */
function AppLayout() {
  const location = useLocation();
  const hideNavbar = ['/', '/login', '/registrar'].includes(location.pathname);

  // Garante que o tema salvo seja aplicado mesmo ao carregar na landing page
  useEffect(() => {
    const savedTheme = localStorage.getItem('libris-theme') || 'librisDark';
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-base-100 flex flex-col">
      {/* Exibe a Navbar apenas nas rotas internas */}
      {!hideNavbar && <Navbar />}

      {/* Main Container */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        <Routes>
          <Route path="/" element={<Sobre />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registrar" element={<RegisterPage />} />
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
 * Componente Raiz da Aplicação encapsulada no BooksProvider para dados globais
 * e Router para navegação multi-páginas.
 */
export default function App() {
  return (
    <AuthProvider>
      <BooksProvider>
        <Router>
          <AppLayout />
        </Router>
      </BooksProvider>
    </AuthProvider>
  );
}
