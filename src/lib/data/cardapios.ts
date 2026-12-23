import type { SecaoCardapio } from "./types";

// Dados fictícios. A chave é o id do restaurante em restaurantes.ts.
export const cardapios: Record<string, SecaoCardapio[]> = {
  "forno-da-vila": [
    {
      titulo: "Pizzas",
      itens: [
        {
          id: "margherita",
          nome: "Margherita",
          descricao: "Molho de tomate, muçarela, manjericão fresco e azeite",
          precoCentavos: 4990,
          emoji: "🍕",
        },
        {
          id: "calabresa",
          nome: "Calabresa",
          descricao: "Calabresa fatiada, cebola roxa e azeitonas pretas",
          precoCentavos: 5290,
          emoji: "🍕",
        },
        {
          id: "quatro-queijos",
          nome: "Quatro queijos",
          descricao: "Muçarela, gorgonzola, parmesão e catupiry",
          precoCentavos: 5890,
          emoji: "🧀",
        },
      ],
    },
    {
      titulo: "Sobremesas",
      itens: [
        {
          id: "pizza-chocolate",
          nome: "Pizza de chocolate",
          descricao: "Broto com chocolate ao leite e morangos",
          precoCentavos: 3490,
          emoji: "🍫",
        },
      ],
    },
    {
      titulo: "Bebidas",
      itens: [
        {
          id: "refrigerante",
          nome: "Refrigerante 2 L",
          descricao: "Cola ou guaraná",
          precoCentavos: 1400,
          emoji: "🥤",
        },
        {
          id: "suco-uva",
          nome: "Suco de uva integral",
          descricao: "Garrafa de 1 L, sem adição de açúcar",
          precoCentavos: 1890,
          emoji: "🍇",
        },
      ],
    },
  ],
  "brasa-burger": [
    {
      titulo: "Hambúrgueres",
      itens: [
        {
          id: "classico",
          nome: "Brasa clássico",
          descricao: "Carne de 160 g, queijo prato, alface, tomate e maionese",
          precoCentavos: 2890,
          emoji: "🍔",
        },
        {
          id: "bacon",
          nome: "Brasa bacon",
          descricao: "Carne de 160 g, cheddar, bacon crocante e barbecue",
          precoCentavos: 3390,
          emoji: "🥓",
        },
        {
          id: "vegetariano",
          nome: "Brasa da horta",
          descricao: "Hambúrguer de grão-de-bico, queijo branco e rúcula",
          precoCentavos: 2990,
          emoji: "🌱",
        },
      ],
    },
    {
      titulo: "Acompanhamentos",
      itens: [
        {
          id: "batata",
          nome: "Batata frita",
          descricao: "Porção de 300 g com sal e páprica",
          precoCentavos: 1690,
          emoji: "🍟",
        },
        {
          id: "aneis-cebola",
          nome: "Anéis de cebola",
          descricao: "Dez unidades empanadas, com molho da casa",
          precoCentavos: 1890,
          emoji: "🧅",
        },
      ],
    },
    {
      titulo: "Bebidas",
      itens: [
        {
          id: "milk-shake",
          nome: "Milk-shake",
          descricao: "Chocolate, morango ou baunilha, 400 ml",
          precoCentavos: 1990,
          emoji: "🥤",
        },
      ],
    },
  ],
  "sushi-do-porto": [
    {
      titulo: "Combinados",
      itens: [
        {
          id: "combinado-porto",
          nome: "Combinado do Porto",
          descricao: "20 peças: sushis, sashimis e uramakis variados",
          precoCentavos: 7990,
          emoji: "🍱",
        },
        {
          id: "combinado-salmao",
          nome: "Combinado salmão",
          descricao: "16 peças, todas de salmão",
          precoCentavos: 6890,
          emoji: "🍣",
        },
      ],
    },
    {
      titulo: "Temaki e pratos quentes",
      itens: [
        {
          id: "temaki-salmao",
          nome: "Temaki de salmão",
          descricao: "Salmão, cream cheese e cebolinha",
          precoCentavos: 3290,
          emoji: "🍙",
        },
        {
          id: "lamen",
          nome: "Lámen de porco",
          descricao: "Caldo encorpado, macarrão, porco assado e ovo",
          precoCentavos: 4590,
          emoji: "🍜",
        },
        {
          id: "guioza",
          nome: "Guioza",
          descricao: "Seis unidades de porco com legumes",
          precoCentavos: 2690,
          emoji: "🥟",
        },
      ],
    },
    {
      titulo: "Bebidas",
      itens: [
        {
          id: "cha-verde",
          nome: "Chá verde",
          descricao: "Quente ou gelado, 300 ml",
          precoCentavos: 890,
          emoji: "🍵",
        },
      ],
    },
  ],
  "panela-de-barro": [
    {
      titulo: "Pratos",
      itens: [
        {
          id: "feijoada",
          nome: "Feijoada completa",
          descricao: "Com arroz, couve, farofa e laranja",
          precoCentavos: 4290,
          emoji: "🍲",
        },
        {
          id: "moqueca",
          nome: "Moqueca de peixe",
          descricao: "Leite de coco, dendê e pimentões, com arroz e pirão",
          precoCentavos: 5490,
          emoji: "🐟",
        },
        {
          id: "frango-quiabo",
          nome: "Frango com quiabo",
          descricao: "Com arroz, angu e couve refogada",
          precoCentavos: 3690,
          emoji: "🍗",
        },
      ],
    },
    {
      titulo: "Sobremesas",
      itens: [
        {
          id: "pudim",
          nome: "Pudim de leite",
          descricao: "Fatia com calda de caramelo",
          precoCentavos: 1290,
          emoji: "🍮",
        },
      ],
    },
    {
      titulo: "Bebidas",
      itens: [
        {
          id: "suco-maracuja",
          nome: "Suco de maracujá",
          descricao: "Natural, 500 ml",
          precoCentavos: 1190,
          emoji: "🧃",
        },
        {
          id: "agua-coco",
          nome: "Água de coco",
          descricao: "Garrafa de 500 ml",
          precoCentavos: 990,
          emoji: "🥥",
        },
      ],
    },
  ],
  "taco-loco": [
    {
      titulo: "Tacos e burritos",
      itens: [
        {
          id: "tacos-carne",
          nome: "Tacos de carne",
          descricao:
            "Três unidades com carne temperada, queijo e pico de gallo",
          precoCentavos: 3190,
          emoji: "🌮",
        },
        {
          id: "tacos-frango",
          nome: "Tacos de frango",
          descricao: "Três unidades com frango desfiado e guacamole",
          precoCentavos: 2990,
          emoji: "🌮",
        },
        {
          id: "burrito",
          nome: "Burrito loco",
          descricao: "Carne, feijão, arroz, queijo e creme azedo",
          precoCentavos: 3590,
          emoji: "🌯",
        },
      ],
    },
    {
      titulo: "Para dividir",
      itens: [
        {
          id: "nachos",
          nome: "Nachos com guacamole",
          descricao: "Tortilhas crocantes, guacamole e molho de queijo",
          precoCentavos: 2790,
          emoji: "🥑",
        },
        {
          id: "churros",
          nome: "Churros",
          descricao: "Seis minichurros com doce de leite",
          precoCentavos: 1890,
          emoji: "🍩",
        },
      ],
    },
    {
      titulo: "Bebidas",
      itens: [
        {
          id: "limonada",
          nome: "Limonada com hortelã",
          descricao: "Natural, 500 ml",
          precoCentavos: 1290,
          emoji: "🍋",
        },
      ],
    },
  ],
  "folha-verde": [
    {
      titulo: "Saladas",
      itens: [
        {
          id: "caesar",
          nome: "Caesar com frango",
          descricao: "Alface, frango grelhado, croutons e parmesão",
          precoCentavos: 3290,
          emoji: "🥗",
        },
        {
          id: "mediterranea",
          nome: "Mediterrânea",
          descricao: "Grão-de-bico, pepino, tomate, azeitona e queijo feta",
          precoCentavos: 3490,
          emoji: "🫒",
        },
      ],
    },
    {
      titulo: "Bowls e wraps",
      itens: [
        {
          id: "bowl-quinoa",
          nome: "Bowl de quinoa",
          descricao: "Quinoa, abacate, cenoura, edamame e molho de gergelim",
          precoCentavos: 3790,
          emoji: "🥑",
        },
        {
          id: "wrap-legumes",
          nome: "Wrap de legumes",
          descricao: "Legumes grelhados, homus e rúcula",
          precoCentavos: 2690,
          emoji: "🌯",
        },
      ],
    },
    {
      titulo: "Bebidas",
      itens: [
        {
          id: "suco-verde",
          nome: "Suco verde",
          descricao: "Couve, maçã, limão e gengibre, 400 ml",
          precoCentavos: 1390,
          emoji: "🥬",
        },
        {
          id: "suco-laranja",
          nome: "Suco de laranja",
          descricao: "Natural, 400 ml",
          precoCentavos: 1190,
          emoji: "🍊",
        },
      ],
    },
  ],
  "nonna-massas": [
    {
      titulo: "Massas",
      itens: [
        {
          id: "espaguete-bolonhesa",
          nome: "Espaguete à bolonhesa",
          descricao: "Molho de carne cozido lentamente e parmesão",
          precoCentavos: 3890,
          emoji: "🍝",
        },
        {
          id: "lasanha",
          nome: "Lasanha da nonna",
          descricao: "Carne, molho branco, presunto e muçarela gratinada",
          precoCentavos: 4490,
          emoji: "🧀",
        },
        {
          id: "nhoque",
          nome: "Nhoque ao sugo",
          descricao: "Nhoque de batata, molho de tomate e manjericão",
          precoCentavos: 3690,
          emoji: "🍅",
        },
      ],
    },
    {
      titulo: "Entradas e sobremesas",
      itens: [
        {
          id: "bruschetta",
          nome: "Bruschetta",
          descricao: "Quatro fatias com tomate, alho e manjericão",
          precoCentavos: 2190,
          emoji: "🥖",
        },
        {
          id: "tiramisu",
          nome: "Tiramisù",
          descricao: "Mascarpone, café e cacau",
          precoCentavos: 1990,
          emoji: "🍰",
        },
      ],
    },
    {
      titulo: "Bebidas",
      itens: [
        {
          id: "soda-italiana",
          nome: "Soda italiana",
          descricao: "Maçã verde ou frutas vermelhas, 400 ml",
          precoCentavos: 1490,
          emoji: "🥤",
        },
      ],
    },
  ],
  "acai-da-praia": [
    {
      titulo: "Açaí",
      itens: [
        {
          id: "acai-tradicional",
          nome: "Açaí tradicional",
          descricao: "Banana e granola, 500 ml",
          precoCentavos: 2190,
          emoji: "🍌",
        },
        {
          id: "acai-morango",
          nome: "Açaí com morango",
          descricao: "Morango, leite em pó e leite condensado, 500 ml",
          precoCentavos: 2590,
          emoji: "🍓",
        },
        {
          id: "acai-tropical",
          nome: "Açaí tropical",
          descricao: "Manga, kiwi e coco ralado, 500 ml",
          precoCentavos: 2490,
          emoji: "🥭",
        },
      ],
    },
    {
      titulo: "Sobremesas",
      itens: [
        {
          id: "sorvete",
          nome: "Taça de sorvete",
          descricao: "Duas bolas com calda de chocolate",
          precoCentavos: 1690,
          emoji: "🍨",
        },
        {
          id: "brownie",
          nome: "Brownie com sorvete",
          descricao: "Brownie morno e uma bola de baunilha",
          precoCentavos: 1990,
          emoji: "🍫",
        },
        {
          id: "salada-frutas",
          nome: "Salada de frutas",
          descricao: "Frutas da estação, 300 ml",
          precoCentavos: 1390,
          emoji: "🍉",
        },
      ],
    },
  ],
};
