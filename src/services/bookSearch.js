/**
 * Serviço de busca de livros em cascata:
 * 1. Principal: Google Books API
 * 2. Secundária (fallback): Open Library API
 */

const GOOGLE_BOOKS_BASE_URL = 'https://www.googleapis.com/books/v1/volumes';
const OPEN_LIBRARY_BASE_URL = 'https://openlibrary.org/search.json';

function normalizeGoogleCoverUrl(imageLinks) {
  if (!imageLinks) return null;
  const raw =
    imageLinks.thumbnail ||
    imageLinks.smallThumbnail ||
    imageLinks.small ||
    imageLinks.medium ||
    null;

  if (!raw) return null;

  return raw
    .replace(/^http:\/\//i, 'https://')
    .replace(/&edge=curl/gi, '');
}

function isLikelyIsbn(query) {
  const cleaned = query.replace(/[-\s]/g, '');
  return /^(\d{10}|\d{13}|\d{9}[\dXx])$/.test(cleaned);
}

/**
 * Busca principal utilizando a Google Books API.
 *
 * @param {string} query - Título, autor ou ISBN
 * @returns {Promise<Array<Object>>}
 */
export async function searchGoogleBooks(query) {
  const trimmed = (query || '').trim();
  if (!trimmed) return [];

  const qParam = isLikelyIsbn(trimmed)
    ? `isbn:${trimmed.replace(/[-\s]/g, '')}`
    : trimmed;

  const params = new URLSearchParams({
    q: qParam,
    maxResults: '8',
    printType: 'books'
  });

  const apiKey = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY;
  if (apiKey) {
    params.set('key', apiKey);
  }

  const response = await fetch(`${GOOGLE_BOOKS_BASE_URL}?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Google Books retornou status ${response.status}`);
  }

  const data = await response.json();
  const items = Array.isArray(data.items) ? data.items : [];

  return items
    .map((item) => {
      const info = item.volumeInfo || {};
      const titulo = (info.title || '').trim();
      if (!titulo) return null;

      const autores = Array.isArray(info.authors) && info.authors.length > 0
        ? info.authors.join(', ')
        : '';

      const ano = info.publishedDate ? String(info.publishedDate).substring(0, 4) : null;

      return {
        externalId: `gb_${item.id}`,
        titulo,
        autor: autores,
        total_paginas: Number(info.pageCount) > 0 ? Number(info.pageCount) : null,
        capa_url: normalizeGoogleCoverUrl(info.imageLinks),
        ano_publicacao: ano,
        fonte: 'Google Books'
      };
    })
    .filter(Boolean);
}

/**
 * Busca secundária utilizando a Open Library API.
 *
 * @param {string} query - Título, autor ou ISBN
 * @returns {Promise<Array<Object>>}
 */
export async function searchOpenLibrary(query) {
  const trimmed = (query || '').trim();
  if (!trimmed) return [];

  const params = new URLSearchParams({
    q: trimmed,
    limit: '8',
    fields: 'key,title,author_name,number_of_pages_median,cover_i,first_publish_year'
  });

  const response = await fetch(`${OPEN_LIBRARY_BASE_URL}?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Open Library retornou status ${response.status}`);
  }

  const data = await response.json();
  const docs = Array.isArray(data.docs) ? data.docs : [];

  return docs
    .map((doc) => {
      const titulo = (doc.title || '').trim();
      if (!titulo) return null;

      const autores = Array.isArray(doc.author_name) && doc.author_name.length > 0
        ? doc.author_name.join(', ')
        : '';

      const capaUrl = doc.cover_i
        ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
        : null;

      return {
        externalId: `ol_${doc.key || titulo}`,
        titulo,
        autor: autores,
        total_paginas: Number(doc.number_of_pages_median) > 0 ? Number(doc.number_of_pages_median) : null,
        capa_url: capaUrl,
        ano_publicacao: doc.first_publish_year ? String(doc.first_publish_year) : null,
        fonte: 'Open Library'
      };
    })
    .filter(Boolean);
}

/**
 * Executa a busca em cascata: tenta Google Books primeiro e recorre automaticamente
 * à Open Library caso não encontre resultados ou ocorra falha.
 *
 * @param {string} query - Termo de busca
 * @returns {Promise<{ results: Array<Object>, source: string | null, usedFallback: boolean, warning: string | null }>}
 */
export async function searchBooksWithFallback(query) {
  let googleError = null;

  try {
    const googleResults = await searchGoogleBooks(query);
    if (googleResults.length > 0) {
      return {
        results: googleResults,
        source: 'Google Books',
        usedFallback: false,
        warning: null
      };
    }
  } catch (err) {
    googleError = err;
    console.warn('[Libris] Google Books indisponível, tentando Open Library:', err.message);
  }

  try {
    const olResults = await searchOpenLibrary(query);
    return {
      results: olResults,
      source: olResults.length > 0 ? 'Open Library' : null,
      usedFallback: true,
      warning: googleError
        ? 'Google Books indisponível no momento. Exibindo resultados da Open Library.'
        : null
    };
  } catch (olErr) {
    console.error('[Libris] Falha também na Open Library:', olErr.message);
    return {
      results: [],
      source: null,
      usedFallback: true,
      warning: 'Não foi possível consultar as APIs externas agora. Você pode cadastrar o livro manualmente abaixo.'
    };
  }
}

/**
 * Busca a melhor URL de capa para um livro existente (usado no enriquecimento em lote).
 * Tenta Google Books primeiro e recorre à Open Library se não encontrar capa.
 *
 * @param {string} titulo
 * @param {string} autor
 * @returns {Promise<string | null>}
 */
export async function findBestCoverForBook(titulo, autor) {
  const query = [titulo, autor].filter(Boolean).join(' ').trim();
  if (!query) return null;

  try {
    const gbResults = await searchGoogleBooks(query);
    const gbWithCover = gbResults.find((r) => r.capa_url);
    if (gbWithCover) return gbWithCover.capa_url;
  } catch {
    // Segue silenciosamente para a Open Library
  }

  try {
    const olResults = await searchOpenLibrary(query);
    const olWithCover = olResults.find((r) => r.capa_url);
    if (olWithCover) return olWithCover.capa_url;
  } catch {
    // Sem capa disponível nas APIs
  }

  return null;
}
