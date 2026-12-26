// Estruturas clicáveis do campus: prédios, monumentos e conquistas especiais.
// Postes, árvores, canteiros, bancos e pessoas ficam de fora de propósito.

export type TrilhaEstrutura = 'geral' | 'linguagens' | 'humanas' | 'naturezas' | 'exatas';

export interface DefEstrutura {
  id: string;
  trilha: TrilhaEstrutura;
  nome: string;
  texto: string;
  /** Reconhece as peças da estrutura pelo nome. */
  re: RegExp;
  /** Conquista que transforma a estrutura (ex.: Reitoria Dourada). */
  marco?: string;
}

export const ESTRUTURAS: DefEstrutura[] = [
  // Universidade
  { id: 'reitoria', trilha: 'geral', re: /^Reitoria · /, nome: 'Reitoria', marco: 'reitoria', texto: 'O prédio principal da universidade, onde ficam a administração e o gabinete do reitor.' },
  { id: 'torre', trilha: 'geral', re: /^(Torre do relógio|Torre) · /, nome: 'Torre do relógio', texto: 'Marca as horas do campus e mostra o relógio do dia no alto da reitoria.' },
  { id: 'fonte', trilha: 'geral', re: /^Fonte /, nome: 'Fonte da praça', marco: 'fonte', texto: 'O ponto de encontro do campus: todo mundo marca de se ver aqui.' },
  { id: 'praca', trilha: 'geral', re: /^Praça · /, nome: 'Praça central', marco: 'praca', texto: 'O cruzamento dos caminhos das quatro áreas, bem no meio do campus.' },
  { id: 'portal', trilha: 'geral', re: /^(Portão simples|Portal )/, nome: 'Portal de entrada', marco: 'portal', texto: 'A entrada da universidade, de frente para a avenida.' },
  { id: 'residencia-a', trilha: 'geral', re: /^Residência A/, nome: 'Residência estudantil A', texto: 'Moradia de quem veio de longe para estudar, com varandas viradas para o campus.' },
  { id: 'residencia-b', trilha: 'geral', re: /^Residência B/, nome: 'Residência estudantil B', texto: 'A segunda moradia estudantil, construída quando o campus começou a lotar.' },
  { id: 'monumento', trilha: 'geral', re: /^Monumento/, nome: 'Monumento “Universidade”', texto: 'O letreiro que todo calouro usa de fundo na primeira foto do campus.' },
  // Linguagens
  { id: 'biblioteca', trilha: 'linguagens', re: /^Biblioteca · /, nome: 'Biblioteca', texto: 'Estantes do chão ao teto, terraço de leitura e silêncio garantido para estudar.' },
  { id: 'teatro', trilha: 'linguagens', re: /^Teatro · /, nome: 'Teatro', texto: 'Palco das peças, dos saraus e das formaturas, com o frontão de máscaras na fachada.' },
  { id: 'radio', trilha: 'linguagens', re: /^(Rádio do campus|Rádio) · /, nome: 'Rádio do campus', texto: 'O estúdio que leva música, entrevistas e os avisos do dia para o campus inteiro.' },
  { id: 'idiomas', trilha: 'linguagens', re: /^Escola de idiomas · /, nome: 'Escola de idiomas', texto: 'Aulas de inglês, espanhol e outras línguas, com intercambistas pelos corredores.' },
  { id: 'cinema', trilha: 'linguagens', re: /^Cinema · /, nome: 'Cinema', texto: 'Uma sala art déco que exibe clássicos e os filmes que caem no ENEM.' },
  { id: 'escritor', trilha: 'linguagens', re: /^Estátua do escritor/, nome: 'Estátua do escritor', texto: 'Uma homenagem aos autores da literatura brasileira, na frente do teatro.' },
  // Humanas
  { id: 'templo', trilha: 'humanas', re: /^Templo · /, nome: 'Templo de Humanas', texto: 'O prédio principal de Humanas, inspirado nos templos gregos onde a filosofia começou.' },
  { id: 'globo', trilha: 'humanas', re: /^Globo/, nome: 'Globo terrestre', texto: 'Um globo gigante para lembrar que História e Geografia acontecem no mundo todo.' },
  { id: 'historia', trilha: 'humanas', re: /^História · /, nome: 'Instituto de História', texto: 'Arquivos, mapas antigos e uma lanterna de cobre no alto do frontão.' },
  { id: 'coliseu', trilha: 'humanas', re: /^Coliseu · /, nome: 'Coliseu', texto: 'Uma réplica do anfiteatro romano, palco dos grandes debates de Humanas.' },
  { id: 'geografia', trilha: 'humanas', re: /^Geografia · /, nome: 'Instituto de Geografia', texto: 'Mapa-múndi na fachada, estação meteorológica e antena de satélite no telhado.' },
  { id: 'obelisco', trilha: 'humanas', re: /^Obelisco/, nome: 'Obelisco', texto: 'Um monumento de pedra inspirado no Egito Antigo, no caminho até o templo.' },
  { id: 'liberdade', trilha: 'humanas', re: /^Estátua da liberdade/, nome: 'Estátua da Liberdade', texto: 'Uma réplica da estátua de Nova York, que lembra as revoluções estudadas em História.' },
  // Natureza
  { id: 'estufa', trilha: 'naturezas', re: /^Estufa · /, nome: 'Estufa', texto: 'Uma cúpula de vidro com plantas do mundo todo, perfeita para as aulas de Biologia.' },
  { id: 'horta', trilha: 'naturezas', re: /^Horta · /, nome: 'Horta', texto: 'Canteiros cuidados pelos alunos, com irrigação e mudas novas toda semana.' },
  { id: 'galpao', trilha: 'naturezas', re: /^Galpão · /, nome: 'Galpão da horta', texto: 'Onde ficam as ferramentas da horta, debaixo de um telhado verde.' },
  { id: 'lago', trilha: 'naturezas', re: /^Lago$/, nome: 'Lago', texto: 'Um lago com peixes e bancos na beira, para estudar ouvindo a água.' },
  { id: 'quimica', trilha: 'naturezas', re: /^Química · /, nome: 'Instituto de Química', texto: 'Laboratórios, um frasco gigante e o hexágono do benzeno na fachada.' },
  { id: 'fisica', trilha: 'naturezas', re: /^(Laboratório de física|Física) · /, nome: 'Laboratório de Física', texto: 'Experimentos de mecânica, óptica e eletricidade debaixo de uma cúpula.' },
  { id: 'turbina', trilha: 'naturezas', re: /^(Turbina eólica|Turbina) · /, nome: 'Turbina eólica', texto: 'Gera parte da energia do campus com o vento: aula de Física funcionando ao vivo.' },
  // Matemática
  { id: 'observatorio', trilha: 'exatas', re: /^Observatório · /, nome: 'Observatório', texto: 'Um telescópio debaixo da cúpula dourada, aberto nas noites de céu limpo.' },
  { id: 'computacao', trilha: 'exatas', re: /^Computação · /, nome: 'Prédio de Computação', texto: 'Laboratórios, sala de servidores e o cubo </> que acende à noite.' },
  { id: 'piramide', trilha: 'exatas', re: /^Pirâmide/, nome: 'Pirâmide de vidro', texto: 'Geometria pura no meio do jardim: quatro faces de vidro e nenhum ângulo fora do lugar.' },
  { id: 'instituto', trilha: 'exatas', re: /^(Instituto de Matemática|Instituto) · /, nome: 'Instituto de Matemática', texto: 'A torre Σ e a fórmula na fachada avisam: aqui se resolve tudo.' },
  { id: 'banco', trilha: 'exatas', re: /^Banco · /, nome: 'Agência bancária', texto: 'A agência do campus, onde juros, porcentagem e matemática financeira viram rotina.' },
];

