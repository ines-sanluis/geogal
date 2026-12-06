export interface Group {
  title: string;
  words: [string, string, string, string];
}

// Each puzzle has four groups of four words. Groups are ordered from the
// easiest to the hardest, which also sets their colour.
const PUZZLES: Group[][] = [
  [
    { title: "Pratos típicos", words: ["polbo", "filloas", "empanada", "lacón"] },
    { title: "Instrumentos tradicionais", words: ["gaita", "pandeiro", "bombo", "zanfona"] },
    { title: "Ríos galegos", words: ["Miño", "Sil", "Ulla", "Tambre"] },
    { title: "Seres da mitoloxía galega", words: ["meiga", "trasno", "mouro", "nubeiro"] },
  ],
  [
    { title: "Estacións do ano", words: ["primavera", "verán", "outono", "inverno"] },
    { title: "Días da semana", words: ["luns", "martes", "mércores", "xoves"] },
    { title: "Meses do ano", words: ["xaneiro", "febreiro", "outubro", "decembro"] },
    { title: "Momentos do día", words: ["mañá", "tarde", "serán", "noite"] },
  ],
  [
    { title: "Insectos", words: ["bolboreta", "formiga", "abella", "grilo"] },
    { title: "Aves", words: ["pega", "corvo", "merlo", "moucho"] },
    { title: "Animais do monte", words: ["raposa", "lobo", "xabarín", "esquío"] },
    { title: "Marisco", words: ["nécora", "percebe", "ameixa", "berberecho"] },
  ],
  [
    { title: "Partes do corpo", words: ["xeonllo", "nocello", "cóbado", "embigo"] },
    { title: "Roupa e calzado", words: ["saia", "camisa", "luvas", "zocas"] },
    { title: "Partes da casa", words: ["xanela", "porta", "cociña", "lareira"] },
    { title: "Na cociña", words: ["tixola", "pota", "culler", "garfo"] },
  ],
  [
    { title: "Provincias galegas", words: ["A Coruña", "Lugo", "Ourense", "Pontevedra"] },
    { title: "Illas galegas", words: ["Cíes", "Ons", "Sálvora", "Cortegada"] },
    { title: "Cabos da costa galega", words: ["Fisterra", "Ortegal", "Touriñán", "Vilán"] },
    { title: "Serras galegas", words: ["Ancares", "Courel", "Xurés", "Faro"] },
  ],
  [
    { title: "Cores", words: ["vermello", "amarelo", "verde", "azul"] },
    { title: "Froitas", words: ["mazá", "pexego", "cereixa", "amorodo"] },
    { title: "Árbores", words: ["carballo", "castiñeiro", "bidueiro", "piñeiro"] },
    { title: "Formas de chover", words: ["orballo", "babuxa", "treboada", "chaparrada"] },
  ],
  [
    { title: "Festas populares", words: ["Entroido", "Magosto", "San Xoán", "Samaín"] },
    { title: "Doces tradicionais", words: ["freixós", "orellas", "melindres", "rosca"] },
    { title: "Escritores das Letras Galegas", words: ["Rosalía", "Castelao", "Cunqueiro", "Pondal"] },
    { title: "Bebidas", words: ["queimada", "augardente", "albariño", "licor café"] },
  ],
  [
    { title: "Construcións tradicionais", words: ["hórreo", "cruceiro", "pazo", "palleira"] },
    { title: "Embarcacións tradicionais", words: ["dorna", "gamela", "traiñeira", "lancha"] },
    { title: "Ferramentas do campo", words: ["fouce", "angazo", "sacho", "legón"] },
    { title: "Xogos tradicionais", words: ["trompo", "billarda", "chave", "ra"] },
  ],
];

export default PUZZLES;
