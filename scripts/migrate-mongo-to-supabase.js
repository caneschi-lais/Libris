import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/libris';
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

const EMAIL = process.env.MIGRATE_EMAIL;
const PASSWORD = process.env.MIGRATE_PASSWORD;
const USE_BACKUP = process.argv.includes('--from-backup');

function sanitizeBook(item, userId) {
  const possui = !!item.possui_o_livro;
  const eColecao = !!item.e_colecao;

  return {
    user_id: userId,
    titulo: (item.titulo || '').trim() || 'Sem título',
    autor: (item.autor || '').trim() || 'Desconhecido',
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
    volume_colecao: eColecao ? item.volume_colecao || null : null
  };
}

async function loadSourceBooks() {
  if (USE_BACKUP) {
    const backupPath = path.resolve('backups/livros.json');
    console.log(`Lendo livros do backup JSON: ${backupPath}`);
    const raw = fs.readFileSync(backupPath, 'utf-8');
    return JSON.parse(raw);
  }

  console.log(`Conectando ao MongoDB em ${MONGODB_URI}...`);
  await mongoose.connect(MONGODB_URI);
  const docs = await mongoose.connection.collection('books').find({}).sort({ createdAt: 1 }).toArray();
  await mongoose.disconnect();
  return docs;
}

async function main() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error('Erro: VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY precisam estar no .env.');
    process.exit(1);
  }

  if (!EMAIL || !PASSWORD) {
    console.error('Uso (PowerShell):');
    console.error('  $env:MIGRATE_EMAIL="seu@email.com"; $env:MIGRATE_PASSWORD="suasenha"; node scripts/migrate-mongo-to-supabase.js');
    console.error('  (adicione --from-backup no final para ler de backups/livros.json em vez do MongoDB)');
    process.exit(1);
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

  console.log(`Autenticando no Supabase como ${EMAIL}...`);
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: EMAIL.trim().toLowerCase(),
    password: PASSWORD
  });

  if (authError || !authData.user) {
    console.error('Falha ao autenticar no Supabase:', authError?.message || 'Usuário inválido');
    process.exit(1);
  }

  const userId = authData.user.id;
  const sourceBooks = await loadSourceBooks();
  console.log(`Encontrados ${sourceBooks.length} livros para migrar.`);

  if (sourceBooks.length === 0) {
    console.log('Nenhum livro encontrado. Encerrando.');
    return;
  }

  const payload = sourceBooks.map((item) => sanitizeBook(item, userId));
  const BATCH_SIZE = 100;
  let inserted = 0;

  for (let i = 0; i < payload.length; i += BATCH_SIZE) {
    const batch = payload.slice(i, i + BATCH_SIZE);
    const { error } = await supabase.from('books').insert(batch);
    if (error) {
      console.error(`Erro ao inserir lote ${i + 1}..${i + batch.length}:`, error.message);
      process.exit(1);
    }
    inserted += batch.length;
    console.log(`Migrados ${inserted}/${payload.length} livros...`);
  }

  console.log('Migração concluída com sucesso!');
}

main().catch((err) => {
  console.error('Erro inesperado na migração:', err);
  process.exit(1);
});