const POR_TRILHA = new Map<string, DefEstrutura[]>();
for (const d of ESTRUTURAS) POR_TRILHA.set(d.trilha, [...(POR_TRILHA.get(d.trilha) ?? []), d]);

/** Estrutura a que uma peça pertence (ou null, para decoração). */
export function estruturaDaPeca(trilha: string, nome: string): DefEstrutura | null {
  return POR_TRILHA.get(trilha)?.find(d => d.re.test(nome)) ?? null;
}

/** Conquistas especiais e as lojas: nome, descrição e o que vem depois. */
export interface DefEspecial { nome: string; area: string; cor: string; texto: string; marco: string; proximo?: string; }

export const ESPECIAIS: Record<string, DefEspecial> = {
  posto: { nome: 'Posto de saúde', area: 'Saúde', cor: '#E5484D', marco: 'posto', proximo: 'hospital', texto: 'O atendimento de saúde do campus, com ambulância de plantão na porta.' },
  hospital: { nome: 'Hospital Universitário', area: 'Saúde', cor: '#E5484D', marco: 'hospital', texto: 'Torre de vidro com heliponto, ala clínica e pronto-socorro: é aqui que os residentes de Medicina aprendem na prática.' },
  odonto: { nome: 'Clínica de Odontologia', area: 'Saúde', cor: '#2BB5A8', marco: 'odonto', texto: 'Atendimento odontológico com um dente gigante no telhado e uma escova na esquina.' },
  terra: { nome: 'Campo de terra', area: 'Lazer', cor: '#36B37D', marco: 'terra', proximo: 'campo', texto: 'O campinho de terra batida do outro lado do rio, com traves de madeira.' },
  campo: { nome: 'Campo de futebol', area: 'Lazer', cor: '#36B37D', marco: 'campo', proximo: 'estadio', texto: 'Gramado de verdade, com as linhas pintadas e rede nos gols.' },
  estadio: { nome: 'Estádio do campus', area: 'Lazer', cor: '#36B37D', marco: 'estadio', texto: 'Arquibancada coberta, placar e refletores para os jogos à noite.' },
  quadras: { nome: 'Quadras esportivas', area: 'Lazer', cor: '#36B37D', marco: 'quadras', texto: 'Basquete e vôlei lado a lado, sempre com alguém treinando.' },
  piscina: { nome: 'Piscina', area: 'Lazer', cor: '#36B37D', marco: 'piscina', proximo: 'aquatico', texto: 'Água limpa e borda de pedra para um mergulho entre uma questão e outra.' },
  aquatico: { nome: 'Parque aquático', area: 'Lazer', cor: '#36B37D', marco: 'aquatico', texto: 'Raias para nadar, toboágua, trampolim e espreguiçadeiras com guarda-sol.' },
  trilha: { nome: 'Trilha de corrida', area: 'Lazer', cor: '#36B37D', marco: 'trilha', proximo: 'pista', texto: 'Uma trilha de terra batida em volta do gramado, com cones e corredores treinando.' },
  pista: { nome: 'Pista olímpica', area: 'Lazer', cor: '#36B37D', marco: 'pista', texto: 'Seis raias, caixa de areia para o salto e círculo de arremesso.' },
  trem: { nome: 'Estação de trem', area: 'Transporte', cor: '#2836C6', marco: 'trem', proximo: 'metro', texto: 'Uma estaçãozinha de tijolos e a maria-fumaça que para a cada volta.' },
  metro: { nome: 'Estação de metrô', area: 'Transporte', cor: '#2836C6', marco: 'metro', texto: 'Estação de vidro na frente do portal e um trem elétrico que passa de tempos em tempos.' },
  van: { nome: 'Ponto de van', area: 'Transporte', cor: '#2836C6', marco: 'van', proximo: 'onibus', texto: 'Um ponto simples do outro lado da avenida, onde a van para de vez em quando.' },
  onibus: { nome: 'Ponto de ônibus', area: 'Transporte', cor: '#2836C6', marco: 'onibus', texto: 'O ponto com abrigo de vidro onde o ônibus da universidade para.' },
};

/** Descrição de cada loja da praça de alimentação, na ordem em que abrem. */
export const TEXTO_LOJAS = [
  'Pizza de forno a lenha: quando a chaminé solta fumaça, é fornada saindo.',
  'Suco de fruta batido na hora, com o balcão de bambu cheio de laranja e abacaxi.',
  'Pastel frito na hora e caldo de cana, do jeitinho de feira.',
  'Bebidas geladas direto das geladeiras do contêiner.',
  'Bolos, tortas e doces na vitrine, num sobrado de telhado francês.',
  'Sorvete de massa no quiosque redondo com a casquinha gigante no topo.',
  'Café coado, pão de queijo e um terraço com pérgola para estudar.',
  'Açaí na tigela com granola e fruta, servido no chalé roxo.',
  'Hambúrguer artesanal no galpão de neon.',
  'Tapioca recheada na hora, servida no food truck.',
  'Cachorro-quente prensado com purê e batata palha, servido no trailer com a salsicha gigante no teto.',
];
