export type ChaveC = 'c1' | 'c2' | 'c3' | 'c4' | 'c5';

/** Pedaço de texto do exemplo; com rótulo, aparece marcado ("agente", "repertório"...). */
export interface Trecho { t: string; r?: string; }

export interface InfoCompetencia {
  chave: ChaveC;
  sigla: string;
  nome: string;
  resumo: string;
  cor: string;
  /** O que a banca olha, em uma frase. */
  avaliado: string;
  /** Níveis da cartilha do Inep, de 0 (índice 0) a 200 (índice 5). */
  niveis: string[];
  /** Erros que mais tiram ponto, com um exemplo curto. */
  erros: { t: string; ex?: string }[];
  /** A regra que mais pesa nessa competência. */
  alerta: string;
  exemplo: { evite: string; prefira: Trecho[] };
  /** Conferir na hora de revisar a redação. */
  revisar: string[];
  /** Como treinar fora da prova. */
  treinar: string[];
  dica: string;
}

/** "[texto](rótulo)" vira um trecho marcado. */
function trechos(s: string): Trecho[] {
  const out: Trecho[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  let i = 0, m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > i) out.push({ t: s.slice(i, m.index) });
    out.push({ t: m[1], r: m[2] });
    i = m.index + m[0].length;
  }
  if (i < s.length) out.push({ t: s.slice(i) });
  return out;
}

