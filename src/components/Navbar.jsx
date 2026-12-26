import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ChartBarIcon,
  BookOpenIcon,
  TrophyIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
  MoonIcon,
  SunIcon,
  SparklesIcon,
  EyeIcon,
  BoltIcon,
  FireIcon,
  GlobeAmericasIcon,
  SwatchIcon,
  BriefcaseIcon,
  PencilSquareIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import { getLogoForTheme } from '../hooks/useThemeLogo';

const THEMES = [
  { id: 'librisDark', name: 'Libris Dark', Icon: SparklesIcon },
  { id: 'librisLight', name: 'Libris Light', Icon: SunIcon },
  { id: 'caderno', name: 'Caderno', Icon: PencilSquareIcon },
  { id: 'light', name: 'Claro', Icon: SunIcon },
  { id: 'dark', name: 'Escuro', Icon: MoonIcon },
  { id: 'dracula', name: 'Dracula', Icon: MoonIcon },
  { id: 'synthwave', name: 'Synthwave', Icon: BoltIcon },
  { id: 'forest', name: 'Floresta', Icon: GlobeAmericasIcon },
  { id: 'sunset', name: 'Pôr do Sol', Icon: FireIcon },
  { id: 'halloween', name: 'Halloween', Icon: FireIcon },
  { id: 'business', name: 'Business', Icon: BriefcaseIcon },
  { id: 'night', name: 'Night', Icon: MoonIcon }
];

/**
 * Componente Navbar global para o Libris.
 * Exibe o logotipo, links principais de navegação e seletor de temas.
 */
export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('libris-theme') || 'librisDark';
    return THEMES.some((t) => t.id === saved) ? saved : 'librisDark';
  });

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('libris-theme', theme);
  }, [theme]);

  const currentTheme = THEMES.find(t => t.id === theme) || THEMES[0];
  const CurrentThemeIcon = currentTheme.Icon || SwatchIcon;
  const logo = getLogoForTheme(theme);

  return (
    <header className="navbar bg-base-200 border-b border-base-300 px-6 py-3 shadow-md sticky top-0 z-50 backdrop-blur-md bg-opacity-95 flex-col md:flex-row gap-4 md:gap-0">
      {/* Logotipo do Libris */}
      <div className="flex-1 flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
        <NavLink to="/dashboard" className="flex items-center gap-3">
          <img src={logo} alt="Libris Logo" width={60} height={60} className="rounded-lg object-contain" />
          <div>
            <h1 className="text-xl font-black tracking-tight text-base-content flex items-center gap-2">
              Libris <span className="badge badge-accent badge-xs font-semibold py-1.5 px-2">v1.0</span>
            </h1>
            <p className="text-4xs text-gray-400 hidden sm:block">Gerenciador Pessoal de Leituras & Métricas</p>
          </div>
        </NavLink>
      </div>

      {/* Menu de Navegação e Seletor de Tema */}
      <div className="flex-none flex items-center gap-3 md:gap-4 w-full md:w-auto justify-between md:justify-end">
        <ul className="menu menu-horizontal px-1 gap-2">
          <li>
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `font-semibold text-xs md:text-sm px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${isActive ? 'bg-primary text-white shadow-md' : 'text-base-content/60 hover:text-base-content hover:bg-base-300'
                }`}
            >
              <ChartBarIcon className="w-4 h-4" />
              <span>Dashboard</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/estante"
              className={({ isActive }) => `font-semibold text-xs md:text-sm px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${isActive ? 'bg-primary text-white shadow-md' : 'text-base-content/60 hover:text-base-content hover:bg-base-300'
                }`}
            >
              <BookOpenIcon className="w-4 h-4" />
              <span>Minha Estante</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/conquistas"
              className={({ isActive }) => `font-semibold text-xs md:text-sm px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${isActive ? 'bg-primary text-white shadow-md' : 'text-base-content/60 hover:text-base-content hover:bg-base-300'
                }`}
            >
              <TrophyIcon className="w-4 h-4" />
              <span>Conquistas</span>
            </NavLink>
          </li>
        </ul>

        {/* Dropdown de Temas do DaisyUI */}
        <div className="dropdown dropdown-end">
          <div
            tabIndex={0}
            role="button"
            className="btn btn-ghost btn-xs sm:btn-sm rounded-xl gap-2 font-semibold border border-base-300 bg-base-100 hover:bg-base-300 text-base-content text-xs animate-none"
          >
            <CurrentThemeIcon className="w-4 h-4 text-primary" />
            <span className="hidden sm:inline">Tema:</span>
            <span className="text-accent">{currentTheme.name}</span>
          </div>
          <ul
            tabIndex={0}
            className="dropdown-content z-[100] menu flex-col flex-nowrap p-2 shadow-2xl bg-base-200 border border-base-300 rounded-2xl w-48 max-h-80 overflow-y-auto mt-2"
          >
            {THEMES.map((t) => {
              const ThemeIcon = t.Icon || EyeIcon;
              return (
                <li key={t.id}>
                  <button
                    onClick={() => setTheme(t.id)}
                    className={`flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-xl transition-all ${theme === t.id ? 'bg-primary text-white shadow-sm' : 'text-base-content/60 hover:text-base-content hover:bg-base-300'}`}
                  >
                    <ThemeIcon className="w-4 h-4 shrink-0" />
                    <span>{t.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Usuário logado e botão de Sair */}
        {user && (
          <div className="flex items-center gap-2 pl-2 border-l border-base-300">
            <span className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold text-base-content/80">
              <UserIcon className="w-4 h-4 text-primary" />
              {user.nome}
            </span>
            <button
              onClick={handleLogout}
              title="Sair da conta"
              className="btn btn-ghost btn-xs sm:btn-sm rounded-xl gap-1.5 text-xs font-semibold text-error hover:bg-error/10"
            >
              <ArrowRightOnRectangleIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
