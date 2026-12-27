/**
 * Utilitário contendo a lógica matemática pura para calcular métricas gerais da estante
 * de leitura e verificar regras de desbloqueio das 14 Conquistas (Badges) do Libris.
 * 
 * @param {Array<Object>} books - Lista de livros sincronizada
 * @returns {Object} As métricas compiladas (total de livros, lidos, páginas, ritmo e conquistas)
 */
export function calculateMetrics(books) {
  const totalLivros = books.length;
  let livrosLidos = 0;
  let livrosLendo = 0;
  let livrosNaoLidos = 0;
  let totalPaginasLidas = 0;
  let totalPaginasEstimadas = 0;
  let livrosPossuidos = 0;
  let livrosFisicos = 0;
  let livrosDigitais = 0;

  const porMidia = {
    Livro: 0,
    HQ: 0,
    Mangá: 0,
    Audiobook: 0
  };

  const parseDate = (dStr) => {
    if (!dStr) return null;
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(dStr) ? `${dStr}T00:00:00` : dStr;
    const d = new Date(normalized);
    return isNaN(d.getTime()) ? null : d;
  };

  let totalDaysSpent = 0;
  let booksWithDatesCount = 0;
  let fastestBook = null;
  let fastestDays = Infinity;
  let biggestBook = null;
  let biggestPages = 0;

  books.forEach((livro) => {
    // Status de Leitura
    if (livro.status_leitura === 'Lido') {
      livrosLidos++;
      
      // Maior livro concluído
      if (livro.total_paginas > biggestPages) {
        biggestPages = livro.total_paginas;
        biggestBook = livro;
      }

      // Tempo de leitura
      const inicio = parseDate(livro.data_inicio);
      const termino = parseDate(livro.data_termino);
      if (inicio && termino) {
        const diffTime = termino.getTime() - inicio.getTime();
        const diffDays = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
        totalDaysSpent += diffDays;
        booksWithDatesCount++;

        if (diffDays < fastestDays) {
          fastestDays = diffDays;
          fastestBook = livro;
        }
      }
    }
    else if (livro.status_leitura === 'Lendo') livrosLendo++;
    else livrosNaoLidos++;

    // Páginas Lidas & Totais
    totalPaginasLidas += livro.pagina_atual || 0;
    totalPaginasEstimadas += livro.total_paginas || 0;

    // Posse do Livro & Formatos
    if (livro.possui_o_livro) {
      livrosPossuidos++;
      if (livro.formato === 'Físico') livrosFisicos++;
      if (livro.formato === 'Digital') livrosDigitais++;
    }

    // Tipo de Mídia
    if (porMidia[livro.tipo_midia] !== undefined) {
      porMidia[livro.tipo_midia]++;
    }
  });

  const percentualLido = totalPaginasEstimadas > 0
    ? Math.round((totalPaginasLidas / totalPaginasEstimadas) * 100)
    : 0;

  const tempoMedio = booksWithDatesCount > 0 ? Math.round(totalDaysSpent / booksWithDatesCount) : 0;

  // === CÁLCULO DE CONQUISTAS (BADGES) ===
  
  // 1. Iniciando a Jornada (Pelo menos 1 lido)
  const badgeJornada = livrosLidos >= 1;

  // 2. Devorador de Gigantes (Lido com >= 500 páginas)
  const badgeGigante = books.some(b => b.status_leitura === 'Lido' && b.total_paginas >= 500);

  // 3. Veloz e Furioso (Lido com data_inicio === data_termino e não nulos)
  const badgeVeloz = books.some(b => 
    b.status_leitura === 'Lido' && 
    b.data_inicio && 
    b.data_termino && 
    b.data_inicio === b.data_termino
  );

  // 4. Leitor Eclético (Ter lido pelo menos 1 de cada mídia)
  const midiasLidas = new Set(
    books.filter(b => b.status_leitura === 'Lido').map(b => b.tipo_midia)
  );
  const badgeEcletico = midiasLidas.has('Livro') && 
                        midiasLidas.has('HQ') && 
                        midiasLidas.has('Mangá') && 
                        midiasLidas.has('Audiobook');

  // 5. Maratonista Literário (3 concluídos no mesmo mês)
  const conclusoesPorMes = {};
  books.forEach(b => {
    if (b.status_leitura === 'Lido' && b.data_termino) {
      const mesAno = b.data_termino.substring(0, 7); // YYYY-MM
      if (mesAno.length === 7) {
        conclusoesPorMes[mesAno] = (conclusoesPorMes[mesAno] || 0) + 1;
      }
    }
  });
  const maxConclusoesNoMes = Object.values(conclusoesPorMes).length > 0
    ? Math.max(...Object.values(conclusoesPorMes))
    : 0;
  const badgeMaratonista = maxConclusoesNoMes >= 3;

  // 6. Colecionador Sênior (Possui >= 10 livros)
  const badgeColecionador = livrosPossuidos >= 10;

  // 7. Mestre das Sagas (Concluiu pelo menos 3 volumes de uma mesma coleção)
  const colecoesConcluidas = {};
  books.forEach(b => {
    if (b.status_leitura === 'Lido' && b.e_colecao && b.nome_colecao) {
      const nome = b.nome_colecao.trim().toLowerCase();
      colecoesConcluidas[nome] = (colecoesConcluidas[nome] || 0) + 1;
    }
  });
  const maxVolumesColecao = Object.values(colecoesConcluidas).length > 0
    ? Math.max(...Object.values(colecoesConcluidas))
    : 0;
  const badgeSagas = maxVolumesColecao >= 3;

  // 8. Ouvinte por Excelência (Concluiu 5+ audiobooks)
  const audiobooksLidosCount = books.filter(b => b.status_leitura === 'Lido' && b.tipo_midia === 'Audiobook').length;
  const badgeOuvinte = audiobooksLidosCount >= 5;

  // 9. Bibliotecário do Futuro (Possui 15+ livros digitais)
  const digitalPossuidosCount = books.filter(b => b.possui_o_livro && b.formato === 'Digital').length;
  const badgeDigital = digitalPossuidosCount >= 15;

  // 10. Fã de Carteirinha (Lido 3+ livros do mesmo autor)
  const autoresConcluidos = {};
  books.forEach(b => {
    if (b.status_leitura === 'Lido' && b.autor) {
      const autor = b.autor.trim().toLowerCase();
      autoresConcluidos[autor] = (autoresConcluidos[autor] || 0) + 1;
    }
  });
  const maxObrasAutor = Object.values(autoresConcluidos).length > 0
    ? Math.max(...Object.values(autoresConcluidos))
    : 0;
  const badgeFa = maxObrasAutor >= 3;

  // 11. Escalador de Montanhas (5.000 páginas ou minutos lidas)
  const badgeMontanha = totalPaginasLidas >= 5000;

  // 12. Sonhador Planejado (10+ itens marcados como não possuídos)
  const desejosCount = books.filter(b => !b.possui_o_livro).length;
  const badgeDesejos = desejosCount >= 10;

  // 13. Colecionador Físico (15+ livros físicos possuídos)
  const fisicoPossuidosCount = books.filter(b => b.possui_o_livro && b.formato === 'Físico').length;
  const badgeFisico = fisicoPossuidosCount >= 15;

  // 14. Fanático por Quadrinhos (5+ HQs ou Mangás concluídos)
  const quadrinhosLidosCount = books.filter(b => b.status_leitura === 'Lido' && (b.tipo_midia === 'HQ' || b.tipo_midia === 'Mangá')).length;
  const badgeQuadrinhos = quadrinhosLidosCount >= 5;

  // === 31 NOVAS CONQUISTAS (TOTAL: 45 BADGES) ===

  // Marcos de livros lidos
  const maxPaginasLido = books.filter(b => b.status_leitura === 'Lido').reduce((max, b) => Math.max(max, b.total_paginas || 0), 0);
  const badgeCalhamaco = maxPaginasLido >= 800;
  const badgeBolso = books.some(b => b.status_leitura === 'Lido' && (b.total_paginas || 0) > 0 && b.total_paginas <= 120);

  // Ritmo, frequência e calendário
  let badgeSprint = false;
  let badgeSemPressa = false;
  let badgeViradaAno = false;
  const conclusoesPorAno = {};
  const mesesPorAno = {};

  books.forEach((b) => {
    if (b.status_leitura !== 'Lido') return;

    const inicio = parseDate(b.data_inicio);
    const termino = parseDate(b.data_termino);

    if (inicio && termino) {
      const diffDays = Math.max(0, Math.ceil((termino.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24)));
      if (diffDays <= 3) badgeSprint = true;
      if (diffDays >= 60) badgeSemPressa = true;
      if (termino.getFullYear() > inicio.getFullYear()) badgeViradaAno = true;
    }

    if (b.data_termino && b.data_termino.length >= 7) {
      const ano = b.data_termino.substring(0, 4);
      const mes = b.data_termino.substring(5, 7);
      if (/^\d{4}$/.test(ano)) {
        conclusoesPorAno[ano] = (conclusoesPorAno[ano] || 0) + 1;
        if (!mesesPorAno[ano]) mesesPorAno[ano] = new Set();
        if (/^(0[1-9]|1[0-2])$/.test(mes)) mesesPorAno[ano].add(mes);
      }
    }
  });

  const maxConclusoesNoAno = Object.values(conclusoesPorAno).length > 0
    ? Math.max(...Object.values(conclusoesPorAno))
    : 0;
  const maxMesesDistintosNoAno = Object.values(mesesPorAno).length > 0
    ? Math.max(...Object.values(mesesPorAno).map((s) => s.size))
    : 0;

  // Mídias específicas concluídas
  const livrosTradicionaisLidos = books.filter(b => b.status_leitura === 'Lido' && b.tipo_midia === 'Livro').length;
  const hqsLidasCount = books.filter(b => b.status_leitura === 'Lido' && b.tipo_midia === 'HQ').length;
  const mangasLidosCount = books.filter(b => b.status_leitura === 'Lido' && b.tipo_midia === 'Mangá').length;

  // Coleções, autores e estante
  const colecoesDistintasCount = new Set(
    books
      .filter(b => b.e_colecao && b.nome_colecao && b.nome_colecao.trim())
      .map(b => b.nome_colecao.trim().toLowerCase())
  ).size;

  const autoresDistintosLidosCount = Object.keys(autoresConcluidos).length;

  const livrosPossuidosLidos = books.filter(b => b.possui_o_livro && b.status_leitura === 'Lido').length;
  const badgeEstanteZerada = livrosPossuidos >= 5 && livrosPossuidosLidos === livrosPossuidos;
  const equilibrioAtual = Math.min(livrosFisicos, 10) + Math.min(livrosDigitais, 10);

  const conquistas = [
    {
      id: 'jornada',
      name: 'Iniciando a Jornada',
      description: 'Concluiu sua primeira leitura no sistema.',
      unlocked: badgeJornada,
      badgeName: 'jornada.webp',
      current: livrosLidos,
      target: 1
    },
    {
      id: 'gigante',
      name: 'Devorador de Gigantes',
      description: 'Concluiu um livro ou mídia com mais de 500 páginas/minutos.',
      unlocked: badgeGigante,
      badgeName: 'gigante.webp',
      current: maxPaginasLido,
      target: 500
    },
    {
      id: 'veloz',
      name: 'Veloz e Furioso',
      description: 'Começou e terminou uma obra inteira no mesmo dia.',
      unlocked: badgeVeloz,
      badgeName: 'veloz.webp',
      current: badgeVeloz ? 1 : 0,
      target: 1
    },
    {
      id: 'ecletico',
      name: 'Leitor Eclético',
      description: 'Concluiu pelo menos uma obra de cada tipo de mídia (Livro, HQ, Mangá e Audiobook).',
      unlocked: badgeEcletico,
      badgeName: 'ecletico.webp',
      current: midiasLidas.size,
      target: 4
    },
    {
      id: 'maratonista',
      name: 'Maratonista Literário',
      description: 'Concluiu 3 ou mais livros em um único mês.',
      unlocked: badgeMaratonista,
      badgeName: 'maratonista.webp',
      current: maxConclusoesNoMes,
      target: 3
    },
    {
      id: 'colecionador',
      name: 'Colecionador Sênior',
      description: 'Adicionou 10 ou mais livros à sua coleção pessoal.',
      unlocked: badgeColecionador,
      badgeName: 'colecionador.webp',
      current: livrosPossuidos,
      target: 10
    },
    {
      id: 'sagas',
      name: 'Mestre das Sagas',
      description: 'Demonstrou compromisso ao concluir pelo menos 3 volumes de uma mesma coleção.',
      unlocked: badgeSagas,
      badgeName: 'sagas.webp',
      current: maxVolumesColecao,
      target: 3
    },
    {
      id: 'ouvinte',
      name: 'Ouvinte por Excelência',
      description: 'Devorou histórias através dos fones de ouvido, concluindo 5 audiobooks.',
      unlocked: badgeOuvinte,
      badgeName: 'ouvinte.webp',
      current: audiobooksLidosCount,
      target: 5
    },
    {
      id: 'digital',
      name: 'Bibliotecário do Futuro',
      description: 'Sua estante digital está expandindo! Possui mais de 15 livros no formato digital.',
      unlocked: badgeDigital,
      badgeName: 'digital.webp',
      current: digitalPossuidosCount,
      target: 15
    },
    {
      id: 'fa',
      name: 'Fã de Carteirinha',
      description: 'Se aprofundou na escrita de um autor específico, lendo 3 ou mais obras dele.',
      unlocked: badgeFa,
      badgeName: 'fa.webp',
      current: maxObrasAutor,
      target: 3
    },
    {
      id: 'montanha',
      name: 'Escalador de Montanhas',
      description: 'Alcançou a impressionante marca histórica de 5.000 páginas/minutos lidas no sistema.',
      unlocked: badgeMontanha,
      badgeName: 'montanha.webp',
      current: totalPaginasLidas,
      target: 5000
    },
    {
      id: 'desejos',
      name: 'Sonhador Planejado',
      description: 'Alimenta sua lista de desejos constantemente, mapeando o que quer ler no futuro.',
      unlocked: badgeDesejos,
      badgeName: 'desejos.webp',
      current: desejosCount,
      target: 10
    },
    {
      id: 'fisico',
      name: 'Colecionador Físico',
      description: 'Prefere o cheiro do papel! Possui 15 ou mais livros no formato físico.',
      unlocked: badgeFisico,
      badgeName: 'fisico.webp',
      current: fisicoPossuidosCount,
      target: 15
    },
    {
      id: 'quadrinhos',
      name: 'Fanático por Quadrinhos',
      description: 'Concluiu 5 ou mais obras do tipo HQ ou Mangá.',
      unlocked: badgeQuadrinhos,
      badgeName: 'quadrinhos.webp',
      current: quadrinhosLidosCount,
      target: 5
    },
    // --- 31 Novas Conquistas ---
    {
      id: 'leitor_assiduo',
      name: 'Leitor Assíduo',
      description: 'Concluiu 5 obras e transformou a leitura em hábito.',
      unlocked: livrosLidos >= 5,
      badgeName: 'leitor_assiduo.webp',
      current: livrosLidos,
      target: 5
    },
    {
      id: 'dez_livros',
      name: 'Dez Passos na Estante',
      description: 'Atingiu a marca de 10 obras concluídas no Libris.',
      unlocked: livrosLidos >= 10,
      badgeName: 'dez_livros.webp',
      current: livrosLidos,
      target: 10
    },
    {
      id: 'vinte_cinco_livros',
      name: 'Guardião da Biblioteca',
      description: 'Concluiu 25 leituras e construiu uma bagagem literária respeitável.',
      unlocked: livrosLidos >= 25,
      badgeName: 'vinte_cinco_livros.webp',
      current: livrosLidos,
      target: 25
    },
    {
      id: 'cinquenta_livros',
      name: 'Mestre Leitor',
      description: 'Alcançou a marca impressionante de 50 obras concluídas.',
      unlocked: livrosLidos >= 50,
      badgeName: 'cinquenta_livros.webp',
      current: livrosLidos,
      target: 50
    },
    {
      id: 'cem_livros',
      name: 'Lenda Literária',
      description: 'Entrou para o hall dos lendários ao concluir 100 obras no sistema.',
      unlocked: livrosLidos >= 100,
      badgeName: 'cem_livros.webp',
      current: livrosLidos,
      target: 100
    },
    {
      id: 'mil_paginas',
      name: 'Mil Páginas de História',
      description: 'Ultrapassou a marca das primeiras 1.000 páginas ou minutos lidos.',
      unlocked: totalPaginasLidas >= 1000,
      badgeName: 'mil_paginas.webp',
      current: totalPaginasLidas,
      target: 1000
    },
    {
      id: 'dez_mil_paginas',
      name: 'Viajante dos Dez Mil',
      description: 'Acumulou 10.000 páginas ou minutos lidos ao longo da sua jornada.',
      unlocked: totalPaginasLidas >= 10000,
      badgeName: 'dez_mil_paginas.webp',
      current: totalPaginasLidas,
      target: 10000
    },
    {
      id: 'vinte_cinco_mil_paginas',
      name: 'Arquivista Supremo',
      description: 'Atingiu o feito épico de 25.000 páginas ou minutos lidos.',
      unlocked: totalPaginasLidas >= 25000,
      badgeName: 'vinte_cinco_mil_paginas.webp',
      current: totalPaginasLidas,
      target: 25000
    },
    {
      id: 'cinquenta_mil_paginas',
      name: 'Oceano de Palavras',
      description: 'Navegou por incríveis 50.000 páginas ou minutos de leitura.',
      unlocked: totalPaginasLidas >= 50000,
      badgeName: 'cinquenta_mil_paginas.webp',
      current: totalPaginasLidas,
      target: 50000
    },
    {
      id: 'calhamaco',
      name: 'Domador de Calhamaços',
      description: 'Concluiu uma obra monumental com 800 páginas ou mais.',
      unlocked: badgeCalhamaco,
      badgeName: 'calhamaco.webp',
      current: maxPaginasLido,
      target: 800
    },
    {
      id: 'bolso',
      name: 'Leitura de Bolso',
      description: 'Concluiu uma obra curta e objetiva com até 120 páginas.',
      unlocked: badgeBolso,
      badgeName: 'bolso.webp',
      current: badgeBolso ? 1 : 0,
      target: 1
    },
    {
      id: 'sprint',
      name: 'Sprint Literário',
      description: 'Concluiu uma leitura em até 3 dias entre a data de início e término.',
      unlocked: badgeSprint,
      badgeName: 'sprint.webp',
      current: badgeSprint ? 1 : 0,
      target: 1
    },
    {
      id: 'furia_mensal',
      name: 'Fúria Mensal',
      description: 'Concluiu 5 ou mais obras dentro de um único mês.',
      unlocked: maxConclusoesNoMes >= 5,
      badgeName: 'furia_mensal.webp',
      current: maxConclusoesNoMes,
      target: 5
    },
    {
      id: 'ano_produtivo',
      name: 'Ano Produtivo',
      description: 'Concluiu 12 ou mais obras em um único ano civil.',
      unlocked: maxConclusoesNoAno >= 12,
      badgeName: 'ano_produtivo.webp',
      current: maxConclusoesNoAno,
      target: 12
    },
    {
      id: 'ano_epico',
      name: 'Ano Épico',
      description: 'Superou todas as expectativas ao concluir 24 ou mais obras no mesmo ano.',
      unlocked: maxConclusoesNoAno >= 24,
      badgeName: 'ano_epico.webp',
      current: maxConclusoesNoAno,
      target: 24
    },
    {
      id: 'constancia',
      name: 'Constância Absoluta',
      description: 'Concluiu pelo menos 1 obra em cada um dos 12 meses de um mesmo ano.',
      unlocked: maxMesesDistintosNoAno >= 12,
      badgeName: 'constancia.webp',
      current: maxMesesDistintosNoAno,
      target: 12
    },
    {
      id: 'multitarefa',
      name: 'Multitarefa Literário',
      description: 'Está acompanhando 3 ou mais obras simultaneamente com o status "Lendo".',
      unlocked: livrosLendo >= 3,
      badgeName: 'multitarefa.webp',
      current: livrosLendo,
      target: 3
    },
    {
      id: 'sem_pressa',
      name: 'Leitura sem Pressa',
      description: 'Apreciou cada página com calma e concluiu uma obra após 60 dias ou mais.',
      unlocked: badgeSemPressa,
      badgeName: 'sem_pressa.webp',
      current: badgeSemPressa ? 1 : 0,
      target: 1
    },
    {
      id: 'virada_ano',
      name: 'Virada de Ano',
      description: 'Começou uma leitura em um ano e a concluiu no ano seguinte.',
      unlocked: badgeViradaAno,
      badgeName: 'virada_ano.webp',
      current: badgeViradaAno ? 1 : 0,
      target: 1
    },
    {
      id: 'classico_livros',
      name: 'Clássico das Páginas',
      description: 'Concluiu 10 ou mais obras no formato tradicional de Livro.',
      unlocked: livrosTradicionaisLidos >= 10,
      badgeName: 'classico_livros.webp',
      current: livrosTradicionaisLidos,
      target: 10
    },
    {
      id: 'heroi_hqs',
      name: 'Herói dos Quadrinhos',
      description: 'Concluiu 5 ou mais HQs na sua estante.',
      unlocked: hqsLidasCount >= 5,
      badgeName: 'heroi_hqs.webp',
      current: hqsLidasCount,
      target: 5
    },
    {
      id: 'espirito_manga',
      name: 'Espírito Otaku',
      description: 'Concluiu 5 ou mais volumes de Mangá.',
      unlocked: mangasLidosCount >= 5,
      badgeName: 'espirito_manga.webp',
      current: mangasLidosCount,
      target: 5
    },
    {
      id: 'lenda_quadrinhos',
      name: 'Lenda dos Quadros',
      description: 'Concluiu 15 ou mais obras entre HQs e Mangás.',
      unlocked: quadrinhosLidosCount >= 15,
      badgeName: 'lenda_quadrinhos.webp',
      current: quadrinhosLidosCount,
      target: 15
    },
    {
      id: 'frequencia_audio',
      name: 'Frequência Máxima',
      description: 'Concluiu 15 ou mais Audiobooks, transformando cada trajeto em história.',
      unlocked: audiobooksLidosCount >= 15,
      badgeName: 'frequencia_audio.webp',
      current: audiobooksLidosCount,
      target: 15
    },
    {
      id: 'devorador_sagas',
      name: 'Devorador de Sagas',
      description: 'Concluiu pelo menos 5 volumes de uma mesma coleção.',
      unlocked: maxVolumesColecao >= 5,
      badgeName: 'devorador_sagas.webp',
      current: maxVolumesColecao,
      target: 5
    },
    {
      id: 'explorador_colecoes',
      name: 'Explorador de Mundos',
      description: 'Registrou ou leu livros de 3 ou mais coleções diferentes.',
      unlocked: colecoesDistintasCount >= 3,
      badgeName: 'explorador_colecoes.webp',
      current: colecoesDistintasCount,
      target: 3
    },
    {
      id: 'fa_incondicional',
      name: 'Fã Incondicional',
      description: 'Concluiu 5 ou mais obras de um mesmo autor favorito.',
      unlocked: maxObrasAutor >= 5,
      badgeName: 'fa_incondicional.webp',
      current: maxObrasAutor,
      target: 5
    },
    {
      id: 'dez_autores',
      name: 'Caçador de Vozes',
      description: 'Concluiu obras de pelo menos 10 autores diferentes, ampliando seus horizontes.',
      unlocked: autoresDistintosLidosCount >= 10,
      badgeName: 'dez_autores.webp',
      current: autoresDistintosLidosCount,
      target: 10
    },
    {
      id: 'acervo_cinquenta',
      name: 'Acervo em Expansão',
      description: 'Possui 50 ou mais livros cadastrados na sua coleção pessoal.',
      unlocked: livrosPossuidos >= 50,
      badgeName: 'acervo_cinquenta.webp',
      current: livrosPossuidos,
      target: 50
    },
    {
      id: 'equilibrio_formatos',
      name: 'Equilíbrio Perfeito',
      description: 'Combina o melhor dos dois mundos: possui pelo menos 10 livros físicos e 10 digitais.',
      unlocked: livrosFisicos >= 10 && livrosDigitais >= 10,
      badgeName: 'equilibrio_formatos.webp',
      current: equilibrioAtual,
      target: 20
    },
    {
      id: 'estante_zerada',
      name: 'Estante Zerada',
      description: 'Concluiu 100% de todos os livros que possui na estante (mínimo de 5 livros possuídos).',
      unlocked: badgeEstanteZerada,
      badgeName: 'estante_zerada.webp',
      current: livrosPossuidos >= 5 ? livrosPossuidosLidos : 0,
      target: Math.max(5, livrosPossuidos)
    }
  ];

  return {
    totalLivros,
    livrosLidos,
    livrosLendo,
    livrosNaoLidos,
    totalPaginasLidas,
    totalPaginasEstimadas,
    percentualLido,
    livrosPossuidos,
    porMidia,
    porFormato: {
      Físico: livrosFisicos,
      Digital: livrosDigitais
    },
    ritmo: {
      tempoMedio,
      fastestBookTitle: fastestBook ? fastestBook.titulo : null,
      fastestDays: fastestBook ? fastestDays : null,
      biggestBookTitle: biggestBook ? biggestBook.titulo : null,
      biggestPages: biggestBook ? biggestPages : null,
    },
    conquistas
  };
}
