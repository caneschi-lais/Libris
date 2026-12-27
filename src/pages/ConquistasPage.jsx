import React, { useState, useMemo } from 'react';
import {
  TrophyIcon as Trophy,
  LockClosedIcon as Lock,
  CheckCircleIcon as CheckCircle2
} from '@heroicons/react/24/outline';
import { useBooksContext } from '../context/BooksContext';
import BadgeItem from '../components/BadgeItem';

export default function ConquistasPage() {
  const { metrics, isLoading } = useBooksContext();
  const [filtro, setFiltro] = useState('todas');

  const conquistas = metrics?.conquistas || [];
  const total = conquistas.length;
  const desbloqueadas = useMemo(
    () => conquistas.filter((c) => c.unlocked).length,
    [conquistas]
  );
  const percentual = total > 0 ? Math.round((desbloqueadas / total) * 100) : 0;

  const conquistasFiltradas = useMemo(() => {
    if (filtro === 'desbloqueadas') return conquistas.filter((c) => c.unlocked);
    if (filtro === 'bloqueadas') return conquistas.filter((c) => !c.unlocked);
    return conquistas;
  }, [conquistas, filtro]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Cabeçalho e Progresso Geral */}
      <div className="bg-base-200 border border-base-300 rounded-3xl p-4 sm:p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-base-content flex items-center gap-2.5">
            <Trophy className="h-7 w-7 text-warning" />
            Minhas Conquistas
          </h2>
          <p className="text-xs sm:text-sm text-base-content/60">
            Acompanhe todas as medalhas desbloqueadas exclusivamente na sua estante.
          </p>
        </div>

        <div className="w-full md:w-72 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-base-content/70">Progresso Geral</span>
            <span className="text-primary">
              {desbloqueadas}/{total} ({percentual}%)
            </span>
          </div>
          <progress
            className="progress progress-primary w-full h-3"
            value={desbloqueadas}
            max={total || 1}
          ></progress>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setFiltro('todas')}
          className={`btn btn-sm rounded-xl font-semibold ${
            filtro === 'todas' ? 'btn-primary text-white' : 'btn-ghost bg-base-200 border border-base-300'
          }`}
        >
          Todas ({total})
        </button>
        <button
          onClick={() => setFiltro('desbloqueadas')}
          className={`btn btn-sm rounded-xl font-semibold gap-1.5 ${
            filtro === 'desbloqueadas' ? 'btn-success text-white' : 'btn-ghost bg-base-200 border border-base-300'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          Desbloqueadas ({desbloqueadas})
        </button>
        <button
          onClick={() => setFiltro('bloqueadas')}
          className={`btn btn-sm rounded-xl font-semibold gap-1.5 ${
            filtro === 'bloqueadas' ? 'btn-neutral text-white' : 'btn-ghost bg-base-200 border border-base-300'
          }`}
        >
          <Lock className="w-4 h-4" />
          Bloqueadas ({total - desbloqueadas})
        </button>
      </div>

      {/* Grade de Conquistas */}
      {conquistasFiltradas.length === 0 ? (
        <div className="card bg-base-200 border border-base-300 rounded-3xl p-12 text-center">
          <p className="text-sm text-base-content/60">
            {filtro === 'desbloqueadas'
              ? 'Você ainda não desbloqueou nenhuma conquista. Continue lendo e registrando seus livros!'
              : 'Parabéns! Você já desbloqueou todas as conquistas disponíveis!'}
          </p>
        </div>
      ) : (
        <div className="card bg-base-200 border border-base-300 p-4 sm:p-6 shadow-xl rounded-3xl">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-5">
            {conquistasFiltradas.map((conquista) => (
              <BadgeItem key={conquista.id} conquista={conquista} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
