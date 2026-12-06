// Questions about Galician rivers and mountains: [question, answer, ...wrong]
export type Fact = [string, string, string, string, string];

const RIA = (r: string) => `Ría de ${r}`;

export const RIVERS: Fact[] = [
  ["Onde desemboca o Tambre?", RIA("Muros e Noia"), RIA("Arousa"), RIA("Vigo"), RIA("Ribadeo")],
  ["Onde desemboca o Ulla?", RIA("Arousa"), RIA("Pontevedra"), RIA("Ferrol"), RIA("Viveiro")],
  ["Onde desemboca o Lérez?", RIA("Pontevedra"), RIA("Muros e Noia"), RIA("Betanzos"), RIA("Foz")],
  ["Onde desemboca o Eume?", RIA("Ares"), RIA("Vigo"), RIA("Corme e Laxe"), RIA("Arousa")],
  ["Onde desemboca o Mandeo?", RIA("Betanzos"), RIA("Pontevedra"), RIA("Muros e Noia"), RIA("Viveiro")],
  ["Onde desemboca o Verdugo?", RIA("Vigo"), RIA("Arousa"), RIA("Ares"), RIA("Ribadeo")],
  ["Onde desemboca o Eo?", RIA("Ribadeo"), RIA("Viveiro"), RIA("Vigo"), RIA("Muros e Noia")],
  ["Onde desemboca o Landro?", RIA("Viveiro"), RIA("Ribadeo"), RIA("Pontevedra"), RIA("Arousa")],
  ["Onde desemboca o Anllóns?", RIA("Corme e Laxe"), RIA("Betanzos"), RIA("Vigo"), RIA("Foz")],
  ["Onde desemboca o Umia?", RIA("Arousa"), RIA("Vigo"), RIA("Ferrol"), RIA("Ribadeo")],
  ["Onde desemboca o Limia?", "En Portugal, en Viana do Castelo", RIA("Arousa"), RIA("Vigo"), "No río Sil"],
  ["En que río desemboca o Sil?", "Miño", "Ulla", "Tambre", "Eo"],
  ["En que río desemboca o Sar?", "Ulla", "Miño", "Lérez", "Eume"],
  ["En que río desemboca o Avia?", "Miño", "Sil", "Ulla", "Tambre"],
  ["En que río desemboca o Cabe?", "Sil", "Ulla", "Lérez", "Mandeo"],
  ["En que río desemboca o Deza?", "Ulla", "Sil", "Eo", "Mero"],
  ["Que río pasa por Ourense?", "Miño", "Ulla", "Lérez", "Tambre"],
  ["Que río pasa por Lugo?", "Miño", "Sil", "Lérez", "Ulla"],
  ["Que río pasa por Pontevedra?", "Lérez", "Miño", "Sil", "Mandeo"],
  ["Que río pasa por Santiago de Compostela?", "Sar", "Miño", "Eume", "Lérez"],
  ["Que río pasa por Monforte de Lemos?", "Cabe", "Lérez", "Tambre", "Mandeo"],
  ["Que río pasa por Betanzos?", "Mandeo", "Sil", "Umia", "Avia"],
  ["Que río pasa por Verín?", "Támega", "Lérez", "Mandeo", "Eo"],
  ["Que río pasa por Xinzo de Limia?", "Limia", "Ulla", "Eume", "Tambre"],
  ["Que río pasa polo Barco de Valdeorras?", "Sil", "Ulla", "Lérez", "Tambre"],
  ["Que río pasa por Pontedeume?", "Eume", "Miño", "Sil", "Lérez"],
  ["Que río forma a fervenza do Ézaro ao chegar ao mar?", "Xallas", "Tambre", "Sil", "Mandeo"],
  ["Cal é o río máis longo de Galicia?", "Miño", "Sil", "Ulla", "Tambre"],
  ["Que río fai fronteira con Portugal?", "Miño", "Sil", "Ulla", "Eo"],
  ["Que río fai fronteira con Asturias na súa desembocadura?", "Eo", "Miño", "Sil", "Mandeo"],
];

export const MOUNTAINS: Fact[] = [
  ["Cal é o cumio máis alto de Galicia?", "Pena Trevinca", "Cabeza de Manzaneda", "Monte Pindo", "Monte Aloia"],
  ["En que provincia está Pena Trevinca?", "Ourense", "Lugo", "A Coruña", "Pontevedra"],
  ["Que monte se coñece como o «Olimpo celta»?", "Monte Pindo", "Monte Aloia", "Monte Xalo", "Monte de Santa Trega"],
  ["Que monte foi o primeiro parque natural de Galicia?", "Monte Aloia", "Monte Pindo", "Monte Louro", "Pena Trevinca"],
  ["En que serra está a Cabeza de Manzaneda?", "Serra de Queixa", "Serra dos Ancares", "Serra da Capelada", "Serra do Xurés"],
  ["Onde está o monte de Santa Trega, co seu famoso castro?", "A Guarda", "Tui", "Muros", "Cedeira"],
  ["Onde están os cantís da Vixía Herbeira?", "Serra da Capelada", "Serra dos Ancares", "Serra do Courel", "Serra do Xurés"],
  ["Que serra comparten Galicia e Portugal nun parque natural?", "Serra do Xurés", "Serra dos Ancares", "Serra da Capelada", "Serra do Courel"],
  ["Mustallar e Tres Bispos son cumios de...", "Serra dos Ancares", "Serra do Xurés", "Serra da Capelada", "Serra do Suído"],
  ["En que concello está o Monte Louro?", "Muros", "A Guarda", "Cedeira", "Foz"],
  ["En que cidade está o Monte do Gozo, o último alto do Camiño Francés?", "Santiago de Compostela", "Lugo", "Ourense", "Pontevedra"],
  ["En que cidade está o Monte de San Pedro?", "A Coruña", "Vigo", "Ferrol", "Lugo"],
  ["Que fraga é un dos tesouros da Serra do Courel?", "Devesa da Rogueira", "Fragas do Eume", "Illas Cíes", "Fervenza do Ézaro"],
  ["A serra do Galiñeiro está entre Vigo e...", "Gondomar", "Lugo", "Ferrol", "Verín"],
];
