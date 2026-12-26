import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { criarLivro, validarLivro } from '../models/book';
import { calculateMetrics } from '../utils/metrics';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

function sanitizeBookPayload(item, userId) {
  const possui = !!item.possui_o_livro;
  const eColecao = !!item.e_colecao;

  return {
    user_id: userId,
    titulo: (item.titulo || '').trim(),
    autor: (item.autor || '').trim(),
    tipo_midia: ['Livro', 'HQ', 'Mangá', 'Audiobook'].includes(item.tipo_midia)
      ? item.tipo_midia
      : 'Livro',
    total_paginas: Math.max(1, Number(item.total_paginas) || 1),
    status_leitura: ['Não Lido', 'Lendo', 'Lido'].includes(item.status_leitura)
      ? item.status_leitura
      : 'Não Lido',
    pagina_atual: Math.max(0, Number(item.pagina_atual) || 0),
    data_inicio: item.data_inicio || null,
    data_termino: item.data_termino || null,
    possui_o_livro: possui,
    formato: possui ? item.formato || null : null,
    e_colecao: eColecao,
    nome_colecao: eColecao ? (item.nome_colecao || '').trim() || null : null,
    volume_colecao: eColecao ? item.volume_colecao || null : null,
    capa_url: typeof item.capa_url === 'string' && item.capa_url.trim() ? item.capa_url.trim() : null
  };
}

/**
 * Hook especializado para gerenciar o estado dos livros do Libris integrando com o Supabase Postgres e expor métricas agregadas.
 */
