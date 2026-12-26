import React from 'react';
import {
  BookOpenIcon as BookOpen,
  RectangleStackIcon as Layers,
  MusicalNoteIcon as Headphones,
  GlobeAltIcon as Compass,
  BookmarkIcon as Book,
  PencilSquareIcon as Edit3,
  TrashIcon as Trash2
} from '@heroicons/react/24/outline';
import capaPadrao from '../assets/capa-padrao.jpeg';

function getMediaIcon(media) {
  switch (media) {
    case 'Livro':
      return <BookOpen className="h-3.5 w-3.5 text-primary" />;
    case 'HQ':
      return <Layers className="h-3.5 w-3.5 text-secondary" />;
    case 'Audiobook':
      return <Headphones className="h-3.5 w-3.5 text-accent" />;
    case 'Mangá':
      return <Compass className="h-3.5 w-3.5 text-warning" />;
    default:
      return <Book className="h-3.5 w-3.5 text-primary" />;
  }
}

/**
 * Visualização em Grade com Capas da Estante do Libris.
 * Montado apenas quando o usuário seleciona o modo "Capas".
 */
export default function BookGrid({ books, onEdit, onDelete, onIncrementPage }) {
  return (
    <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {books.map((livro) => {
        const percentual =
          livro.total_paginas > 0
            ? Math.round(((livro.pagina_atual || 0) / livro.total_paginas) * 100)
            : 0;

        const isAudio = livro.tipo_midia === 'Audiobook';
        const unidade = isAudio ? 'min' : 'pág';

        let progressClass = 'progress-warning';
        let statusBadgeClass = 'badge-warning';
        if (livro.status_leitura === 'Lido') {
          progressClass = 'progress-success';
          statusBadgeClass = 'badge-success text-white';
        } else if (livro.status_leitura === 'Lendo') {
          progressClass = 'progress-primary';
          statusBadgeClass = 'badge-primary text-white';
        }

        return (
          <div
            key={livro.id}
            className="card bg-base-100 border border-base-300 rounded-2xl shadow-md hover:shadow-xl hover:border-primary/40 transition-all overflow-hidden flex flex-col"
          >
            {/* Capa do Livro */}
            <div className="relative aspect-[2/3] w-full bg-base-300/40 overflow-hidden">
              <img
                src={livro.capa_url || capaPadrao}
                alt={`Capa de ${livro.titulo}`}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = capaPadrao;
                }}
                className="w-full h-full object-cover"
              />

              {/* Badges sobrepostos no topo da capa */}
              <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-1.5">
                <span className={`badge badge-sm font-bold shadow ${statusBadgeClass}`}>
                  {livro.status_leitura}
                </span>
                {livro.possui_o_livro ? (
                  <span
                    className={`badge badge-sm font-semibold shadow border-none ${
                      livro.formato === 'Físico'
                        ? 'bg-primary text-white'
                        : 'bg-accent text-accent-content'
                    }`}
                  >
                    {livro.formato}
                  </span>
                ) : (
                  <span className="badge badge-sm bg-base-300/90 text-base-content font-medium shadow border-none">
                    Desejado
                  </span>
                )}
              </div>
            </div>

            {/* Corpo do Card */}
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <h4
                  className="font-bold text-sm text-base-content line-clamp-2 leading-snug"
                  title={livro.titulo}
                >
                  {livro.titulo}
                </h4>
                <p className="text-xs text-base-content/60 truncate" title={livro.autor}>
                  {livro.autor}
                </p>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-base-content/75 bg-base-200 px-2 py-0.5 rounded-lg">
                    {getMediaIcon(livro.tipo_midia)}
                    {livro.tipo_midia}
                  </span>
                  {livro.e_colecao && livro.nome_colecao && (
                    <span
                      className="badge badge-secondary badge-outline badge-xs font-semibold max-w-[140px] truncate"
                      title={`${livro.nome_colecao}${livro.volume_colecao ? ` #${livro.volume_colecao}` : ''}`}
                    >
                      {livro.nome_colecao}
                      {livro.volume_colecao ? ` #${livro.volume_colecao}` : ''}
                    </span>
                  )}
                </div>
              </div>

              {/* Progresso e Ações */}
              <div className="space-y-2.5 pt-2 border-t border-base-300/60">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-base-content/75">
                    <span>
                      {livro.status_leitura === 'Lido'
                        ? `${livro.total_paginas} ${unidade}`
                        : `${livro.pagina_atual || 0}/${livro.total_paginas} ${unidade}`}
                    </span>
                    <span>{livro.status_leitura === 'Lido' ? '100%' : `${percentual}%`}</span>
                  </div>
                  <progress
                    className={`progress w-full h-2 ${progressClass}`}
                    value={livro.status_leitura === 'Lido' ? 100 : percentual}
                    max="100"
                  ></progress>
                </div>

                <div className="flex items-center justify-between gap-1">
                  {livro.status_leitura !== 'Lido' ? (
                    <div className="join">
                      <button
                        onClick={() => onIncrementPage(livro, 10)}
                        className="btn btn-xs btn-outline btn-info font-bold join-item px-2"
                        title={`Incrementar +10 ${unidade}`}
                      >
                        +10
                      </button>
                      <button
                        onClick={() => onIncrementPage(livro, 50)}
                        className="btn btn-xs btn-outline btn-info font-bold join-item px-2"
                        title={`Incrementar +50 ${unidade}`}
                      >
                        +50
                      </button>
                      <button
                        onClick={() =>
                          onIncrementPage(livro, livro.total_paginas - (livro.pagina_atual || 0))
                        }
                        className="btn btn-xs btn-outline btn-success font-bold join-item px-2"
                        title="Marcar como Lido"
                      >
                        ✓
                      </button>
                    </div>
                  ) : (
                    <span className="text-[11px] font-semibold text-success">Concluído</span>
                  )}

                  <div className="flex items-center gap-0.5">
                    <button
                      onClick={() => onEdit(livro)}
                      className="btn btn-ghost btn-circle btn-xs text-info hover:bg-info/15"
                      title="Editar livro"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(livro.id)}
                      className="btn btn-ghost btn-circle btn-xs text-error hover:bg-error/15"
                      title="Remover livro"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
