# 31 Novas Conquistas (Badges) do Libris — Ideias e Prompts para Nano Banana

Este documento reúne **31 novas conquistas** (que somadas às 14 atuais totalizam **45 badges**), todas projetadas para funcionar 100% com os dados já existentes no Libris (`status_leitura`, `total_paginas`, `pagina_atual`, `tipo_midia`, `formato`, `possui_o_livro`, `data_inicio`, `data_termino`, `autor` e `coleção`).

---

## Guia Visual Padrão (Mantido em Todos os 31 Prompts)

Todos os prompts abaixo replicam exatamente o estilo dos 14 badges existentes (`jornada`, `gigante`, `maratonista`, `ouvinte`, etc.):
- **Estilo:** ícone 3D isométrico minimalista com facetas geométricas / low-poly limpas.
- **Paleta:** gradientes vibrantes de roxo, violeta e azul índigo (`#8B5CF6`, `#6366F1`, `#A855F7`, `#3B82F6`) com acentos luminosos em **ciano/turquesa neon (`#2DD4BF`)**.
- **Fundo:** azul-marinho/ardósia escuro sólido (`#131A2A`), sem texturas pesadas.
- **Enquadramento:** objeto único centralizado em canvas quadrado `1:1` com boa margem nas bordas (para não cortar dentro do círculo do badge), **sem texto, letras ou bordas**.

---

## Categoria 1: Marcos de Livros Lidos

### 1. Leitor Assíduo (`leitor_assiduo.webp`)
- **Descrição:** Concluiu 5 obras e transformou a leitura em hábito.
- **Critério:** `livrosLidos >= 5`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a neat stack of five glowing books slightly fanned in perspective, vibrant purple, violet, and royal indigo gradients with a luminous neon teal bookmark ribbon and soft cyan glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 2. Dez Passos na Estante (`dez_livros.webp`)
- **Descrição:** Atingiu a marca de 10 obras concluídas no Libris.
- **Critério:** `livrosLidos >= 10`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of an open glowing book with ten small floating crystal shards rising in an arc above the pages, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan highlights and soft glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 3. Guardião da Biblioteca (`vinte_cinco_livros.webp`)
- **Descrição:** Concluiu 25 leituras e construiu uma bagagem literária respeitável.
- **Critério:** `livrosLidos >= 25`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a sleek futuristic bookshelf pillar holding glowing books topped with an ornate faceted key floating above, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan accents and subtle glow, clean faceted edges, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 4. Mestre Leitor (`cinquenta_livros.webp`)
- **Descrição:** Alcançou a marca impressionante de 50 obras concluídas.
- **Critério:** `livrosLidos >= 50`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of an open hardcover book framed by a stylized faceted laurel wreath hovering around it, vibrant purple, violet, and royal indigo gradients with bright neon teal-cyan glowing accents, clean faceted geometry, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 5. Lenda Literária (`cem_livros.webp`)
- **Descrição:** Entrou para o hall dos lendários ao concluir 100 obras no sistema.
- **Critério:** `livrosLidos >= 100`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a grand radiant trophy cup emerging from an open book surrounded by small floating diamond sparks, vibrant purple, violet, and royal indigo gradients with intense luminous neon teal-cyan glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

---

## Categoria 2: Páginas, Calhamaços e Leituras Rápidas

### 6. Mil Páginas de História (`mil_paginas.webp`)
- **Descrição:** Ultrapassou a marca das primeiras 1.000 páginas ou minutos lidos.
- **Critério:** `totalPaginasLidas >= 1000`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of an open book with fluttering layered pages lifting upwards like gentle waves, vibrant purple, violet, and royal indigo gradients with soft luminous neon teal-cyan glowing edges, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 7. Viajante dos Dez Mil (`dez_mil_paginas.webp`)
- **Descrição:** Acumulou 10.000 páginas ou minutos lidos ao longo da sua jornada.
- **Critério:** `totalPaginasLidas >= 10000`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a faceted compass rose resting on an open book with glowing light trails rising into the air, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan highlights and soft glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 8. Arquivista Supremo (`vinte_cinco_mil_paginas.webp`)
- **Descrição:** Atingiu o feito épico de 25.000 páginas ou minutos lidos.
- **Critério:** `totalPaginasLidas >= 25000`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a floating crystalline tower made of stacked books radiating energy rings from its core, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan glow and floating geometric shards, clean faceted edges, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 9. Oceano de Palavras (`cinquenta_mil_paginas.webp`)
- **Descrição:** Navegou por incríveis 50.000 páginas ou minutos de leitura.
- **Critério:** `totalPaginasLidas >= 50000`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a stylized faceted origami paper boat sailing across glowing wave-like pages of an open book, vibrant purple, violet, and royal indigo gradients with bright neon teal-cyan glowing water crests, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 10. Domador de Calhamaços (`calhamaco.webp`)
- **Descrição:** Concluiu uma obra monumental com 800 páginas ou mais.
- **Critério:** Algum livro `Lido` com `total_paginas >= 800`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of an extra-thick massive ancient grimoire book bound with sleek futuristic clasps and a glowing gem at the center of the cover, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan energy cracks and glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 11. Leitura de Bolso (`bolso.webp`)
- **Descrição:** Concluiu uma obra curta e objetiva com até 120 páginas.
- **Critério:** Algum livro `Lido` com `total_paginas <= 120`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a sleek slim pocket-sized notebook with a glowing feathered quill resting neatly beside it, vibrant purple, violet, and royal indigo gradients with bright neon teal-cyan accent glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