export const COMPETENCIAS: InfoCompetencia[] = [
  {
    chave: 'c1', sigla: 'C1', nome: 'Norma culta', resumo: 'Domínio da escrita formal', cor: '#2836C6',
    avaliado: 'A construção das frases e os desvios de ortografia, gramática, registro e vocabulário.',
    niveis: [
      'Desconhece a escrita formal.',
      'Desvios frequentes e variados, de forma sistemática.',
      'Muitos desvios de gramática, de registro e de escrita.',
      'Alguns desvios e frases com falhas de construção.',
      'Bom domínio, com poucos desvios.',
      'Frases complexas e bem construídas; desvios só como exceção, sem repetição.'
    ],
    erros: [
      { t: 'Vírgula separando sujeito e verbo', ex: '“Os jovens brasileiros, enfrentam…”' },
      { t: 'Concordância com sujeito longo ou depois do verbo', ex: '“Existe muitos problemas” → “Existem muitos problemas”' },
      { t: 'Crase e regência', ex: '“devido a falta” → “devido à falta”; “assistir o filme” → “assistir ao filme”' },
      { t: 'Frase truncada ou longa demais, que perde o verbo principal' },
      { t: 'Marcas de oralidade', ex: '“daí”, “tipo”, “a gente”, “né”' },
      { t: 'Trocas clássicas', ex: 'mas/mais, há/a, porque/por que, “onde” para o que não é lugar' }
    ],
    alerta: 'Frases só curtas e simples também limitam: para 200, a banca espera períodos complexos, com orações subordinadas e intercaladas.',
    exemplo: {
      evite: 'Daí, os jovens que usam as redes o dia todo, acaba ficando ansiosos.',
      prefira: trechos('[Assim](sem oralidade), os jovens que usam as redes o dia todo [acabam](concordância) ficando ansiosos.')
    },
    revisar: [
      'Nenhuma vírgula entre sujeito e verbo',
      'Verbos concordando com o sujeito, mesmo quando ele vem depois',
      'Crases conferidas uma a uma',
      'Nenhuma frase passando de três linhas sem pontuação',
      'Nenhuma gíria ou marca de fala'
    ],
    treinar: [
      'Anote os desvios que se repetem nas suas correções e revise só eles antes de escrever a próxima.',
      'Revise em passadas: uma só para vírgulas, outra só para concordância e crase.',
      'Reescreva frases curtas juntando-as com “que”, “embora”, “à medida que”: é isso que dá complexidade.'
    ],
    dica: 'Reforce vírgula, concordância e crase, e evite marcas de oralidade.'
  },
  {
    chave: 'c2', sigla: 'C2', nome: 'Repertório', resumo: 'Tema e repertório sociocultural', cor: '#C7455A',
    avaliado: 'Se você entendeu o tema, escreveu um texto dissertativo-argumentativo e usou repertório próprio a favor dos argumentos.',
    niveis: [
      'Fuga ao tema ou outro tipo de texto: a redação inteira zera.',
      'Tangencia o tema ou mistura muito outros tipos de texto.',
      'Copia os textos motivadores ou não tem introdução, desenvolvimento e conclusão.',
      'Argumentação previsível e domínio mediano da estrutura.',
      'Argumentação consistente, mas o repertório ainda não é produtivo.',
      'Argumentação consistente com repertório produtivo e excelente domínio do texto.'
    ],
    erros: [
      { t: 'Tangenciar: falar do assunto geral e esquecer o recorte', ex: 'Tema sobre o estigma das doenças mentais e texto só sobre saúde mental' },
      { t: 'Repertório de bolso: citação decorada que serviria para qualquer tema', ex: '“Utopia”, de Thomas More, ou as “instituições zumbis”, de Bauman, sem relação real com o problema' },
      { t: 'Repertório citado e abandonado, sem explicar o que ele prova' },
      { t: 'Usar só os textos motivadores ou copiar trechos deles', ex: 'Linhas copiadas não contam' },
      { t: 'Contar uma história ou um depoimento pessoal em vez de defender uma tese' }
    ],
    alerta: 'Tangenciar o tema limita C2, C3 e C5 a 40 pontos cada. Fugir do tema zera a redação.',
    exemplo: {
      evite: 'Segundo Aristóteles, o ser humano é um animal político. Dessa forma, o envelhecimento é um problema no Brasil.',
      prefira: trechos('[O Estatuto da Pessoa Idosa garante transporte coletivo gratuito a partir dos 65 anos](repertório), mas, [sem calçadas e ônibus adaptados, esse direito pouco chega a quem tem mobilidade reduzida](ligação com o tema).')
    },
    revisar: [
      'Todas as palavras-chave do tema aparecem no texto',
      'A tese responde ao recorte, não só ao assunto geral',
      'Cada repertório vem seguido de uma frase que o liga ao argumento',
      'Nenhum trecho copiado da proposta',
      'Introdução, desenvolvimento e conclusão completos'
    ],
    treinar: [
      'Antes de escrever, sublinhe as palavras-chave do tema e escreva a tese respondendo a todas elas.',
      'Monte repertórios por eixo (educação, saúde, tecnologia, meio ambiente, cidadania) e treine adaptar o mesmo repertório a temas diferentes.',
      'Use o que você já sabe: leis, dados, livros, filmes, músicas e fatos históricos valem, desde que você explique a relação.'
    ],
    dica: 'Use repertório legitimado e, principalmente, produtivo: ligado à sua tese.'
  },
  {
    chave: 'c3', sigla: 'C3', nome: 'Projeto de texto', resumo: 'Organização dos argumentos', cor: '#12A5E1',
    avaliado: 'Se os argumentos foram escolhidos, desenvolvidos e organizados para defender um ponto de vista claro.',
    niveis: [
      'Informações sem relação com o tema e sem ponto de vista.',
      'Pouco relacionado ao tema ou incoerente, sem ponto de vista.',
      'Desorganizado ou contraditório, preso aos textos motivadores.',
      'Pouco organizado e limitado aos argumentos dos textos motivadores.',
      'Organizado, com indícios de autoria.',
      'Consistente e organizado, com autoria: um projeto de texto estratégico.'
    ],
    erros: [
      { t: 'Argumento só anunciado, sem explicação nem prova', ex: '“Isso é muito grave e precisa mudar.”' },
      { t: 'Repetir a ideia dos textos motivadores sem acrescentar nada' },
      { t: 'Contradição entre a tese e um dos argumentos' },
      { t: 'Informação solta, que não ajuda a defender a tese' },
      { t: 'Conclusão com ideia nova, que não foi discutida' }
    ],
    alerta: 'Ficar só nos argumentos dos textos motivadores trava a C3 em 120. Autoria é ir além deles com a sua interpretação.',
    exemplo: {
      evite: 'Outro problema é a falta de acessibilidade. Isso é muito grave e precisa mudar.',
      prefira: trechos('[Outro problema é a falta de acessibilidade urbana](afirmação): [sem rampas e calçadas regulares, o idoso deixa de sair de casa](explicação), [perde vínculos e fica mais vulnerável à depressão](consequência).')
    },
    revisar: [
      'A tese aparece clara na introdução',
      'Cada parágrafo de desenvolvimento defende uma ideia só',
      'Lidas em sequência, as primeiras frases dos parágrafos resumem o texto',
      'Nenhum argumento contradiz a tese',
      'A conclusão retoma o que foi discutido, sem ideia nova'
    ],
    treinar: [
      'Planeje em tópicos antes de escrever: tese, dois argumentos e o que cada parágrafo vai provar.',
      'Monte cada desenvolvimento em quatro passos: afirmação, explicação, prova e fecho ligado à tese.',
      'Pergunte “por quê?” e “e daí?” a cada afirmação: as respostas são o desenvolvimento.'
    ],
    dica: 'Planeje antes de escrever: tese clara e argumentos que a comprovem em ordem lógica.'
  },
  {
    chave: 'c4', sigla: 'C4', nome: 'Coesão', resumo: 'Articulação entre as ideias', cor: '#36B37D',
    avaliado: 'Como as frases e os parágrafos se ligam: conectivos, pronomes e retomadas.',
    niveis: [
      'Não articula as informações.',
      'Articulação precária.',
      'Articulação insuficiente, com muitas inadequações e poucos recursos.',
      'Articulação mediana, com inadequações e recursos pouco variados.',
      'Articula com poucas inadequações e recursos variados.',
      'Articula bem as partes do texto, com recursos coesivos variados.'
    ],
    erros: [
      { t: 'Conectivo com sentido errado', ex: '“Portanto” sem conclusão; “além disso” ligando ideias opostas' },
      { t: 'Repetir a mesma palavra em vez de retomá-la' },
      { t: 'Parágrafo que começa sem ligação com o anterior' },
      { t: 'Frases do mesmo parágrafo sem ligação entre si' },
      { t: 'Pronome ambíguo, que não deixa claro a quem se refere' },
      { t: 'Texto inteiro num parágrafo só' }
    ],
    alerta: 'Coesão não é quantidade de conectivo: “ademais” no começo de todo parágrafo não soma ponto. Conta a relação lógica entre as ideias.',
    exemplo: {
      evite: 'Os idosos sofrem preconceito. Os idosos são vistos como improdutivos. Os idosos acabam isolados.',
      prefira: trechos('Os idosos sofrem preconceito, [pois](causa) são vistos como improdutivos. [Por isso](conclusão), [essa parcela da população](retomada) acaba isolada.')
    },
    revisar: [
      'Cada parágrafo começa ligado ao anterior',
      'Nenhuma palavra importante repetida em frases seguidas',
      'Cada conectivo expressa a relação certa',
      'Todo pronome tem um referente claro'
    ],
    treinar: [
      'Tenha conectivos por função: adição (além disso), oposição (no entanto), causa (visto que), conclusão (portanto).',
      'Na revisão, circule as palavras repetidas e troque por pronome, sinônimo ou termo geral (“o idoso” → “essa população”).',
      'Ligue também as frases de dentro do parágrafo, não só o começo dele.'
    ],
    dica: 'Varie os conectivos e retome termos com sinônimos e pronomes.'
  },
  {
    chave: 'c5', sigla: 'C5', nome: 'Intervenção', resumo: 'Proposta de solução', cor: '#D08C21',
    avaliado: 'Se você propõe uma solução concreta para o problema discutido, ligada aos argumentos e que respeite os direitos humanos.',
    niveis: [
      'Sem proposta, fora do tema ou desrespeitando os direitos humanos.',
      'Proposta vaga, precária ou só sobre o assunto geral (em geral, 1 elemento).',
      'Proposta insuficiente ou desligada da discussão (em geral, 2 elementos).',
      'Proposta mediana, ligada ao tema (em geral, 3 elementos).',
      'Proposta bem elaborada e articulada (em geral, 4 elementos).',
      'Proposta detalhada, ligada ao tema e à discussão: agente, ação, meio, finalidade e detalhamento.'
    ],
    erros: [
      { t: 'Constatar em vez de propor', ex: '“É preciso mudar essa realidade.” não é proposta' },
      { t: 'Ação ou agente vagos', ex: '“O governo deve tomar medidas.”' },
      { t: 'Proposta condicional, que não deixa claro que você propõe', ex: '“Se houver investimento, o problema poderá diminuir.”' },
      { t: 'Solução para um problema que o texto não discutiu' },
      { t: 'Esquecer o detalhamento: um dos elementos explicado a mais' }
    ],
    alerta: 'Proposta que desrespeita os direitos humanos (violência, “justiça com as próprias mãos”, discriminação) recebe 0 na C5.',
    exemplo: {
      evite: 'Portanto, o governo deve tomar medidas para valorizar os idosos.',
      prefira: trechos('Portanto, [o Ministério da Saúde](agente) deve [ampliar os centros de convivência](ação), [por meio de parcerias com as prefeituras](meio), [a fim de reduzir o isolamento da população idosa](finalidade). [Esses espaços devem oferecer atividade física e oficinas de tecnologia](detalhamento).')
    },
    revisar: [
      'Quem faz? (agente concreto)',
      'O que faz? (ação clara)',
      'Como faz? (meio ou modo)',
      'Para quê? (finalidade)',
      'Um dos elementos detalhado',
      'A proposta resolve a causa discutida no desenvolvimento'
    ],
    treinar: [
      'Escreva a proposta respondendo a cinco perguntas: quem? o quê? como? para quê? e um detalhe a mais.',
      'Escolha o agente pelo alcance da ação: Ministérios, escolas, mídia, ONGs, famílias.',
      'Treine propostas para as causas que você apontou, não uma solução genérica pronta.'
    ],
    dica: 'Garanta agente, ação, meio, finalidade e detalhamento na proposta.'
  }
];
