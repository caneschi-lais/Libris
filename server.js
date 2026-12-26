import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/libris';
const JWT_SECRET = process.env.JWT_SECRET || 'libris-dev-secret-change-in-production';

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Conexão com o MongoDB
mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('Conectado ao MongoDB com sucesso!');
    // Remove o índice único antigo apenas em `id` (caso exista) para permitir IDs independentes por usuário
    try {
      await mongoose.connection.collection('books').dropIndex('id_1');
      console.log('Índice legado id_1 removido da coleção books.');
    } catch (err) {
      if (err.codeName !== 'IndexNotFound' && err.code !== 27 && err.code !== 26) {
        console.warn('Aviso ao verificar índice legado id_1:', err.message);
      }
    }
  })
  .catch((err) => console.error('Erro ao conectar ao MongoDB:', err));

// 1. Schema do Usuário (apenas dados necessários: nome, email, senha)
const userSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  senha: { type: String, required: true }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// 2. Schema do Contador para Autoincremento (por usuário)
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 }
});
const Counter = mongoose.model('Counter', counterSchema);

/**
 * Função utilitária para obter o próximo ID incremental por usuário.
 *
 * @param {string} name Nome do sequenciador (ex: 'bookId_<userId>')
 * @returns {Promise<number>} O próximo número sequencial
 */
async function getNextSequenceValue(name) {
  const counter = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return counter.seq;
}

// 3. Schema do Livro (isolado por userId, mantendo ID numérico incremental por usuário)
const bookSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  id: { type: Number, required: true },
  titulo: { type: String, required: true, trim: true },
  autor: { type: String, required: true, trim: true },
  tipo_midia: { type: String, required: true, enum: ['Livro', 'HQ', 'Mangá', 'Audiobook'] },
  total_paginas: { type: Number, required: true, min: 1 },
  status_leitura: { type: String, required: true, enum: ['Não Lido', 'Lendo', 'Lido'] },
  pagina_atual: { type: Number, default: 0 },
  data_inicio: { type: String, default: null },
  data_termino: { type: String, default: null },
  possui_o_livro: { type: Boolean, default: false },
  formato: { type: String, default: null },
  e_colecao: { type: Boolean, default: false },
  nome_colecao: { type: String, default: null },
  volume_colecao: { type: String, default: null }
}, { timestamps: true });

bookSchema.index({ userId: 1, id: 1 }, { unique: true });

const Book = mongoose.model('Book', bookSchema);

// Middleware de Autenticação JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Acesso não autorizado. Faça login para continuar.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Sessão expirada ou inválida. Faça login novamente.' });
  }
}

function generateToken(user) {
  return jwt.sign(
    { userId: user._id.toString(), email: user.email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// === ROTAS DE AUTENTICAÇÃO ===

// POST: Cadastro de novo usuário
app.post('/api/auth/register', async (req, res) => {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !nome.trim() || !email || !email.trim() || !senha) {
      return res.status(400).json({ message: 'Preencha nome, e-mail e senha.' });
    }

    if (senha.length < 6) {
      return res.status(400).json({ message: 'A senha deve ter pelo menos 6 caracteres.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'Este e-mail já está cadastrado.' });
    }

    const hashedPassword = await bcrypt.hash(senha, 10);
    const user = await User.create({
      nome: nome.trim(),
      email: normalizedEmail,
      senha: hashedPassword
    });

    const token = generateToken(user);
    res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        nome: user.nome,
        email: user.email
      }
    });
  } catch (err) {
    console.error('Erro no cadastro:', err);
    res.status(500).json({ message: 'Erro ao criar conta.', error: err.message });
  }
});

// POST: Login de usuário existente
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ message: 'Informe e-mail e senha.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ message: 'E-mail ou senha incorretos.' });
    }

    const senhaValida = await bcrypt.compare(senha, user.senha);
    if (!senhaValida) {
      return res.status(401).json({ message: 'E-mail ou senha incorretos.' });
    }

    const token = generateToken(user);
    res.json({
      token,
      user: {
        id: user._id.toString(),
        nome: user.nome,
        email: user.email
      }
    });
  } catch (err) {
    console.error('Erro no login:', err);
    res.status(500).json({ message: 'Erro ao realizar login.', error: err.message });
  }
});

// GET: Validar sessão e retornar dados do usuário logado
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-senha');
    if (!user) {
      return res.status(401).json({ message: 'Usuário não encontrado.' });
    }
    res.json({
      user: {
        id: user._id.toString(),
        nome: user.nome,
        email: user.email
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Erro ao buscar usuário.', error: err.message });
  }
});

// === ROTAS DA API DE LIVROS (PROTEGIDAS POR USUÁRIO) ===

// GET: Retornar todos os livros do usuário logado
app.get('/api/books', authenticateToken, async (req, res) => {
  try {
    const books = await Book.find({ userId: req.userId }).sort({ createdAt: 1 });
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: 'Erro ao buscar livros.', error: err.message });
  }
});

