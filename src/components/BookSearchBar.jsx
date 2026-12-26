import React, { useState } from 'react';
import {
  MagnifyingGlassIcon as Search,
  SparklesIcon as Sparkles,
  BookOpenIcon as BookOpen,
  ArrowPathIcon as RefreshCw,
  XMarkIcon as X
} from '@heroicons/react/24/outline';
import { searchBooksWithFallback, searchOpenLibrary } from '../services/bookSearch';
import capaPadrao from '../assets/capa-padrao.jpeg';

/**
 * Barra de busca de livros via Google Books API (principal) com fallback para Open Library API.
 */
export default function BookSearchBar({ onSelectBook }) {
  const [termo, setTermo] = useState('');
  const [resultados, setResultados] = useState([]);
  const [fonteAtual, setFonteAtual] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [jaBuscou, setJaBuscou] = useState(false);
  const [aviso, setAviso] = useState('');

  const handleBuscar = async (e) => {
    if (e) e.preventDefault();
    if (!termo.trim()) return;

    setBuscando(true);
    setAviso('');
    setJaBuscou(true);

    const { results, source, warning } = await searchBooksWithFallback(termo);
    setResultados(results);
    setFonteAtual(source);
    if (warning) setAviso(warning);
    setBuscando(false);
  };

  const handleBuscarOpenLibrary = async () => {
    if (!termo.trim()) return;

    setBuscando(true);
    setAviso('');
    try {
      const results = await searchOpenLibrary(termo);
      setResultados(results);
      setFonteAtual(results.length > 0 ? 'Open Library' : null);
      if (results.length === 0) {
        setAviso('Nenhum livro encontrado na Open Library. Você pode cadastrar manualmente abaixo.');
      }
    } catch {
      setAviso('Não foi possível consultar a Open Library agora. Preencha manualmente abaixo.');
    }
    setBuscando(false);
  };

  const handleSelecionar = (livroApi) => {
    onSelectBook(livroApi);
    setResultados([]);
    setJaBuscou(false);
    setAviso('');
  };

  const handleLimparBusca = () => {
    setTermo('');
    setResultados([]);
    setFonteAtual(null);
    setJaBuscou(false);
    setAviso('');
  };

  return (
    <div className="bg-base-300/30 border border-base-300 rounded-2xl p-4 mb-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary shrink-0" />
          <span className="text-xs font-bold text-base-content">
            Preenchimento Rápido por Busca
          </span>
        </div>
        <span className="text-[10px] text-base-content/50 hidden sm:inline">
          Google Books → Open Library → Manual
        </span>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-base-content/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleBuscar();
              }
            }}
            placeholder="Digite título, autor ou ISBN..."
            className="input input-bordered input-sm w-full pl-9 pr-8 bg-base-100 text-xs sm:text-sm focus:border-primary"
          />
          {termo && (
            <button
              type="button"
              onClick={handleLimparBusca}
              title="Limpar busca"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={handleBuscar}
          disabled={buscando || !termo.trim()}
          className="btn btn-primary btn-sm text-white font-semibold gap-1.5"
        >
          {buscando ? (
            <span className="loading loading-spinner loading-xs"></span>
          ) : (
            <Search className="h-3.5 w-3.5" />
          )}
          Buscar
        </button>
      </div>

      {aviso && (
        <p className="text-[11px] text-warning font-medium">{aviso}</p>
      )}

      {/* Resultados encontrados */}
      {!buscando && resultados.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-[11px] text-base-content/60">
            <span>
              Resultados de <strong className="text-base-content">{fonteAtual}</strong> (clique para preencher):
            </span>
            {fonteAtual === 'Google Books' && (
              <button
                type="button"
                onClick={handleBuscarOpenLibrary}
                className="link link-primary text-[11px] font-semibold flex items-center gap-1"
              >
                <RefreshCw className="h-3 w-3" /> Buscar na Open Library
              </button>
            )}
          </div>

          <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
            {resultados.map((item) => (
              <button
                key={item.externalId}
                type="button"
                onClick={() => handleSelecionar(item)}
                className="w-full text-left flex items-center gap-3 p-2 rounded-xl bg-base-100 hover:bg-primary/10 border border-base-300 hover:border-primary/40 transition-all"
              >
                <img
                  src={item.capa_url || capaPadrao}
                  alt={item.titulo}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = capaPadrao;
                  }}
                  className="w-10 h-14 object-cover rounded-md border border-base-300 shrink-0 bg-base-200"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-base-content truncate">{item.titulo}</p>
                  <p className="text-[11px] text-base-content/60 truncate">
                    {item.autor || 'Autor não informado'}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-[10px] text-base-content/50">
                    {item.total_paginas && (
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3 w-3" /> {item.total_paginas} págs
                      </span>
                    )}
                    {item.ano_publicacao && <span>• {item.ano_publicacao}</span>}
                    <span className="badge badge-ghost badge-xs">{item.fonte}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mensagem quando não encontrou em nenhuma API */}
      {!buscando && jaBuscou && resultados.length === 0 && !aviso && (
        <p className="text-[11px] text-base-content/60">
          Nenhum livro encontrado no Google Books nem na Open Library. Preencha os dados manualmente abaixo.
        </p>
      )}
    </div>
  );
}