export function useBooks() {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const booksRef = useRef(books);
  booksRef.current = books;
  const [achievementsCatalog, setAchievementsCatalog] = useState([]);
  const [unlockedAchievementIds, setUnlockedAchievementIds] = useState(() => new Set());
  const [isLoading, setIsLoading] = useState(true);

  // Carrega livros, catálogo de conquistas e conquistas desbloqueadas do usuário logado
  useEffect(() => {
    if (!user?.id) {
      setBooks([]);
      setUnlockedAchievementIds(new Set());
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);

    Promise.all([
      supabase.from('books').select('*').order('created_at', { ascending: true }),
      supabase.from('achievements').select('*'),
      supabase.from('user_achievements').select('achievement_id, unlocked_at')
    ]).then(([booksRes, catalogRes, userAchRes]) => {
      if (!active) return;

      if (booksRes.error) {
        console.error('[Libris] Erro ao carregar livros do Supabase:', booksRes.error);
      } else {
        setBooks(booksRes.data || []);
      }

      if (!catalogRes.error && catalogRes.data) {
        setAchievementsCatalog(catalogRes.data);
      }

      if (!userAchRes.error && userAchRes.data) {
        setUnlockedAchievementIds(new Set(userAchRes.data.map((r) => r.achievement_id)));
      }

      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [user?.id]);

  /**
   * Adiciona um novo livro ao Supabase e sincroniza o estado.
   */
  const adicionarLivro = useCallback(async (dadosLivro) => {
    if (!user?.id) {
      return { success: false, errors: ['Usuário não autenticado.'] };
    }

    const novoLivro = criarLivro(dadosLivro);
    const { valido, erros } = validarLivro(novoLivro);

    if (!valido) {
      return { success: false, errors: erros };
    }

    const payload = sanitizeBookPayload(novoLivro, user.id);
    const { data, error } = await supabase
      .from('books')
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.error('Erro ao adicionar livro:', error);
      return { success: false, errors: [error.message] };
    }

    setBooks((prevBooks) => [...prevBooks, data]);
    return { success: true, book: data };
  }, [user?.id]);

  /**
   * Adiciona múltiplos livros ao Supabase e sincroniza o estado.
   */
  const adicionarLivros = useCallback(async (listaDeLivros) => {
    if (!user?.id) {
      return { success: false, errors: ['Usuário não autenticado.'] };
    }

    const novosLivros = [];
    const errosAcumulados = [];

    listaDeLivros.forEach((dadosLivro, index) => {
      const novoLivro = criarLivro(dadosLivro);
      const { valido, erros } = validarLivro(novoLivro);

      if (!valido) {
        errosAcumulados.push(
          `Item ${index + 1} (${dadosLivro.titulo || 'Sem título'}): ${erros.join(', ')}`
        );
      } else {
        novosLivros.push(sanitizeBookPayload(novoLivro, user.id));
      }
    });

    if (errosAcumulados.length > 0) {
      return { success: false, errors: errosAcumulados };
    }

    const { data, error } = await supabase
      .from('books')
      .insert(novosLivros)
      .select();

    if (error) {
      console.error('Erro ao adicionar livros em lote:', error);
      return { success: false, errors: [error.message] };
    }

    setBooks((prevBooks) => [...prevBooks, ...(data || [])]);
    return { success: true, books: data || [] };
  }, [user?.id]);

  /**
   * Importa a lista completa de livros no Supabase, substituindo os livros do usuário atual (restauração de backup).
   */
  const importarLivros = useCallback(async (novaLista) => {
    if (!user?.id || !Array.isArray(novaLista)) return;

    try {
      setIsLoading(true);

      const { error: deleteError } = await supabase
        .from('books')
        .delete()
        .eq('user_id', user.id);

      if (deleteError) {
        throw deleteError;
      }

      if (novaLista.length === 0) {
        setBooks([]);
        setIsLoading(false);
        return { success: true, count: 0 };
      }

      const payload = novaLista.map((item) => sanitizeBookPayload(item, user.id));
      const { data, error: insertError } = await supabase
        .from('books')
        .insert(payload)
        .select();

      if (insertError) {
        throw insertError;
      }

      setBooks(data || []);
      setIsLoading(false);
      return { success: true, count: (data || []).length };
    } catch (err) {
      console.error('Erro ao importar backup:', err);
      setIsLoading(false);
      return { success: false, error: err.message };
    }
  }, [user?.id]);

  /**
   * Atualiza as informações de um livro existente no Supabase (suporta atualização completa ou parcial).
   */
  const atualizarLivro = useCallback(async (id, novosDados) => {
    if (!user?.id) {
      return { success: false, errors: ['Usuário não autenticado.'] };
    }

    const livroAtual = booksRef.current.find((b) => b.id === id);
    const dadosMesclados = livroAtual ? { ...livroAtual, ...novosDados } : novosDados;

    const payload = {
      ...sanitizeBookPayload(dadosMesclados, user.id),
      updated_at: new Date().toISOString()
    };
    delete payload.user_id;

    const { data, error } = await supabase
      .from('books')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar livro:', error);
      return { success: false, errors: [error.message] };
    }

    setBooks((prevBooks) => {
      const index = prevBooks.findIndex((b) => b.id === id);
      if (index === -1) return prevBooks;
      const novosLivros = [...prevBooks];
      novosLivros[index] = data;
      return novosLivros;
    });

    return { success: true, book: data };
  }, [user?.id]);

  /**
   * Remove um livro da lista por ID.
   */
  const removerLivro = useCallback(async (id) => {
    const { error } = await supabase
      .from('books')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erro ao remover livro do Supabase:', error);
      return { success: false, error: error.message };
    }

    setBooks((prevBooks) => prevBooks.filter((b) => b.id !== id));
    return { success: true };
  }, []);

  /**
   * Busca um livro pelo ID.
   */
  const buscarLivroPorId = useCallback(
    (id) => books.find((b) => b.id === id),
    [books]
  );

  const rawMetrics = useMemo(() => calculateMetrics(books), [books]);

  // Sincroniza novas conquistas desbloqueadas no Supabase (individual por usuário)
  useEffect(() => {
    if (!user?.id || isLoading || !rawMetrics?.conquistas) return;

    const newlyUnlocked = rawMetrics.conquistas.filter(
      (c) => c.unlocked && !unlockedAchievementIds.has(c.id)
    );

    if (newlyUnlocked.length === 0) return;

    const rows = newlyUnlocked.map((c) => ({
      user_id: user.id,
      achievement_id: c.id
    }));

    supabase
      .from('user_achievements')
      .upsert(rows, { onConflict: 'user_id,achievement_id', ignoreDuplicates: true })
      .then(({ error }) => {
        if (error) {
          console.error('[Libris] Erro ao salvar conquistas no Supabase:', error);
          return;
        }
        setUnlockedAchievementIds((prev) => {
          const next = new Set(prev);
          newlyUnlocked.forEach((c) => next.add(c.id));
          return next;
        });
      });
  }, [user?.id, isLoading, rawMetrics, unlockedAchievementIds]);

  // Mescla os dados do catálogo do banco (nome, descrição, imagem) e o status salvo do usuário
  const metrics = useMemo(() => {
    if (!rawMetrics?.conquistas) return rawMetrics;

    const catalogById = new Map(achievementsCatalog.map((a) => [a.id, a]));
    const conquistas = rawMetrics.conquistas.map((c) => {
      const dbAch = catalogById.get(c.id);
      const isUnlocked = c.unlocked || unlockedAchievementIds.has(c.id);
      return {
        ...c,
        name: dbAch?.nome || c.name,
        description: dbAch?.descricao || c.description,
        badgeName: dbAch?.imagem || c.badgeName,
        target: dbAch?.meta || c.target,
        unlocked: isUnlocked
      };
    });

    return { ...rawMetrics, conquistas };
  }, [rawMetrics, achievementsCatalog, unlockedAchievementIds]);

  return {
    books,
    adicionarLivro,
    adicionarLivros,
    importarLivros,
    atualizarLivro,
    removerLivro,
    buscarLivroPorId,
    metrics,
    isLoading
  };
}
