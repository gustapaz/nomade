export type Category = "Passeio" | "Gastronomia" | "Cultura" | "Natureza";
export interface Destination {
  id: string;
  name: string;
  country: string;
  region: string;
  tag: string;
  description: string;
  color: string;
  days: number;
  vibe: string;
}
export interface Experience {
  id: string;
  destination: string;
  title: string;
  category: Category;
  description: string;
  duration: number;
  cost: number;
  x: number;
  y: number;
}
export const destinations: Destination[] = [
  {
    id: "lisboa",
    name: "Lisboa",
    country: "Portugal",
    region: "Europa",
    tag: "ENTRE LADEIRAS E DESCOBERTAS",
    description:
      "Azulejos, mirantes e um ritmo que pede mais uma pausa para o café. Um roteiro imaginário para descobrir a cidade sem pressa.",
    color: "#f0c0a4",
    days: 3,
    vibe: "Cultura & boa mesa",
  },
  {
    id: "santiago",
    name: "Santiago",
    country: "Chile",
    region: "América do Sul",
    tag: "A CIDADE ENCONTRA A CORDILHEIRA",
    description:
      "A energia urbana encontra montanhas no horizonte. Arte, sabores e pequenos respiros num roteiro cheio de contrastes.",
    color: "#d6d6eb",
    days: 3,
    vibe: "Cidade & natureza",
  },
  {
    id: "ouro-preto",
    name: "Ouro Preto",
    country: "Brasil",
    region: "Brasil",
    tag: "HISTÓRIAS EM CADA ESQUINA",
    description:
      "Ruas de pedra, fachadas que contam histórias e comida que abraça. Dias para caminhar, olhar e descobrir.",
    color: "#e9d4a6",
    days: 2,
    vibe: "História & afeto",
  },
  {
    id: "floripa",
    name: "Florianópolis",
    country: "Brasil",
    region: "Brasil",
    tag: "UM POUCO MAIS PERTO DO MAR",
    description:
      "Areia nos pés, caminhos verdes e dias com gosto de verão. Uma seleção imaginária para aproveitar o lado leve da ilha.",
    color: "#b8d6d3",
    days: 3,
    vibe: "Praia & ar livre",
  },
  {
    id: "buenos-aires",
    name: "Buenos Aires",
    country: "Argentina",
    region: "América do Sul",
    tag: "ESQUINAS COM PERSONALIDADE",
    description:
      "Livrarias, cafés e bairros com seu próprio compasso. Um convite para descobrir a cidade entre uma caminhada e outra.",
    color: "#e3c4c3",
    days: 3,
    vibe: "Cafés & cultura",
  },
  {
    id: "porto",
    name: "Porto",
    country: "Portugal",
    region: "Europa",
    tag: "ÀS MARGENS DE NOVAS MEMÓRIAS",
    description:
      "Fachadas coloridas, pontes e o prazer de seguir o rio. Pequenas descobertas para um roteiro com tempo de contemplar.",
    color: "#c8d4bd",
    days: 2,
    vibe: "Arquitetura & passeios",
  },
];
const entries: [string, string, Category, number, number, number, number][] = [
  ["lisboa", "Um café para começar", "Gastronomia", 60, 3500, 24, 25],
  ["lisboa", "Caminhada por Alfama", "Passeio", 120, 0, 69, 35],
  ["lisboa", "Mirante no fim da tarde", "Natureza", 60, 0, 48, 21],
  ["lisboa", "Uma manhã de azulejos", "Cultura", 90, 5000, 77, 57],
  ["lisboa", "Almoço com sabor de casa", "Gastronomia", 90, 8500, 38, 51],
  ["lisboa", "À beira do Tejo", "Passeio", 120, 0, 34, 76],
  ["lisboa", "Pausa para um pastel", "Gastronomia", 45, 2500, 53, 65],
  ["lisboa", "Museu e novas perspectivas", "Cultura", 120, 6000, 75, 78],
  ["lisboa", "Entre livros e histórias", "Cultura", 60, 2000, 23, 49],
  ["santiago", "Café no bairro Lastarria", "Gastronomia", 60, 3000, 24, 30],
  ["santiago", "Arte pelo caminho", "Cultura", 120, 4500, 54, 42],
  ["santiago", "Vista para a cordilheira", "Natureza", 120, 2500, 76, 26],
  ["santiago", "Sabores do mercado", "Gastronomia", 90, 7000, 35, 58],
  ["santiago", "Um parque no meio do dia", "Natureza", 90, 0, 70, 70],
  ["santiago", "Arquitetura sem pressa", "Passeio", 120, 0, 48, 77],
  ["ouro-preto", "Café entre as ladeiras", "Gastronomia", 60, 2500, 25, 28],
  ["ouro-preto", "Um passeio pelo centro", "Passeio", 120, 0, 50, 40],
  ["ouro-preto", "Histórias no museu", "Cultura", 90, 3000, 71, 35],
  ["ouro-preto", "Mesa mineira", "Gastronomia", 90, 6500, 36, 61],
  ["ouro-preto", "Ofícios e artesanato", "Cultura", 90, 2000, 65, 70],
  ["ouro-preto", "Um mirante para guardar", "Natureza", 60, 0, 77, 77],
  ["floripa", "Manhã perto da lagoa", "Natureza", 120, 0, 26, 27],
  ["floripa", "Almoço com vista", "Gastronomia", 90, 8000, 56, 40],
  ["floripa", "Caminho entre as dunas", "Passeio", 90, 0, 77, 58],
  ["floripa", "Um café na vila", "Gastronomia", 60, 3000, 35, 62],
  ["floripa", "Pôr do sol na ilha", "Natureza", 90, 0, 59, 78],
  ["floripa", "Histórias do centro", "Cultura", 120, 2500, 21, 48],
  ["buenos-aires", "Café em uma esquina", "Gastronomia", 60, 3500, 23, 27],
  ["buenos-aires", "Uma livraria para se perder", "Cultura", 90, 0, 53, 38],
  ["buenos-aires", "Ruas cheias de arte", "Passeio", 120, 0, 76, 59],
  ["buenos-aires", "Mesa para compartilhar", "Gastronomia", 90, 7500, 38, 63],
  ["buenos-aires", "Uma pausa no parque", "Natureza", 90, 0, 62, 78],
  ["buenos-aires", "Museu de novas ideias", "Cultura", 120, 4000, 78, 29],
  ["porto", "Café e um novo dia", "Gastronomia", 60, 3000, 24, 25],
  ["porto", "Passeio pela Ribeira", "Passeio", 120, 0, 49, 46],
  ["porto", "Olhar de outra margem", "Natureza", 90, 0, 74, 64],
  ["porto", "Azulejos e arquitetura", "Cultura", 90, 3500, 72, 30],
  ["porto", "Sabores da cidade", "Gastronomia", 90, 7500, 33, 62],
  ["porto", "Um museu para descobrir", "Cultura", 120, 4500, 45, 77],
];
export const experiences: Experience[] = entries.map(
  ([destination, title, category, duration, cost, x, y], i) => ({
    id: `exp-${i + 1}`,
    destination,
    title,
    category,
    duration,
    cost,
    x,
    y,
    description:
      category === "Gastronomia"
        ? "Uma pausa para conhecer sabores e conversar sem olhar o relógio. Local e valor meramente ilustrativos."
        : category === "Cultura"
          ? "Um encontro com histórias, detalhes e novas perspectivas. Experiência demonstrativa, sem ingresso ou reserva real."
          : category === "Natureza"
            ? "Um respiro no roteiro para apreciar a paisagem. Ponto fictício no mapa ilustrado, sem orientação de navegação."
            : "Um convite para caminhar e observar pequenos detalhes. Trajeto ilustrativo, sem localização ou rota real.",
  }),
);
export const categories: Category[] = [
  "Passeio",
  "Gastronomia",
  "Cultura",
  "Natureza",
];
export const destinationById = (id: string) =>
  destinations.find((d) => d.id === id)!;
export const experienceById = (id: string) =>
  experiences.find((e) => e.id === id);
