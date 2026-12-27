import React from 'react';
import {
  PencilSquareIcon as Edit3,
  TrashIcon as Trash2
} from '@heroicons/react/24/outline';
import { getMediaIcon } from '../utils/mediaIcons';
import capaPadrao from '../assets/capa-padrao.webp';

/**
 * Visualização em Grade com Capas da Estante do Libris (cards compactos).
 * Montado apenas quando o usuário seleciona o modo "Capas".
 */
export default function BookGrid({ books, onEdit, onDelete, onIncrementPage }) {
  return (
    <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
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
            className="card bg-base-100 border border-base-300 rounded-2xl shadow-sm hover:shadow-lg hover:border-primary/40 transition-all overflow-hidden flex flex-col"
          >
            {/* Capa do Livro */}
            <div className="relative h-36 sm:h-40 w-full bg-base-300/40 overflow-hidden">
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
              <div className="absolute top-1.5 left-1.5 right-1.5 flex items-start justify-between gap-1">
                <span className={`badge badge-xs font-bold shadow py-2 px-1.5 text-[10px] ${statusBadgeClass}`}>
                  {livro.status_leitura}
                </span>
                {livro.possui_o_livro ? (
                  <span
                    className={`badge badge-xs font-semibold shadow border-none py-2 px-1.5 text-[10px] ${
                      livro.formato === 'Físico'
                        ? 'bg-primary text-white'
                        : 'bg-accent text-accent-content'
                    }`}
                  >
                    {livro.formato}
                  </span>
                ) : (
                  <span className="badge badge-xs bg-base-300/90 text-base-content font-medium shadow border-none py-2 px-1.5 text-[10px]">
                    Desejado
                  </span>
                )}
              </div>
            </div>

            {/* Corpo do Card */}
            <div className="p-2 flex-1 flex flex-col justify-between gap-1.5">
              <div className="space-y-0.5">
                <h4
                  className="font-bold text-xs text-base-content truncate leading-tight"
                  title={livro.titulo}
                >
                  {livro.titulo}
                </h4>
                <p className="text-[10px] text-base-content/60 truncate" title={livro.autor}>
                  {livro.autor}
                </p>

                <div className="flex flex-wrap items-center gap-1 pt-0.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-base-content/75 bg-base-200 px-1.5 py-0.5 rounded-md">
                    {getMediaIcon(livro.tipo_midia, 'h-3 w-3')}
                    {livro.tipo_midia}
                  </span>
                  {livro.e_colecao && livro.nome_colecao && (
                    <span
                      className="badge badge-secondary badge-outline badge-xs font-semibold max-w-[100px] truncate text-[9px]"
                      title={`${livro.nome_colecao}${livro.volume_colecao ? ` #${livro.volume_colecao}` : ''}`}
                    >
                      {livro.nome_colecao}
                      {livro.volume_colecao ? ` #${livro.volume_colecao}` : ''}
                    </span>
                  )}
                </div>
              </div>

              {/* Progresso e Ações */}
              <div className="space-y-1.5 pt-1.5 border-t border-base-300/60">
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] font-semibold text-base-content/75">
                    <span>
                      {livro.status_leitura === 'Lido'
                        ? `${livro.total_paginas} ${unidade}`
                        : `${livro.pagina_atual || 0}/${livro.total_paginas}`}
                    </span>
                    <span>{livro.status_leitura === 'Lido' ? '100%' : `${percentual}%`}</span>
                  </div>
                  <progress
                    className={`progress w-full h-1.5 ${progressClass}`}
                    value={livro.status_leitura === 'Lido' ? 100 : percentual}
                    max="100"
                  ></progress>
                </div>

                <div className="flex items-center justify-between gap-1">
                  {livro.status_leitura !== 'Lido' ? (
                    <div className="join">
                      <button
                        onClick={() => onIncrementPage(livro, 10)}
                        className="btn btn-xs h-5 min-h-0 px-1.5 text-[10px] btn-outline btn-info font-bold join-item"
                        title={`Incrementar +10 ${unidade}`}
                      >
                        +10
                      </button>
                      <button
                        onClick={() =>
                          onIncrementPage(livro, livro.total_paginas - (livro.pagina_atual || 0))
                        }
                        className="btn btn-xs h-5 min-h-0 px-1.5 text-[10px] btn-outline btn-success font-bold join-item"
                        title="Marcar como Lido"
                      >
                        ✓
                      </button>
                    </div>
                  ) : (
                    <span className="text-[10px] font-semibold text-success">Concluído</span>
                  )}

                  <div className="flex items-center">
                    <button
                      onClick={() => onEdit(livro)}
                      className="btn btn-ghost btn-circle btn-xs h-6 w-6 min-h-0 text-info hover:bg-info/15"
                      title="Editar livro"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(livro)}
                      className="btn btn-ghost btn-circle btn-xs h-6 w-6 min-h-0 text-error hover:bg-error/15"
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
