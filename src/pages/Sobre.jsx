import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChartBarIcon as BarChart3,
  AdjustmentsHorizontalIcon as ToggleLeft,
  TrophyIcon,
  HeartIcon as Heart
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import { useThemeLogo } from '../hooks/useThemeLogo';

export default function Sobre() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const logo = useThemeLogo();

  return (
    <div className="min-h-[80vh] flex flex-col justify-center max-w-5xl mx-auto py-6 sm:py-12 px-2 sm:px-6 space-y-10 sm:space-y-16 animate-fadeIn">

      {/* Layout com a Logo (Grid de duas colunas no Desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center text-left">

        {/* Lado Esquerdo: Título, Subtítulo, Copy e Botão */}
        <div className="space-y-5 sm:space-y-6 order-2 md:order-1">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold">
            <Heart className="h-3.5 w-3.5 fill-primary" /> Foco na Leitura, Sem Distrações
          </div>

          <div className="space-y-2">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-base-content">
              Libris
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Onde suas leituras encontram seus dados.
            </p>
          </div>

          <p className="text-gray-400 text-sm md:text-base leading-relaxed">
            O Libris foi projetado como um refúgio analítico para os amantes da leitura. Longe do ruído das redes sociais, dos algoritmos de recomendação e da pressão por avaliações, este é o seu espaço privado para quantificar páginas, organizar volumes e visualizar o seu ritmo literário com total clareza e minimalismo. De livros físicos a mangás, gerencie sua jornada no seu próprio tempo.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row flex-wrap gap-3">
            {isAuthenticated ? (
              <button
                onClick={() => navigate('/dashboard')}
                className="btn btn-primary btn-md md:btn-lg w-full sm:w-auto shadow-xl text-white font-extrabold px-10 rounded-2xl hover:scale-105 transition-transform duration-200"
              >
                Acessar Minha Estante
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="btn btn-primary btn-md md:btn-lg w-full sm:w-auto shadow-xl text-white font-extrabold px-8 rounded-2xl hover:scale-105 transition-transform duration-200"
                >
                  Entrar
                </button>
                <button
                  onClick={() => navigate('/registrar')}
                  className="btn btn-outline btn-md md:btn-lg w-full sm:w-auto font-bold px-8 rounded-2xl hover:scale-105 transition-transform duration-200"
                >
                  Criar Conta
                </button>
              </>
            )}
          </div>
        </div>

        {/* Lado Direito: Logo Oficial do Libris com sombra profunda */}
        <div className="flex justify-center md:justify-end order-1 md:order-2">
          <div className="relative group max-w-[220px] sm:max-w-xs md:max-w-md w-full">
            <div className="absolute -inset-1.5 bg-gradient-to-r from-primary to-secondary rounded-3xl blur opacity-25 group-hover:opacity-35 transition duration-1000"></div>
            <img 
              src={logo} 
              alt="Libris Logo Oficial" 
              className="relative rounded-3xl shadow-2xl border border-base-300 w-full object-cover transition-all duration-500 hover:scale-[1.03] select-none"
            />
          </div>
        </div>

      </div>

      {/* Grid de Filosofia (no rodapé, alinhado à proposta fluida) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full pt-10 border-t border-base-300">
        <div className="flex flex-col items-start text-left space-y-2 p-5 bg-base-200/40 rounded-2xl border border-base-300/40 hover:border-primary/20 transition-all duration-300">
          <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
            <ToggleLeft className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-base-content">Zero Redes Sociais</h3>
          <p className="text-xs text-gray-400 leading-relaxed">Sem curtidas, feeds ou notificações barulhentas. Apenas você e seus livros.</p>
        </div>

        <div className="flex flex-col items-start text-left space-y-2 p-5 bg-base-200/40 rounded-2xl border border-base-300/40 hover:border-secondary/20 transition-all duration-300">
          <div className="p-2.5 bg-secondary/10 rounded-xl text-secondary">
            <BarChart3 className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-base-content">Métricas Precisas</h3>
          <p className="text-xs text-gray-400 leading-relaxed">Totalizadores de páginas lidas, tipos de mídias e metas de conclusão mensais.</p>
        </div>

        <div className="flex flex-col items-start text-left space-y-2 p-5 bg-base-200/40 rounded-2xl border border-base-300/40 hover:border-accent/20 transition-all duration-300">
          <div className="p-2.5 bg-accent/10 rounded-xl text-accent">
            <TrophyIcon className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-base-content">Conquistas Literárias</h3>
          <p className="text-xs text-gray-400 leading-relaxed">Desbloqueie medalhas exclusivas conforme conclui livros, sagas, páginas e desafios da sua jornada.</p>
        </div>
      </div>

    </div>
  );
}
