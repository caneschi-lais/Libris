import React from 'react';
import {
  PencilSquareIcon as Edit3,
  TrashIcon as Trash2
} from '@heroicons/react/24/outline';
import { getMediaIcon } from '../utils/mediaIcons';

/**
 * Subcomponente representando uma única linha de dados do livro na tabela da estante.
 */
export default function BookTableRow({ livro, onEdit, onDelete, onIncrementPage }) {

  // Helper para percentual de progresso
  const getProgressoPercent = (l) => {
    if (!l.total_paginas || l.total_paginas <= 0) return 0;
    const pag = l.pagina_atual || 0;
    return Math.round((pag / l.total_paginas) * 100);
  };

  const percentual = getProgressoPercent(livro);
  const isAudio = livro.tipo_midia === 'Audiobook';
  const unidade = isAudio ? 'min' : 'pág';

  let progressoTexto = '';
  let progressClass = 'progress-primary';

  if (livro.status_leitura === 'Lido') {
    progressoTexto = 'Lido (100%)';
    progressClass = 'progress-success';
  } else if (livro.status_leitura === 'Lendo') {
    progressoTexto = `${isAudio ? 'Min.' : 'Pág.'} ${livro.pagina_atual}/${livro.total_paginas} (${percentual}%)`;
    progressClass = 'progress-primary';
  } else {
    progressoTexto = 'Não Iniciado (0%)';
    progressClass = 'progress-warning';
  }

  return (
    <tr className="hover:bg-base-300/20 transition-colors">
      {/* Título (com autor em subtítulo no mobile) */}
      <td className="font-semibold text-base-content max-w-[140px] sm:max-w-[200px] py-3 sm:py-4">
        <span className="block truncate text-xs sm:text-sm" title={livro.titulo}>{livro.titulo}</span>
        <span className="block sm:hidden text-[11px] font-normal text-base-content/60 truncate" title={livro.autor}>
          {livro.autor}
        </span>
      </td>

      {/* Autor */}
      <td className="text-base-content/80 max-w-[150px] truncate py-3 sm:py-4 hidden sm:table-cell">
        {livro.autor}
      </td>

      {/* Tipo de Mídia */}
      <td className="py-3 sm:py-4 hidden md:table-cell">
        <span className="flex items-center gap-1.5 text-xs font-medium text-base-content/80">
          {getMediaIcon(livro.tipo_midia)}
          {livro.tipo_midia}
        </span>
      </td>

      {/* Coleção */}
      <td className="py-3 sm:py-4 hidden xl:table-cell">
        {livro.e_colecao && livro.nome_colecao ? (
          <div
            className="badge badge-secondary badge-outline text-2xs font-semibold py-2.5 px-2.5 max-w-[150px]"
            title={livro.nome_colecao}
          >
            <span className="truncate w-full text-left">{livro.nome_colecao}</span>
          </div>
        ) : (
          <span className="text-gray-500 font-light text-sm">-</span>
        )}
      </td>

      {/* Volume */}
      <td className="py-3 sm:py-4 text-xs font-semibold text-base-content/80 hidden xl:table-cell">
        {livro.e_colecao && livro.volume_colecao ? (
          <span>{livro.volume_colecao}</span>
        ) : (
          <span className="text-gray-500 font-light">-</span>
        )}
      </td>

      {/* Formato / Posse */}
      <td className="py-3 sm:py-4 hidden lg:table-cell">
        {livro.possui_o_livro ? (
          <span className={`badge text-2xs font-semibold py-2 px-2.5 border-none ${livro.formato === 'Físico' ? 'bg-primary/15 text-primary' : 'bg-accent/15 text-accent'
            }`}>
            {livro.formato}
          </span>
        ) : (
          <span className="badge bg-base-300 text-gray-400 text-2xs font-medium py-2 px-2 border-none">
            Desejado
          </span>
        )}
      </td>

      {/* Páginas */}
      <td className="py-3 sm:py-4 text-xs font-semibold text-base-content/85 hidden lg:table-cell">
        {livro.total_paginas}
      </td>

      {/* Progresso */}
      <td className="py-3 sm:py-4">
        <div className="flex flex-col gap-1 w-full min-w-[90px] max-w-[220px]">
          <span className="text-[10px] sm:text-2xs font-bold text-base-content/80 truncate">{progressoTexto}</span>
          <progress
            className={`progress w-full h-2 sm:h-2.5 ${progressClass}`}
            value={livro.status_leitura === 'Lido' ? 100 : percentual}
            max="100"
          ></progress>
        </div>
      </td>

      {/* Ações */}
      <td className="py-3 sm:py-4 text-right">
        <div className="flex items-center justify-end gap-1 sm:gap-1.5">
          {/* Progresso Rápido (Apenas se não lido ou lendo) */}
          {livro.status_leitura !== 'Lido' && (
            <div className="join sm:mr-2 shadow-sm">
              <button
                onClick={() => onIncrementPage(livro, 10)}
                className="btn btn-xs btn-outline btn-info font-bold join-item px-1.5 sm:px-2"
                title={`Incrementar +10 ${unidade}`}
              >
                +10
              </button>
              <button
                onClick={() => onIncrementPage(livro, 50)}
                className="btn btn-xs btn-outline btn-info font-bold join-item hidden sm:inline-flex"
                title={`Incrementar +50 ${unidade}`}
              >
                +50
              </button>
              <button
                onClick={() => onIncrementPage(livro, livro.total_paginas - livro.pagina_atual)}
                className="btn btn-xs btn-outline btn-success font-bold join-item px-1.5 sm:px-2"
                title="Marcar como Lido"
              >
                ✓
              </button>
            </div>
          )}

          {/* Editar */}
          <button
            onClick={() => onEdit(livro)}
            className="btn btn-ghost btn-circle btn-xs md:btn-sm text-info hover:bg-info/15"
            title="Editar livro"
          >
            <Edit3 className="h-3.5 w-3.5 md:h-4 md:w-4" />
          </button>

          {/* Excluir */}
          <button
            onClick={() => onDelete(livro)}
            className="btn btn-ghost btn-circle btn-xs md:btn-sm text-error hover:bg-error/15"
            title="Remover livro"
          >
            <Trash2 className="h-3.5 w-3.5 md:h-4 md:w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
