import React from 'react';
import {
  MagnifyingGlassIcon,
  TableCellsIcon,
  Squares2X2Icon
} from '@heroicons/react/24/outline';

/**
 * Subcomponente de cabeçalho da estante contendo campo de busca, ordenador, seletor de visualização e os selects de filtro cumulativos.
 */
export default function BookTableFilters({
  buscaTextual,
  setBuscaTextual,
  sortKey,
  setSortKey,
  filtroMidia,
  setFiltroMidia,
  filtroStatus,
  setFiltroStatus,
  filtroPosse,
  setFiltroPosse,
  viewMode,
  setViewMode
}) {
  return (
    <div className="flex flex-col xl:flex-row gap-4 items-stretch xl:items-center justify-between bg-base-200 p-4 border border-base-300 rounded-2xl shadow-sm">
      {/* Campo de Busca e Seletor de Ordenação */}
      <div className="flex flex-col sm:flex-row gap-3 flex-1 max-w-2xl">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
            <MagnifyingGlassIcon className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Buscar por título, autor ou coleção..."
            value={buscaTextual}
            onChange={(e) => setBuscaTextual(e.target.value)}
            className="input input-bordered input-sm w-full pl-9 bg-base-100 text-sm focus:border-primary text-base-content"
          />
        </div>

        <select
          value={sortKey}
          onChange={(e) => setSortKey(e.target.value)}
          className="select select-bordered select-sm bg-base-100 text-xs font-semibold sm:max-w-[200px] text-base-content"
          title="Ordenar estante"
        >
          <option value="titulo-asc">Título (A-Z)</option>
          <option value="titulo-desc">Título (Z-A)</option>
          <option value="autor-asc">Autor (A-Z)</option>
          <option value="paginas-desc">Páginas (Maior)</option>
          <option value="paginas-asc">Páginas (Menor)</option>
          <option value="progresso-desc">Progresso (Maior)</option>
        </select>
      </div>

      {/* Grupo de Filtros Selects */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-2.5 items-center w-full xl:w-auto xl:justify-end">
        {/* Filtro 1: Tipo de Mídia */}
        <div className="form-control w-full sm:w-auto">
          <select
            value={filtroMidia}
            onChange={(e) => setFiltroMidia(e.target.value)}
            className="select select-bordered select-xs md:select-sm w-full sm:w-auto bg-base-100 text-2xs md:text-xs font-semibold text-base-content focus:border-primary"
            title="Filtrar por Mídia"
          >
            <option value="todos">Mídia: Todos</option>
            <option value="Livro">Livro</option>
            <option value="HQ">HQ</option>
            <option value="Mangá">Mangá</option>
            <option value="Audiobook">Audiobook</option>
          </select>
        </div>

        {/* Filtro 2: Progresso de Leitura */}
        <div className="form-control w-full sm:w-auto">
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="select select-bordered select-xs md:select-sm w-full sm:w-auto bg-base-100 text-2xs md:text-xs font-semibold text-base-content focus:border-primary"
            title="Filtrar por Leitura"
          >
            <option value="todos">Leitura: Todos</option>
            <option value="Não Lido">Não Lido</option>
            <option value="Lendo">Lendo</option>
            <option value="Lido">Lido</option>
          </select>
        </div>

        {/* Filtro 3: Posse */}
        <div className="form-control w-full sm:w-auto">
          <select
            value={filtroPosse}
            onChange={(e) => setFiltroPosse(e.target.value)}
            className="select select-bordered select-xs md:select-sm w-full sm:w-auto bg-base-100 text-2xs md:text-xs font-semibold text-base-content focus:border-primary"
            title="Filtrar por Posse"
          >
            <option value="todos">Posse: Todos</option>
            <option value="tenho">Tenho o Livro</option>
            <option value="quero">Quero (Desejos)</option>
          </select>
        </div>

        {/* Alternador de Visualização: Tabela (sem capas) vs Grade (com capas) */}
        <div className="join border border-base-300 rounded-xl overflow-hidden bg-base-100 w-full sm:w-auto grid grid-cols-2 sm:inline-flex" role="group" aria-label="Modo de visualização">
          <button
            type="button"
            onClick={() => setViewMode('tabela')}
            title="Visualização em Tabela (sem capas)"
            className={`btn btn-xs md:btn-sm join-item border-none gap-1.5 font-semibold ${
              viewMode === 'tabela'
                ? 'btn-primary text-white'
                : 'btn-ghost text-base-content/60 hover:text-base-content'
            }`}
          >
            <TableCellsIcon className="h-4 w-4" />
            <span>Tabela</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('capas')}
            title="Visualização em Grade com Capas"
            className={`btn btn-xs md:btn-sm join-item border-none gap-1.5 font-semibold ${
              viewMode === 'capas'
                ? 'btn-primary text-white'
                : 'btn-ghost text-base-content/60 hover:text-base-content'
            }`}
          >
            <Squares2X2Icon className="h-4 w-4" />
            <span>Capas</span>
          </button>
        </div>
      </div>
    </div>
  );
}
