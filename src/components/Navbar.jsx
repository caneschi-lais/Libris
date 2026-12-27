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

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', shortLabel: 'Dashboard', Icon: ChartBarIcon },
  { to: '/estante', label: 'Minha Estante', shortLabel: 'Estante', Icon: BookOpenIcon },
  { to: '/conquistas', label: 'Conquistas', shortLabel: 'Conquistas', Icon: TrophyIcon }
];

/**
 * Componente Navbar global responsivo para mobile, tablet e desktop.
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
    <header className="navbar bg-base-200 border-b border-base-300 px-3 sm:px-6 py-2.5 sm:py-3 shadow-md sticky top-0 z-50 backdrop-blur-md bg-opacity-95 flex-col gap-2.5 md:flex-row md:gap-0">
      {/* Linha superior: Logo + Ações rápidas no mobile (ou Logo à esquerda no desktop) */}
      <div className="w-full md:flex-1 flex items-center justify-between gap-2">
        <NavLink to="/dashboard" className="flex items-center gap-2.5 min-w-0">
          <img
            src={logo}
            alt="Libris Logo"
            className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-lg object-contain shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-black tracking-tight text-base-content flex items-center gap-1.5">
              Libris <span className="badge badge-accent badge-xs font-semibold py-1.5 px-1.5">v1.0</span>
            </h1>
            <p className="text-[11px] text-gray-400 hidden lg:block truncate">
              Gerenciador Pessoal de Leituras & Métricas
            </p>
          </div>
        </NavLink>

        {/* Controles compactos no mobile (< md) */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <div className="dropdown dropdown-end">
            <div
              tabIndex={0}
              role="button"
              aria-label="Selecionar tema"
              className="btn btn-ghost btn-xs rounded-xl gap-1 font-semibold border border-base-300 bg-base-100 text-base-content animate-none px-2"
            >
              <CurrentThemeIcon className="w-3.5 h-3.5 text-primary" />
              <span className="text-[11px] text-accent max-w-[72px] truncate">{currentTheme.name}</span>
            </div>
            <ul
              tabIndex={0}
              className="dropdown-content z-[100] menu flex-col flex-nowrap p-2 shadow-2xl bg-base-200 border border-base-300 rounded-2xl w-48 max-h-72 overflow-y-auto mt-2"
            >
              {THEMES.map((t) => {
                const ThemeIcon = t.Icon || EyeIcon;
                return (
                  <li key={t.id}>
                    <button
                      onClick={() => setTheme(t.id)}
                      className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${theme === t.id ? 'bg-primary text-white shadow-sm' : 'text-base-content/60 hover:text-base-content hover:bg-base-300'}`}
                    >
                      <ThemeIcon className="w-4 h-4 shrink-0" />
                      <span>{t.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {user && (
            <button
              onClick={handleLogout}
              title="Sair da conta"
              aria-label="Sair da conta"
              className="btn btn-ghost btn-xs rounded-xl text-error hover:bg-error/10 px-2"
            >
              <ArrowRightOnRectangleIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Navegação Mobile em 3 colunas iguais (< md) */}
      <nav className="grid grid-cols-3 gap-1.5 w-full md:hidden" aria-label="Navegação principal">
        {NAV_ITEMS.map(({ to, shortLabel, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `font-semibold text-xs py-2 px-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                isActive
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-base-100/70 text-base-content/70 hover:text-base-content hover:bg-base-300'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{shortLabel}</span>
          </NavLink>
        ))}
      </nav>

      {/* Menu Desktop e Tablet (md+) */}
      <div className="hidden md:flex flex-none items-center gap-3 lg:gap-4">
        <ul className="menu menu-horizontal px-1 gap-1.5 lg:gap-2">
          {NAV_ITEMS.map(({ to, label, Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `font-semibold text-xs lg:text-sm px-3 lg:px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
                    isActive
                      ? 'bg-primary text-white shadow-md'
                      : 'text-base-content/60 hover:text-base-content hover:bg-base-300'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Dropdown de Temas */}
        <div className="dropdown dropdown-end">
          <div
            tabIndex={0}
            role="button"
            className="btn btn-ghost btn-sm rounded-xl gap-2 font-semibold border border-base-300 bg-base-100 hover:bg-base-300 text-base-content text-xs animate-none"
          >
            <CurrentThemeIcon className="w-4 h-4 text-primary" />
            <span className="hidden lg:inline">Tema:</span>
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
            <span className="hidden xl:inline-flex items-center gap-1.5 text-xs font-semibold text-base-content/80 max-w-[140px] truncate">
              <UserIcon className="w-4 h-4 text-primary shrink-0" />
              <span className="truncate">{user.nome}</span>
            </span>
            <button
              onClick={handleLogout}
              title="Sair da conta"
              className="btn btn-ghost btn-sm rounded-xl gap-1.5 text-xs font-semibold text-error hover:bg-error/10"
            >
              <ArrowRightOnRectangleIcon className="w-4 h-4" />
              <span className="hidden lg:inline">Sair</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