---

## Categoria 3: Ritmo, Frequência e Calendário

### 12. Sprint Literário (`sprint.webp`)
- **Descrição:** Concluiu uma leitura em até 3 dias entre a data de início e término.
- **Critério:** Algum livro `Lido` com `data_inicio` e `data_termino` e diferença `<= 3` dias
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a sleek book flying forward with stylized geometric wings and dynamic speed streaks behind it, vibrant purple, violet, and royal indigo gradients with glowing neon teal-cyan trails and floating triangles, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 13. Fúria Mensal (`furia_mensal.webp`)
- **Descrição:** Concluiu 5 ou mais obras dentro de um único mês.
- **Critério:** Máximo de livros concluídos no mesmo `YYYY-MM` `>= 5`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of an open book erupting with a stylized geometric flame and floating ember crystals, vibrant purple, violet, and royal indigo gradients with intense luminous neon teal-cyan inner fire glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 14. Ano Produtivo (`ano_produtivo.webp`)
- **Descrição:** Concluiu 12 ou mais obras em um único ano civil.
- **Critério:** Máximo de livros concluídos no mesmo `YYYY` `>= 12`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a sleek geometric calendar cube paired with a glowing bookmark and sparkling star above, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan highlights and soft glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no numbers, no frame, 1:1 square composition.

### 15. Ano Épico (`ano_epico.webp`)
- **Descrição:** Superou todas as expectativas ao concluir 24 ou mais obras no mesmo ano.
- **Critério:** Máximo de livros concluídos no mesmo `YYYY` `>= 24`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a faceted rocket launching upward from an open book leaving a glowing geometric plume, vibrant purple, violet, and royal indigo gradients with bright neon teal-cyan thrust glow and tiny floating shards, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 16. Constância Absoluta (`constancia.webp`)
- **Descrição:** Concluiu pelo menos 1 obra em cada um dos 12 meses de um mesmo ano.
- **Critério:** Um mesmo `YYYY` com conclusões nos 12 meses (`01` a `12`)
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of an infinity loop ribbon woven cleanly around a floating closed book with twelve tiny glowing dots orbiting it, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 17. Multitarefa Literário (`multitarefa.webp`)
- **Descrição:** Está acompanhando 3 ou mais obras simultaneamente com o status "Lendo".
- **Critério:** `livrosLendo >= 3`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of three open books hovering in a balanced triangular orbit around a glowing central orb, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan connecting light beams, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 18. Leitura sem Pressa (`sem_pressa.webp`)
- **Descrição:** Apreciou cada página com calma e concluiu uma obra após 60 dias ou mais.
- **Critério:** Algum livro `Lido` com diferença entre `data_inicio` e `data_termino` `>= 60` dias
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a stylized faceted hourglass resting atop a closed book with glowing cyan sand trickling down inside, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 19. Virada de Ano (`virada_ano.webp`)
- **Descrição:** Começou uma leitura em um ano e a concluiu no ano seguinte.
- **Critério:** Algum livro `Lido` onde `ano(data_termino) > ano(data_inicio)`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of an open book beneath a geometric crescent moon and a burst of minimalist faceted firework sparks, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan starburst glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

---

## Categoria 4: Mídias Específicas

