import React, { useState, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useBooksContext } from '../context/BooksContext';
import { useToast } from '../context/ToastContext';
import BookTable from '../components/BookTable';
import BookForm from '../components/BookForm';
import ConfirmModal from '../components/ConfirmModal';
import {
  PlusIcon as Plus,
  BookmarkIcon as Bookmark,
  ArrowDownTrayIcon as Download,
  ArrowUpTrayIcon as Upload,
  PhotoIcon,
  StopIcon
} from '@heroicons/react/24/outline';
import { criarLivro, validarLivro } from '../models/book';
import { findBestCoverForBook } from '../services/bookSearch';

export default function EstantePage() {
  const {
    books,
    atualizarLivro,
    removerLivro,
    importarLivros,
    isLoading
  } = useBooksContext();
  const { showToast } = useToast();

  // Estado local para controle do modal de edição e modais de confirmação
  const [livroEmEdicao, setLivroEmEdicao] = useState(null);
  const [livroParaExcluir, setLivroParaExcluir] = useState(null);
  const [importacaoPendente, setImportacaoPendente] = useState(null);
  const [confirmarBuscaCapas, setConfirmarBuscaCapas] = useState(false);

  // Estado para busca automática em lote de capas faltantes
  const [progressoCapas, setProgressoCapas] = useState(null); // { atual, total, encontradas, tituloAtual }
  const cancelarBuscaCapasRef = useRef(false);

  const livrosSemCapa = useMemo(
    () => books.filter((b) => !b.capa_url),
    [books]
  );

  const handleIniciarBuscaCapas = async () => {
    setConfirmarBuscaCapas(false);
    const alvos = [...livrosSemCapa];
    if (alvos.length === 0) return;

    cancelarBuscaCapasRef.current = false;
    let encontradas = 0;

    setProgressoCapas({
      atual: 0,
      total: alvos.length,
      encontradas: 0,
      tituloAtual: alvos[0].titulo
    });

    for (let i = 0; i < alvos.length; i++) {
      if (cancelarBuscaCapasRef.current) break;

      const livro = alvos[i];
      setProgressoCapas({
        atual: i + 1,
        total: alvos.length,
        encontradas,
        tituloAtual: livro.titulo
      });

      const capaUrl = await findBestCoverForBook(livro.titulo, livro.autor);
      if (capaUrl && !cancelarBuscaCapasRef.current) {
        const res = await atualizarLivro(livro.id, { capa_url: capaUrl });
        if (res?.success) {
          encontradas++;
        }
      }

      // Pequeno intervalo entre requisições para respeitar limites das APIs públicas
      if (i < alvos.length - 1 && !cancelarBuscaCapasRef.current) {
        await new Promise((resolve) => setTimeout(resolve, 350));
      }
    }

    const foiCancelado = cancelarBuscaCapasRef.current;
    setProgressoCapas(null);

    if (foiCancelado) {
      showToast(`Busca interrompida. ${encontradas} capa(s) salva(s) até o momento.`, 'info');
    } else if (encontradas > 0) {
      showToast(`${encontradas} de ${alvos.length} capa(s) encontrada(s) e salva(s)!`, 'success', 5000);
    } else {
      showToast('Nenhuma nova capa encontrada nas APIs para os livros selecionados.', 'warning');
    }
  };

  // Manipulador de incremento de progresso rápido de leitura
  const handleIncrementPage = async (livro, quant) => {
    const novaPagina = Math.min(livro.total_paginas, (livro.pagina_atual || 0) + quant);
    const novoStatus = novaPagina === livro.total_paginas ? 'Lido' : 'Lendo';

    const resultado = await atualizarLivro(livro.id, {
      pagina_atual: novaPagina,
      status_leitura: novoStatus,
      data_termino: novoStatus === 'Lido' ? new Date().toISOString().split('T')[0] : livro.data_termino
    });

    if (resultado?.success) {
      if (novoStatus === 'Lido') {
        showToast(`"${livro.titulo}" marcado como Lido!`, 'success');
      }
    } else if (resultado?.errors?.length) {
      showToast(resultado.errors[0], 'error');
    }
  };

  // Confirmação e remoção de livro
  const handleConfirmarExclusao = async () => {
    if (!livroParaExcluir) return;
    const { id, titulo } = livroParaExcluir;
    setLivroParaExcluir(null);

    const resultado = await removerLivro(id);
    if (resultado?.success) {
      showToast(`"${titulo}" removido da estante.`, 'info');
    } else {
      showToast(resultado?.error || 'Não foi possível remover o livro.', 'error');
    }
  };

  // Exportar backup completo dos livros em formato JSON
  const handleExportarBackup = () => {
    try {
      const jsonString = JSON.stringify(books, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      const dataHoje = new Date().toISOString().split('T')[0];
      link.href = url;
      link.download = `libris_backup_${dataHoje}.json`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast('Backup JSON exportado com sucesso!', 'success');
    } catch (err) {
      console.error('Erro ao exportar backup:', err);
      showToast('Erro ao exportar backup: ' + err.message, 'error');
    }
  };

  // Ler e validar arquivo JSON de backup antes de confirmar importação
  const handleImportarBackup = (e) => {
    const arquivo = e.target.files[0];
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onload = (event) => {
      try {
        const importados = JSON.parse(event.target.result);

        if (!Array.isArray(importados)) {
          showToast('O arquivo de backup deve conter uma lista de livros (array).', 'error');
          return;
        }

        const livrosValidados = [];
        const erros = [];

        importados.forEach((item, index) => {
          const livro = criarLivro(item);
          const { valido, erros: errosLivro } = validarLivro(livro);

          if (valido) {
            livrosValidados.push(livro);
          } else {
            erros.push(`Linha ${index + 1} ("${item.titulo || 'Sem Título'}"): ${errosLivro.join(', ')}`);
          }
        });

        if (livrosValidados.length === 0) {
          showToast('Nenhuma leitura válida encontrada no arquivo JSON.', 'error');
          return;
        }

        const resumoErros =
          erros.length > 0
            ? `\n\nAviso: ${erros.length} registro(s) com erro serão ignorados.`
            : '';

        setImportacaoPendente({
          livros: livrosValidados,
          mensagem: `Deseja importar ${livrosValidados.length} livro(s)? Isso substituirá todas as leituras atuais da sua estante.${resumoErros}`
        });
      } catch (err) {
        showToast('Erro ao ler arquivo JSON: ' + err.message, 'error');
      }
      e.target.value = '';
    };
    leitor.readAsText(arquivo);
  };

  const handleConfirmarImportacao = async () => {
    if (!importacaoPendente) return;
    const { livros } = importacaoPendente;
    setImportacaoPendente(null);

    const resultado = await importarLivros(livros);
    if (resultado?.success) {
      showToast(`${livros.length} leitura(s) importada(s) com sucesso!`, 'success');
    } else {
      showToast(resultado?.error || 'Erro ao importar backup no Supabase.', 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Cabeçalho da Estante */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-base-300 pb-4 gap-4">
        <h2 className="text-2xl md:text-3xl font-extrabold text-base-content flex items-center gap-2">
          <Bookmark className="h-7 w-7 text-primary" /> Minha Estante
        </h2>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          {/* Dropdown de Backup */}
          <div className="dropdown dropdown-end">
            <div tabIndex={0} role="button" className="btn btn-outline btn-sm md:btn-md font-semibold text-base-content/80 border-base-300">
              Backup
            </div>
            <ul tabIndex={0} className="dropdown-content z-[20] menu p-2 shadow-2xl bg-base-200 border border-base-300 rounded-2xl w-52 mt-1 space-y-1">
              <li>
                <button
                  onClick={handleExportarBackup}
                  className="text-xs font-semibold py-2.5 flex items-center gap-2 text-base-content hover:bg-base-300"
                >
                  <Download className="h-4 w-4 text-primary" /> Exportar JSON
                </button>
              </li>
              <li>
                <label className="text-xs font-semibold py-2.5 flex items-center gap-2 text-base-content hover:bg-base-300 cursor-pointer">
                  <Upload className="h-4 w-4 text-secondary" /> Importar JSON
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportarBackup}
                    className="hidden"
                  />
                </label>
              </li>
              {livrosSemCapa.length > 0 && (
                <li>
                  <button
                    onClick={() => setConfirmarBuscaCapas(true)}
                    disabled={Boolean(progressoCapas)}
                    className="text-xs font-semibold py-2.5 flex items-center gap-2 text-base-content hover:bg-base-300"
                  >
                    <PhotoIcon className="h-4 w-4 text-accent" />
                    Buscar capas ({livrosSemCapa.length})
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Link para o formulário de cadastro */}
          <Link
            to="/cadastro"
            className="btn btn-primary btn-sm md:btn-md font-bold shadow-md flex items-center gap-1.5 text-white"
          >
            <Plus className="h-4 w-4" /> Novo Livro
          </Link>
        </div>
      </div>

      {/* Banner de progresso da busca automática de capas */}
      {progressoCapas && (
        <div className="bg-base-200 border border-primary/40 rounded-2xl p-4 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fadeIn">
          <div className="flex-1 space-y-1.5 min-w-0">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-base-content flex items-center gap-2 truncate">
                <span className="loading loading-spinner loading-xs text-primary"></span>
                Buscando capas: {progressoCapas.atual}/{progressoCapas.total} ({progressoCapas.encontradas} encontradas)
              </span>
              <span className="text-primary shrink-0 ml-2">
                {Math.round((progressoCapas.atual / progressoCapas.total) * 100)}%
              </span>
            </div>
            <p className="text-[11px] text-base-content/60 truncate">
              Consultando: {progressoCapas.tituloAtual}
            </p>
            <progress
              className="progress progress-primary w-full h-2"
              value={progressoCapas.atual}
              max={progressoCapas.total}
            ></progress>
          </div>
          <button
            type="button"
            onClick={() => {
              cancelarBuscaCapasRef.current = true;
            }}
            className="btn btn-error btn-outline btn-xs sm:btn-sm rounded-xl gap-1.5 shrink-0"
          >
            <StopIcon className="h-4 w-4" /> Parar
          </button>
        </div>
      )}

      {/* Tabela / Grade de Listagem */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-4 bg-base-200 border border-base-300 rounded-3xl shadow-xl">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <p className="text-sm text-gray-400 font-semibold animate-pulse">Carregando estante de livros...</p>
        </div>
      ) : (
        <BookTable
          books={books}
          onEdit={setLivroEmEdicao}
          onDelete={setLivroParaExcluir}
          onIncrementPage={handleIncrementPage}
        />
      )}

      {/* Modal de Edição In-Place */}
      {livroEmEdicao && (
        <div className="modal modal-open animate-fadeIn">
          <div className="modal-box bg-base-200 border border-base-300 w-11/12 max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl rounded-3xl relative p-4 sm:p-6">
            <button
              onClick={() => setLivroEmEdicao(null)}
              className="btn btn-sm btn-circle btn-ghost absolute right-4 top-4 text-gray-400 hover:text-white"
            >
              ✕
            </button>
            <BookForm
              livro={livroEmEdicao}
              onCancel={() => setLivroEmEdicao(null)}
              onSubmit={async (novosDados) => {
                const resultado = await atualizarLivro(livroEmEdicao.id, novosDados);
                if (resultado.success) {
                  setLivroEmEdicao(null);
                  showToast('Alterações salvas com sucesso!', 'success');
                } else {
                  showToast(resultado.errors?.[0] || 'Erro ao salvar alterações.', 'error');
                }
              }}
            />
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      <ConfirmModal
        isOpen={Boolean(livroParaExcluir)}
        title="Remover livro da estante?"
        message={
          livroParaExcluir
            ? `Tem certeza que deseja excluir "${livroParaExcluir.titulo}"? Esta ação não pode ser desfeita.`
            : ''
        }
        confirmLabel="Remover"
        cancelLabel="Cancelar"
        variant="error"
        onConfirm={handleConfirmarExclusao}
        onCancel={() => setLivroParaExcluir(null)}
      />

      {/* Modal de Confirmação de Importação JSON */}
      <ConfirmModal
        isOpen={Boolean(importacaoPendente)}
        title="Confirmar importação de backup"
        message={importacaoPendente?.mensagem || ''}
        confirmLabel="Importar Backup"
        cancelLabel="Cancelar"
        variant="warning"
        onConfirm={handleConfirmarImportacao}
        onCancel={() => setImportacaoPendente(null)}
      />

      {/* Modal de Confirmação de Busca de Capas */}
      <ConfirmModal
        isOpen={confirmarBuscaCapas}
        title="Buscar capas automaticamente?"
        message={`Você possui ${livrosSemCapa.length} livro(s) sem capa. O Libris consultará o Google Books e a Open Library automaticamente para preencher as capas encontradas (você pode parar o processo a qualquer momento).`}
        confirmLabel="Buscar Capas"
        cancelLabel="Cancelar"
        variant="primary"
        onConfirm={handleIniciarBuscaCapas}
        onCancel={() => setConfirmarBuscaCapas(false)}
      />
    </div>
  );
}