// POST: Cadastrar um livro individual ou lote (append) para o usuário logado
app.post('/api/books', authenticateToken, async (req, res) => {
  try {
    const dados = req.body;
    const counterName = `bookId_${req.userId}`;

    if (Array.isArray(dados)) {
      const livrosFormatados = [];
      for (const item of dados) {
        const novoItem = { ...item, userId: req.userId };
        if (novoItem.id === undefined || novoItem.id === null) {
          novoItem.id = await getNextSequenceValue(counterName);
        } else {
          novoItem.id = Number(novoItem.id);
        }
        livrosFormatados.push(novoItem);
      }
      const livrosSalvos = await Book.insertMany(livrosFormatados);
      return res.status(201).json(livrosSalvos);
    }

    const novoDado = { ...dados, userId: req.userId };
    if (novoDado.id === undefined || novoDado.id === null) {
      novoDado.id = await getNextSequenceValue(counterName);
    } else {
      novoDado.id = Number(novoDado.id);
    }

    const novoLivro = new Book(novoDado);
    await novoLivro.save();
    res.status(201).json(novoLivro);
  } catch (err) {
    console.error("Erro ao salvar livro(s):", err);
    res.status(400).json({ message: 'Erro ao cadastrar livro(s).', error: err.message });
  }
});

// PUT: Atualizar um livro do usuário logado por ID de negócio (numérico)
app.put('/api/books/:id', authenticateToken, async (req, res) => {
  try {
    const idNegocio = Number(req.params.id);
    const novosDados = { ...req.body, id: idNegocio, userId: req.userId };
    delete novosDados._id;

    const livroAtualizado = await Book.findOneAndUpdate(
      { id: idNegocio, userId: req.userId },
      novosDados,
      { new: true, runValidators: true }
    );

    if (!livroAtualizado) {
      return res.status(404).json({ message: 'Livro não encontrado.' });
    }

    res.json(livroAtualizado);
  } catch (err) {
    res.status(400).json({ message: 'Erro ao atualizar livro.', error: err.message });
  }
});

// DELETE: Remover um livro do usuário logado por ID de negócio (numérico)
app.delete('/api/books/:id', authenticateToken, async (req, res) => {
  try {
    const idNegocio = Number(req.params.id);
    const livroRemovido = await Book.findOneAndDelete({ id: idNegocio, userId: req.userId });

    if (!livroRemovido) {
      return res.status(404).json({ message: 'Livro não encontrado.' });
    }

    res.json({ message: 'Livro removido com sucesso!', book: livroRemovido });
  } catch (err) {
    res.status(500).json({ message: 'Erro ao remover livro.', error: err.message });
  }
});

// POST: Importar múltiplos livros em lote (Backup JSON) apenas para o usuário logado
app.post('/api/books/import', authenticateToken, async (req, res) => {
  try {
    const livros = req.body;

    if (!Array.isArray(livros)) {
      return res.status(400).json({ message: 'O corpo da requisição deve ser uma lista de livros.' });
    }

    const counterName = `bookId_${req.userId}`;

    // 1. Limpa apenas os livros e o sequenciador do usuário atual
    await Book.deleteMany({ userId: req.userId });
    await Counter.findByIdAndUpdate(counterName, { seq: livros.length }, { upsert: true });

    // 2. Formata todos os livros reindexando seus IDs de 1 a N
    const livrosFormatados = livros.map((item, index) => {
      const possui = !!item.possui_o_livro;
      const eColecao = !!item.e_colecao;

      return {
        userId: req.userId,
        id: index + 1,
        titulo: (item.titulo || '').trim(),
        autor: (item.autor || '').trim(),
        tipo_midia: ['Livro', 'HQ', 'Mangá', 'Audiobook'].includes(item.tipo_midia) ? item.tipo_midia : 'Livro',
        total_paginas: Math.max(1, Number(item.total_paginas) || 0),
        status_leitura: ['Não Lido', 'Lendo', 'Lido'].includes(item.status_leitura) ? item.status_leitura : 'Não Lido',
        pagina_atual: Math.max(0, Number(item.pagina_atual) || 0),
        data_inicio: item.data_inicio || null,
        data_termino: item.data_termino || null,
        possui_o_livro: possui,
        formato: possui ? item.formato : null,
        e_colecao: eColecao,
        nome_colecao: eColecao ? (item.nome_colecao || '').trim() : null,
        volume_colecao: eColecao ? item.volume_colecao || '' : null,
      };
    });

    // 3. Insere todos em lote no banco
    const livrosSalvos = await Book.insertMany(livrosFormatados);
    res.json(livrosSalvos);
  } catch (err) {
    console.error("Erro na importação em lote:", err);
    res.status(500).json({ message: 'Erro ao importar lote de livros.', error: err.message });
  }
});

// Iniciando o servidor Express
app.listen(PORT, () => {
  console.log(`Servidor rodando e escutando na porta ${PORT}`);
});