### 20. Clássico das Páginas (`classico_livros.webp`)
- **Descrição:** Concluiu 10 ou mais obras no formato tradicional de Livro.
- **Critério:** Livros `Lido` com `tipo_midia === 'Livro'` `>= 10`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of an elegant vintage hardcover book with a glowing geometric fountain pen nib floating beside it, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan highlights and soft glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 21. Herói dos Quadrinhos (`heroi_hqs.webp`)
- **Descrição:** Concluiu 5 ou mais HQs na sua estante.
- **Critério:** Itens `Lido` com `tipo_midia === 'HQ'` `>= 5`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a faceted superhero shield emblem hovering over an open comic book with dynamic geometric burst lines, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan glowing core, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 22. Espírito Otaku (`espirito_manga.webp`)
- **Descrição:** Concluiu 5 ou mais volumes de Mangá.
- **Critério:** Itens `Lido` com `tipo_midia === 'Mangá'` `>= 5`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a sleek Japanese torii gate silhouette rising cleanly out of an open manga volume surrounded by floating geometric petals, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan glowing highlights, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 23. Lenda dos Quadros (`lenda_quadrinhos.webp`)
- **Descrição:** Concluiu 15 ou mais obras entre HQs e Mangás.
- **Critério:** Itens `Lido` com `tipo_midia` em `['HQ', 'Mangá']` `>= 15`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a stylized faceted lightning mask and layered comic panels floating dynamically in perspective, vibrant purple, violet, and royal indigo gradients with bright neon teal-cyan glowing edges and shards, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 24. Frequência Máxima (`frequencia_audio.webp`)
- **Descrição:** Concluiu 15 ou mais Audiobooks, transformando cada trajeto em história.
- **Critério:** Itens `Lido` com `tipo_midia === 'Audiobook'` `>= 15`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of floating futuristic soundwave equalizer bars emerging from a sleek glowing geometric microphone and book base, vibrant purple, violet, and royal indigo gradients with bright neon teal-cyan glowing audio pulses, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

---

## Categoria 5: Coleções, Autores e Estante

### 25. Devorador de Sagas (`devorador_sagas.webp`)
- **Descrição:** Concluiu pelo menos 5 volumes de uma mesma coleção.
- **Critério:** Máximo de volumes `Lido` na mesma `nome_colecao` `>= 5`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a row of five matching hardcover volumes standing in a neat diagonal line with a glowing geometric sword or crest hovering above them, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 26. Explorador de Mundos (`explorador_colecoes.webp`)
- **Descrição:** Registrou ou leu livros de 3 ou mais coleções diferentes.
- **Critério:** Número de `nome_colecao` distintos `>= 3`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of three small floating faceted planets with rings orbiting an open glowing book, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan cosmic glow and starlight sparks, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 27. Fã Incondicional (`fa_incondicional.webp`)
- **Descrição:** Concluiu 5 ou mais obras de um mesmo autor favorito.
- **Critério:** Máximo de obras `Lido` do mesmo `autor` `>= 5`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a glowing faceted crystal heart floating above an open book with delicate radiating light lines, vibrant purple, violet, and royal indigo gradients with bright neon teal-cyan inner glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 28. Caçador de Vozes (`dez_autores.webp`)
- **Descrição:** Concluiu obras de pelo menos 10 autores diferentes, ampliando seus horizontes.
- **Critério:** Quantidade de `autor` distintos entre livros `Lido` `>= 10`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a stylized faceted constellation network connecting multiple glowing geometric nodes above an open book, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan connecting lines, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 29. Acervo em Expansão (`acervo_cinquenta.webp`)
- **Descrição:** Possui 50 ou mais livros cadastrados na sua coleção pessoal.
- **Critério:** `livrosPossuidos >= 50`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of an isometric mini library cube packed with glowing books and a floating crystal prism on top, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan highlights and soft glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 30. Equilíbrio Perfeito (`equilibrio_formatos.webp`)
- **Descrição:** Combina o melhor dos dois mundos: possui pelo menos 10 livros físicos e 10 digitais.
- **Critério:** `livrosFisicos >= 10 && livrosDigitais >= 10`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a sleek balanced scale holding a traditional hardcover book on one side and a glowing e-reader tablet on the other, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan screen and balance glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.

### 31. Estante Zerada (`estante_zerada.webp`)
- **Descrição:** Concluiu 100% de todos os livros que possui na estante (mínimo de 5 livros possuídos).
- **Critério:** `livrosPossuidos >= 5` e todos os livros com `possui_o_livro === true` estão com `status_leitura === 'Lido'`
- **Prompt (Nano Banana):**
  > Minimalist isometric 3D geometric low-poly icon of a pristine neatly aligned row of books topped with a large glowing faceted checkmark crystal radiating soft light, vibrant purple, violet, and royal indigo gradients with luminous neon teal-cyan glow, clean faceted surfaces, centered on a solid dark navy slate background (#131A2A) with generous padding for a circular badge, no text, no letters, no frame, 1:1 square composition.
