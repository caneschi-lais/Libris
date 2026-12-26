# Auditoria Técnica e Guia de Refatoração — Libris

Análise completa do estado atual do projeto cobrindo **arquivos/dependências para remoção**, **otimização de performance e bundle**, **refatorações de código** e **melhorias de UX/arquitetura**.

---

## 1. Ganhos Rápidos de Performance (Maior Impacto)

### 1.1. Compressão de Imagens (~83 MB → < 1 MB)
> [!WARNING]
> Este é o maior gargalo de performance do projeto atualmente. Apenas os assets de imagem em `src/assets/` somam **~83 MB**, sendo baixados em tamanho gigante pelo navegador.

| Asset | Tamanho Atual | Uso Real na Tela | Ação Recomendada |
| :--- | :---: | :---: | :--- |
| 14 badges em `src/assets/badges/*.png` | **~69 MB** (4,4 a 5,6 MB **cada**) | `80×80 px` (`w-20 h-20`) | Redimensionar para `256×256 px` e converter para **WebP** (~15–30 KB cada → **~300 KB no total**, redução de **99,5%**) |
| [logo3.png](file:///e:/projetos/Libris/src/assets/logo3.png) e [favicon.png](file:///e:/projetos/Libris/public/favicon.png) | **2,17 MB cada** (4,3 MB) | `60×60 px` na Navbar / `32×32 px` no favicon | Comprimir `logo3` para WebP (`512px`, ~40 KB) e `favicon.png` para `64×64 px` (~5 KB) |
| [capa-padrao.jpeg](file:///e:/projetos/Libris/src/assets/capa-padrao.jpeg) | **1,38 MB** | Card `2:3` (~250×375 px) | Redimensionar para `400×600 px` em WebP/JPEG (~40–60 KB) |

### 1.2. Code Splitting de Rotas (Bundle JS de 926 kB)
- Hoje [App.jsx](file:///e:/projetos/Libris/src/App.jsx) importa todas as páginas de forma síncrona, gerando um único chunk `index-*.js` de **926 kB** (puxando `recharts` mesmo na tela de Login ou na Estante).
- **Refatoração:** usar `React.lazy()` + `<Suspense>` para `DashboardPage`, `EstantePage`, `CadastroPage` e `ConquistasPage`, além de configurar `manualChunks` no [vite.config.js](file:///e:/projetos/Libris/vite.config.js) para separar `recharts` e `@supabase/supabase-js`.

### 1.3. Reduzir Temas Não Utilizados no Tailwind / DaisyUI
- [tailwind.config.js](file:///e:/projetos/Libris/tailwind.config.js) compila **20 temas** do DaisyUI, mas [Navbar.jsx](file:///e:/projetos/Libris/src/components/Navbar.jsx) só oferece **13**.
- Remover os 7 temas não usados (`retro`, `valentine`, `halloween`, `aqua`, `business`, `night`, `winter`) reduz diretamente o CSS final (`index-*.css`).

---

## 2. O Que Pode Ser Deletado (Código e Dependências Mortas)

### 2.1. Arquivos Não Utilizados
- **[server.js](file:///e:/projetos/Libris/server.js)**: backend legado em Express + MongoDB, substituído pelo Supabase.
- **[adjust.js](file:///e:/projetos/Libris/adjust.js)**: script pontual antigo que procurava `./livros.json` na raiz.
- **[migrate-mongo-to-supabase.js](file:///e:/projetos/Libris/scripts/migrate-mongo-to-supabase.js)**: dispensável agora que a importação será feita pelo JSON na própria interface.
- **[useLocalStorage.js](file:///e:/projetos/Libris/src/hooks/useLocalStorage.js)**: hook não importado em nenhum lugar do projeto.
- **[logo1.png](file:///e:/projetos/Libris/src/assets/logo1.png)** (5,2 MB) e **[logo2.png](file:///e:/projetos/Libris/src/assets/logo2.png)** (5,2 MB): **10,4 MB** de imagens não utilizadas em nenhum componente.
- Pasta `backups/`: após confirmar que seus livros já estão salvos no Supabase, pode ser removida do repositório (ou adicionada ao `.gitignore`).

### 2.2. Dependências Não Utilizadas em [package.json](file:///e:/projetos/Libris/package.json)
Após remover `server.js` e o script de migração:
- **`dependencies` para remover (8 pacotes):**
  - `express`, `mongoose`, `cors`, `dotenv`, `bcryptjs`, `jsonwebtoken` (backend legado)
  - `lucide-react` (100% substituído por `@heroicons/react`)
  - `uuid` (não importado em nenhum arquivo)
- **`devDependencies` para remover (2 pacotes):**
  - `nodemon`, `concurrently`
- **Scripts de [package.json](file:///e:/projetos/Libris/package.json):**
  - Simplificar `"dev"` para `"vite"` e remover `"dev:frontend"`, `"dev:server"` e `"server"`.
- **Variáveis antigas no [.env](file:///e:/projetos/Libris/.env):**
  - `PORT=5000` e `MONGODB_URI=...` não são mais usadas pela aplicação.
- **Aviso do Vite 8:** atualizar `@vitejs/plugin-react` (ou migrar para `@vitejs/plugin-react-oxc`) para eliminar o conflito de peer dependency com `vite@8.4.6` e o warning no build.

---

## 3. Refatorações de Código e Arquitetura

### 3.1. Eliminar Código Duplicado
- **Helper `getMediaIcon` duplicado:** a função idêntica existe em [BookTableRow.jsx](file:///e:/projetos/Libris/src/components/BookTableRow.jsx#L15-L29) e [BookGrid.jsx](file:///e:/projetos/Libris/src/components/BookGrid.jsx#L13-L26). Extrair para um utilitário compartilhado `src/utils/mediaIcons.jsx`.
- **Seção de Conquistas duplicada no Dashboard:** [Dashboard.jsx](file:///e:/projetos/Libris/src/components/Dashboard.jsx#L215-L229) ainda renderiza a grade completa dos 14 badges mesmo após a criação da aba dedicada [ConquistasPage.jsx](file:///e:/projetos/Libris/src/pages/ConquistasPage.jsx).
  - *Sugestão:* trocar a grade inteira no Dashboard por um card compacto de resumo (*"X/14 conquistas desbloqueadas"* + botão *"Ver todas em Conquistas"*). Isso também evita carregar as 14 imagens de badges ao abrir o Dashboard.

### 3.2. Otimizações de Estado e Hooks
- **Estabilidade de `atualizarLivro` em [useBooks.js](file:///e:/projetos/Libris/src/hooks/useBooks.js#L186-L221):** hoje `atualizarLivro` depende de `[user?.id, books]`, recriando a função toda vez que qualquer livro muda. Usar um `booksRef` evita re-renderizações desnecessárias nos componentes filhos.
- **Mutação em [book.js](file:///e:/projetos/Libris/src/models/book.js#L92-L95):** `validarLivro` altera `livro.pagina_atual = livro.total_paginas` por efeito colateral durante a validação. O ideal é essa normalização ficar apenas em `criarLivro`.
- **Parsing de datas em [metrics.js](file:///e:/projetos/Libris/src/utils/metrics.js#L25-L29):** `new Date('2026-06-21')` interpreta a data em UTC, o que no fuso do Brasil (`UTC-3`) pode deslocar o dia em 1 unidade em cálculos de ritmo. Preferir `new Date(\`${dStr}T00:00:00\`)`.
- **Busca mais fluida em [BookTable.jsx](file:///e:/projetos/Libris/src/components/BookTable.jsx):** envolver `buscaTextual` com `useDeferredValue` (nativo do React 18) mantém a digitação instantânea mesmo com centenas de livros.

### 3.3. Textos e Documentação Desatualizados
- **[Sobre.jsx](file:///e:/projetos/Libris/src/pages/Sobre.jsx#L105):** ainda diz *"Seus dados são salvos inteiramente no seu banco de dados MongoDB local."* — atualizar para refletir contas individuais seguras com Supabase.
- **[README.md](file:///e:/projetos/Libris/README.md)** e pasta `docs/` (`architecture.md`, `database_schema.md`, `badges.md`, `ux_design.md`): ainda documentam a arquitetura antiga (IndexedDB/MongoDB, usuário único, emojis e sem capas).

---

## 4. Melhorias de Banco de Dados (Supabase) e UX

### 4.1. Banco de Dados / Supabase
- **Trigger automático de `updated_at`:** em vez de depender do relógio do navegador no `update` de `public.books`, criar um trigger simples no Postgres para atualizar `updated_at = now()` automaticamente.
- **Coluna `emoji` em `public.achievements`:** agora que os emojis foram removidos da interface, a coluna `emoji` em [schema.sql](file:///e:/projetos/Libris/supabase/schema.sql) ficou obsoleta e pode ser removida futuramente.
- **Limpeza de sessão e erro de rede:** exibir um banner de erro amigável no Dashboard/Estante caso o Supabase fique momentaneamente offline, em vez de apenas logar no `console.error`.

### 4.2. Experiência do Usuário (UX)
- **Confirmação antes de excluir livro:** hoje clicar no ícone de lixeira em [BookTableRow.jsx](file:///e:/projetos/Libris/src/components/BookTableRow.jsx) ou [BookGrid.jsx](file:///e:/projetos/Libris/src/components/BookGrid.jsx) exclui o livro imediatamente sem confirmação. Adicionar um modal de confirmação do DaisyUI previne exclusões acidentais.
- **Substituir `alert()` e `window.confirm()`:** em [EstantePage.jsx](file:///e:/projetos/Libris/src/pages/EstantePage.jsx) e [useBooks.js](file:///e:/projetos/Libris/src/hooks/useBooks.js), trocar alertas nativos do navegador por **Toasts** do DaisyUI.
- **Recuperação de senha e perfil:** adicionar fluxo de *"Esqueci minha senha"* (`supabase.auth.resetPasswordForEmail`) em [LoginPage.jsx](file:///e:/projetos/Libris/src/pages/LoginPage.jsx) e opção para o usuário editar o próprio nome.
- **Enriquecimento em lote de capas antigas:** para os livros importados do backup JSON antigo (que vieram sem `capa_url`), oferecer um botão opcional *"Buscar capas faltantes"* que consulta Google Books/Open Library automaticamente para preencher capas ausentes.

---

## 5. Ordem Sugerida de Execução

1. **Limpeza rápida** (deletar arquivos mortos, `logo1.png`/`logo2.png`, dependências não usadas no `package.json`, atualizar texto em `Sobre.jsx`).
2. **Otimização de assets e bundle** (comprimir badges/logo/capa-padrao para WebP + `React.lazy` nas rotas + remover temas não usados no `tailwind.config.js`).
3. **Refatoração de código** (extrair `mediaIcons.jsx`, resumo de conquistas no Dashboard, modal de confirmação de exclusão + Toasts).
4. **Evoluções de UX** (recuperação de senha, busca automática de capas para livros importados do JSON antigo).
