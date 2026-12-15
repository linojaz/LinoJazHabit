// Catálogo de la tienda Lino Jaz, copiado de la tienda actual de Tiendanube (14/12/2026).
// Precios, variantes y stock tal como estaban publicados ese día. Las fotos todavía no se migraron.
// Los precios se validan SIEMPRE en el servidor al crear el pago.

export type Kind = "vela" | "difusor" | "spray" | "manta" | "cesta" | "bandeja" | "yeso" | "cuadro" | "set" | "servicio";
export type Option = { name: string; values: string[] };

export type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  price: number; // ARS; 0 = a consultar (no se compra online)
  kind: Kind;
  cats: string[];
  options: Option[];
  stock?: number; // stock por variante; undefined = sin límite
  stockBy?: { option: string; values: Record<string, number> }; // stock según el valor de una opción
  madeToOrder?: string; // "Lo elaboramos en 3 a 10 días hábiles"
  tagline?: string;
  desc: string[];
  details?: string[];
  care?: string;
  aroma?: string; // slug de aroma para las velas
  wholesale?: boolean; // aplica descuento por cantidad
  tone?: string; // color de fondo de la ilustración
};

export type Category = { slug: string; name: string; parent?: string; blurb?: string };

export const CATEGORIES: Category[] = [
  { slug: "tienda", name: "Tienda", blurb: "Todo Lino Jaz: aromas, textiles, cestería nórdica y objetos para la casa." },
  { slug: "aromas", name: "Aromas", parent: "tienda", blurb: "Velas de soja, difusores y home sprays para perfumar la casa sin apuro." },
  { slug: "velas-aromaticas", name: "Velas aromáticas", parent: "aromas" },
  { slug: "difusores", name: "Difusores", parent: "aromas" },
  { slug: "home-sprays", name: "Home sprays", parent: "aromas" },
  { slug: "gift-sets", name: "Gift sets", parent: "tienda", blurb: "Sets listos para regalar, con packaging de Lino Jaz." },
  { slug: "home", name: "Home", parent: "tienda", blurb: "Objetos para la casa, hechos a mano en Córdoba." },
  { slug: "textiles", name: "Textiles", parent: "tienda", blurb: "Mantas Piano Piano: despacio, de a poco." },
  { slug: "cesteria-nordica", name: "Cestería nórdica", parent: "tienda", blurb: "Piezas de cordón trenzado para la mesa y el orden de todos los días." },
  { slug: "individuales", name: "Individuales", parent: "cesteria-nordica" },
  { slug: "posavasos", name: "Posavasos", parent: "cesteria-nordica" },
  { slug: "minibandejas", name: "Minibandejas", parent: "cesteria-nordica" },
  { slug: "bandejas-y-canastos", name: "Bandejas y canastos", parent: "cesteria-nordica" },
  { slug: "bases-decorativas", name: "Bases decorativas", parent: "cesteria-nordica" },
  { slug: "living", name: "Living", parent: "por-ambiente" },
  { slug: "comedor", name: "Comedor", parent: "por-ambiente" },
  { slug: "dormitorio", name: "Dormitorio", parent: "por-ambiente" },
  { slug: "por-ambiente", name: "Por ambiente", parent: "tienda" },
  { slug: "navidad", name: "Navidad", blurb: "Edición limitada Navidad 2026." },
  { slug: "los-mas-elegidos", name: "Los más elegidos" },
  { slug: "regalos-corporativos", name: "Regalos corporativos", parent: "pedidos-mayoristas", blurb: "Regalos para equipos, clientes y eventos, con tu logo." },
  { slug: "pedidos-mayoristas", name: "Pedidos mayoristas", blurb: "Descuentos por cantidad desde 10 unidades." },
  // Por aroma
  { slug: "verbena", name: "Verbena", parent: "aromas" },
  { slug: "flores-blancas", name: "Flores Blancas", parent: "aromas" },
  { slug: "gardenia", name: "Gardenia", parent: "aromas" },
  { slug: "vainilla-coco", name: "Vainilla & Coco", parent: "aromas" },
  { slug: "wanama", name: "Wanama", parent: "aromas" },
  { slug: "bouquet-cher", name: "Bouquet Cher", parent: "aromas" },
];

export const AROMA_LIBRARY = [
  { slug: "verbena", name: "Verbena", family: "Fresca · cítrica", mood: "La casa recién limpia.", candle: "Armonía" },
  { slug: "flores-blancas", name: "Flores Blancas", family: "Floral · limpia · luminosa", mood: "La luz entrando por la ventana.", candle: "Claridad" },
  { slug: "gardenia", name: "Gardenia", family: "Floral · fresca", mood: "Después de la lluvia.", candle: "Calma" },
  { slug: "vainilla-coco", name: "Vainilla & Coco", family: "Dulce · cremosa · cálida", mood: "La casa baja el ritmo.", candle: "Atardecer" },
  { slug: "wanama", name: "Wanama", family: "A completar", mood: "", candle: "" },
  { slug: "bouquet-cher", name: "Bouquet Cher", family: "A completar", mood: "", candle: "" },
];

const FRAGANCIAS = ["Bouquet Cher", "Flores Blancas", "Wanama", "Vainilla & Coco"];
const VELAS = ["Armonía | Verbena", "Atardecer | Vainilla & Coco", "Calma | Gardenia", "Claridad | Flores Blancas"];
const CESTA_CARE = "Limpiar suavemente con un paño apenas húmedo y dejar secar al aire. Evitar la inmersión en agua, los productos abrasivos, la humedad prolongada y el contacto directo con fuentes de calor.";
const MANTA_CARE = "Lavar con agua fría, sin lavandina, centrifugado suave, secar a la sombra, no retorcer y planchar suave si hace falta.";
const VELA_DETAILS = ["Vela de cera de soja aromática, 210 g", "Envase: vidrio Tennessee ámbar, con tapa nogal toscano", "Packaging de Lino Jaz, con una presentación cuidada en cada detalle"];
const AROMA_CATS = ["tienda", "aromas", "velas-aromaticas", "por-ambiente", "living", "comedor", "pedidos-mayoristas", "regalos-corporativos"];

export const PRODUCTS: StoreProduct[] = [
  {
    id: "367366851", slug: "claridad-vela-flores-blancas", name: "Claridad | Flores Blancas", price: 45000, kind: "vela", aroma: "flores-blancas", wholesale: true, tone: "#e9e2d3",
    cats: [...AROMA_CATS, "flores-blancas", "los-mas-elegidos"], options: [],
    tagline: "La luz entrando por la ventana.",
    desc: ["Flores blancas · floral, limpia, luminosa.", "Un aroma suave que recuerda a una casa recién abierta: aire fresco, luz natural y flores blancas. Delicado y presente en la medida justa."],
    details: [...VELA_DETAILS, "Familia olfativa: floral"],
  },
  {
    id: "367367968", slug: "armonia-vela-verbena", name: "Armonía | Verbena", price: 45000, kind: "vela", aroma: "verbena", wholesale: true, tone: "#dfe0cf",
    cats: [...AROMA_CATS, "verbena", "los-mas-elegidos"], options: [],
    tagline: "La casa recién limpia.",
    desc: ["Verbena · fresca, verde, luminosa.", "Una fragancia limpia y liviana, con la frescura de la verbena y esa sensación tan reconocible de una casa recién ordenada: ventanas abiertas, aire nuevo y todo en su lugar.", "Fresca sin ser invasiva, pensada para acompañar lo cotidiano."],
    details: [...VELA_DETAILS, "Familia olfativa: fresca · cítrica"],
  },
  {
    id: "367368524", slug: "atardecer-vela-vainilla-coco", name: "Atardecer | Vainilla & Coco", price: 45000, kind: "vela", aroma: "vainilla-coco", wholesale: true, tone: "#ecd9c3",
    cats: [...AROMA_CATS, "vainilla-coco"], options: [],
    tagline: "La casa baja el ritmo.",
    desc: ["Vainilla & coco · suave, cremosa, envolvente.", "Una fragancia cálida que acompaña ese momento en que entra la última luz, el día empieza a aflojar y la casa invita a quedarse.", "La vainilla aporta calidez y el coco una suavidad cremosa: dulce en la medida justa, sin resultar pesado."],
    details: [...VELA_DETAILS, "Familia olfativa: dulce · cremosa · cálida"],
  },
  {
    id: "367370305", slug: "calma-vela-gardenia", name: "Calma | Gardenia", price: 45000, kind: "vela", aroma: "gardenia", wholesale: true, tone: "#e4e1d8",
    cats: [...AROMA_CATS, "gardenia"], options: [],
    tagline: "Después de la lluvia.",
    desc: ["Gardenia · floral, fresca, serena.", "Una fragancia que recuerda al aire cuando la lluvia termina y todo queda más quieto. La gardenia aporta una presencia floral suave, húmeda y luminosa.", "Delicada y envolvente, pensada para acompañar momentos de calma sin invadir el ambiente."],
    details: [...VELA_DETAILS, "Familia olfativa: floral · fresca"],
  },
  {
    id: "375408455", slug: "respiro-vela-aromatica-210-g", name: "Respiro | Vela aromática 210 g", price: 48000, kind: "vela", wholesale: true, tone: "#d9d6d0",
    cats: [...AROMA_CATS, "verbena", "gardenia", "flores-blancas", "vainilla-coco"],
    options: [{ name: "Textil de la funda", values: ["Tusor Gris"] }, { name: "Vela", values: VELAS }],
    tagline: "Una nueva forma de encender tus momentos.",
    desc: ["Nuestra vela de cera de soja se presenta en un envase de vidrio Tennessee transparente, acompañado de una funda que aporta textura, calidez y carácter.", "Una pieza que invita a disfrutar del aroma, la luz y los pequeños rituales cotidianos."],
    details: ["Vela aromática de cera de soja · 210 g", "Envase Tennessee de vidrio transparente", "Funda de tusor color gris", "Fragancia a elección"],
  },
  {
    id: "386831266", slug: "vela-0000-un-deseo-a-medianoche", name: "Vela 00:00 | Un deseo a medianoche · Verbena", price: 35000, kind: "vela", aroma: "verbena", wholesale: true, tone: "#d7d3c4",
    cats: [...AROMA_CATS, "verbena", "navidad", "gift-sets", "los-mas-elegidos"], options: [{ name: "Vela", values: ["Armonía | Verbena"] }],
    tagline: "Encendé. Deseá. Soplá.",
    desc: ["¿Quién dijo que los deseos solo se piden en los cumpleaños? Esta Navidad queremos invitarte a crear una nueva tradición.", "Encendé tu vela durante la cena de Nochebuena, en un lugar seguro. Cuando el reloj marque las doce, cerrá los ojos y pedí un deseo. Soplá suavemente y guardá ese deseo para vos.", "Edición limitada · Navidad 2026. Con amor, Lino Jaz."],
  },
  {
    id: "367373009", slug: "respiro-difusor-125ml", name: "Respiro | Difusor de ambiente 125 ml", price: 22000, kind: "difusor", wholesale: true, tone: "#d5d0c6",
    cats: ["tienda", "aromas", "difusores", "home", "dormitorio", "por-ambiente", "living", "wanama", "bouquet-cher", "flores-blancas", "vainilla-coco", "pedidos-mayoristas", "regalos-corporativos"],
    options: [{ name: "Fragancia", values: FRAGANCIAS }],
    tagline: "Cambiar el aire también cambia el momento.",
    desc: ["Difusor de ambiente en envase plástico fumé · 125 ml.", "Una forma simple de mantener la casa perfumada durante el día. Respiro acompaña el ambiente de manera suave y constante, sin necesidad de encender nada.", "Elegí la fragancia según la sensación que quieras llevar a tu espacio."],
    details: ["Presentación: 125 ml", "Envase plástico fumé con varillas negras de ratán", "Packaging de Lino Jaz"],
  },
  {
    id: "367376357", slug: "respiro-difusor-tennessee-210ml", name: "Respiro | Difusor Tennessee 210 ml", price: 48000, kind: "difusor", wholesale: true, tone: "#e3d2c2",
    cats: ["tienda", "aromas", "difusores", "dormitorio", "por-ambiente", "living", "wanama", "bouquet-cher", "flores-blancas", "vainilla-coco", "los-mas-elegidos", "pedidos-mayoristas", "regalos-corporativos"],
    options: [{ name: "Fragancia", values: FRAGANCIAS }, { name: "Textil de la funda", values: ["Pana arcilla", "Pana gris"] }],
    tagline: "El aroma también forma parte de la casa.",
    desc: ["Una versión más presente de Respiro, pensada para perfumar y quedarse a la vista.", "El vidrio Tennessee ámbar, la tapa negra, las varillas de ratán negras y su funda de pana lo convierten en un objeto simple y cálido, mientras el aroma se expande suavemente por el ambiente."],
    details: ["Presentación: 210 ml", "Envase: vidrio Tennessee ámbar", "Incluye tapa difusora negra, varillas de ratán negras y funda de pana con bies de ecocuero", "Packaging de Lino Jaz"],
  },
  {
    id: "367379075", slug: "pausa-spray-textil-250ml", name: "Pausa | Home Spray 250 ml", price: 25000, kind: "spray", wholesale: true, tone: "#dcd6cc",
    cats: ["tienda", "aromas", "home-sprays", "home", "dormitorio", "por-ambiente", "living", "wanama", "bouquet-cher", "flores-blancas", "vainilla-coco", "los-mas-elegidos", "pedidos-mayoristas", "regalos-corporativos"],
    options: [{ name: "Fragancia", values: FRAGANCIAS }],
    tagline: "Un gesto pequeño que cambia el ambiente.",
    desc: ["Para las sábanas, las cortinas, los almohadones y esos textiles que hacen casa.", "Pausa deja una estela suave de aroma sobre los tejidos y convierte un gesto cotidiano en un pequeño ritual. Rociá a distancia sobre el textil y dejá que el aroma se asiente."],
    details: ["Presentación: 250 ml", "Envase fumé con gatillo negro", "Packaging de Lino Jaz"],
  },
  {
    id: "373072404", slug: "set-respiro-difusor-125-ml-vela", name: "Set Respiro | Difusor + Vela", price: 59900, kind: "set", wholesale: true, tone: "#e6dccd",
    cats: ["tienda", "gift-sets", "pedidos-mayoristas", "regalos-corporativos"],
    options: [{ name: "Vela", values: VELAS }, { name: "Fragancia difusor", values: FRAGANCIAS }],
    tagline: "Un momento para desconectar.",
    desc: ["Hay momentos en los que todo lo que necesitamos es un respiro. Set Respiro reúne dos esenciales de Lino Jaz, pensados para crear espacios de calma.", "Un regalo para alguien especial. O una invitación a bajar el ritmo y disfrutar de estar en casa."],
    details: ["Vela aromática de soja · 210 g, en vidrio Tennessee ámbar con tapa nogal toscano", "Difusor de ambiente · 125 ml, envase fumé con varillas negras de ratán (23 cm)", "Packaging de regalo Lino Jaz"],
  },
  {
    id: "373072424", slug: "set-pausa-vela-home-spray", name: "Set Pausa | Vela + Home Spray", price: 63000, kind: "set", wholesale: true, tone: "#e2d7c8",
    cats: ["tienda", "aromas", "gift-sets", "los-mas-elegidos", "pedidos-mayoristas", "regalos-corporativos"],
    options: [{ name: "Vela", values: VELAS }, { name: "Fragancia spray", values: FRAGANCIAS }],
    tagline: "Un ritual para regalar, o regalar(te).",
    desc: ["Hay momentos que merecen una pausa. Set Pausa reúne dos esenciales de Lino Jaz, pensados para crear momentos de calma y bienestar en casa.", "Porque lo cotidiano también merece sentirse especial."],
    details: ["Vela aromática de soja · 210 g, en vidrio Tennessee ámbar con tapa nogal toscano", "Spray textil Pausa · 250 ml, envase fumé", "Packaging de regalo Lino Jaz"],
  },
  {
    id: "373072653", slug: "set-ritual-vela-home-spray-manta", name: "Set Ritual | Vela + Home Spray + Manta", price: 89900, kind: "set", wholesale: true, tone: "#d8cbbb",
    cats: ["tienda", "gift-sets", "los-mas-elegidos", "pedidos-mayoristas", "regalos-corporativos"],
    options: [{ name: "Vela", values: ["Claridad", "Armonía", "Atardecer", "Calma"] }, { name: "Fragancia spray", values: FRAGANCIAS }, { name: "Color manta", values: ["Negro", "Visón", "Gris", "Chocolate"] }],
    stockBy: { option: "Color manta", values: { Negro: 2, "Visón": 2, Gris: 0, Chocolate: 2 } },
    tagline: "Un domingo lento en una caja.",
    desc: ["Una vela encendida, el aroma suave sobre los textiles y una manta de algodón para quedarse. Elegí la vela, la fragancia del spray y el color de la manta. Llega listo para regalar."],
    details: ["Vela aromática de cera de soja · 210 g, en vidrio Tennessee ámbar con tapa nogal toscano", "Home spray Pausa · 250 ml, envase fumé con gatillo negro", "Manta Piano Piano, 100% algodón, 1,80 m de ancho", "Packaging de regalo Lino Jaz"],
    care: MANTA_CARE,
  },
  {
    id: "375341727", slug: "a-tu-manera-gift-set-personalizado", name: "A tu manera | Gift Set Personalizado", price: 74900, kind: "set", wholesale: true, tone: "#e9dfd1",
    cats: ["tienda", "aromas", "gift-sets", "pedidos-mayoristas", "regalos-corporativos"],
    options: [{ name: "Gift Set", values: ["Respiro | Difusor & Vela aromática", "Pausa | Spray Textil & Vela aromática"] }],
    tagline: "Hay regalos que se eligen pensando en alguien especial.",
    desc: ["Elegí tu set favorito de Lino Jaz y personalizalo con frases, fotografías o una dedicatoria que lo haga único. Para cumpleaños, recibidas, casamientos, aniversarios o tu momento especial.", "Una vez realizada tu compra, escribinos por WhatsApp con tu número de orden para elegir las fragancias y personalizar las etiquetas y la tarjeta de dedicatoria."],
    details: ["Set Respiro: difusor 125 ml + vela aromática 210 g", "Set Pausa: spray textil 250 ml + vela aromática 210 g"],
  },
  {
    id: "367437785", slug: "manta-piano-piano-01", name: "Manta Piano Piano 01", price: 40000, kind: "manta", tone: "#cfc6b8",
    cats: ["tienda", "home", "textiles", "gift-sets", "dormitorio", "por-ambiente", "living"],
    options: [{ name: "Color", values: ["Negro", "Visón"] }],
    stockBy: { option: "Color", values: { Negro: 1, "Visón": 3 } },
    tagline: "Piano piano: despacio, de a poco.",
    desc: ["Una manta para cuando la casa baja el ritmo. Piano Piano 01 es una manta editorial seleccionada por Lino Jaz por su trama, su textura y la forma en que suma calidez a un espacio sin recargarlo.", "Para dejar sobre la cama, el sillón o una poltrona, y que caiga de manera relajada."],
    details: ["Manta editorial importada", "100% algodón", "1,80 m de ancho", "Terminación: flecos", "Packaging de Lino Jaz"],
    care: MANTA_CARE,
  },
  {
    id: "367439939", slug: "manta-piano-piano-03", name: "Manta Piano Piano 03", price: 40000, kind: "manta", tone: "#b9a593",
    cats: ["tienda", "home", "textiles", "dormitorio", "por-ambiente", "living"],
    options: [{ name: "Color", values: ["Chocolate"] }], stock: 3,
    tagline: "Piano piano: despacio, de a poco.",
    desc: ["Piano Piano 03 es una manta editorial seleccionada por Lino Jaz por su trama, su textura y la forma en que suma calidez a un espacio sin recargarlo.", "Para dejar sobre la cama, el sillón o una butaca, y que caiga de manera relajada."],
    details: ["Manta editorial importada", "100% algodón", "1,80 m de ancho", "Terminación: flecos", "Color chocolate"],
    care: MANTA_CARE,
  },
  {
    id: "367446688", slug: "compas-cuadro-texturado", name: "Compás | Cuadro texturado", price: 130000, kind: "cuadro", tone: "#ece8e0",
    cats: ["tienda", "home", "por-ambiente", "living"], options: [], stock: 99,
    madeToOrder: "Lo elaboramos para vos en 5 a 20 días hábiles, más el tiempo de envío.",
    tagline: "Una composición donde la materia encuentra su propio ritmo.",
    desc: ["Compás nace del encuentro entre líneas, curvas y repeticiones. Una composición en relieve que cambia con la luz y suma textura al espacio sin sobrecargarlo.", "Cada pieza se realiza de manera artesanal, por lo que puede presentar pequeñas variaciones en el trazo, la textura y el relieve."],
    details: ["Medidas: 80 × 100 cm", "Material: MDF y masilla", "Terminación: acrílico blanco + barniz protector brillante", "Uso: interior", "Elaboración artesanal, hecho en Córdoba"],
    care: "Retirar el polvo suavemente con un paño seco o plumero. Evitar agua, productos de limpieza y ambientes con humedad excesiva.",
  },
  {
    id: "373079073", slug: "posavaso-cuadrado-liso-de-yeso-10-10-cm", name: "Posavaso cuadrado liso de yeso | 10 × 10 cm", price: 8000, kind: "yeso", tone: "#efece6",
    cats: ["tienda", "home", "comedor", "por-ambiente", "pedidos-mayoristas", "regalos-corporativos"], options: [],
    madeToOrder: "Lo elaboramos para vos en 3 a 10 días hábiles, más el tiempo de envío.",
    desc: ["Un detalle simple para acompañar tus espacios. Posavaso cuadrado liso de yeso, de 10 × 10 cm."],
    details: ["Material: yeso", "Incluye: 1 posavaso", "Packaging de Lino Jaz"],
  },
  {
    id: "373079961", slug: "bandeja-rectangular-grande-de-yeso-265-20-cm", name: "Bandeja rectangular grande de yeso | 26,5 × 20 cm", price: 22000, kind: "yeso", tone: "#e8e4dc",
    cats: ["tienda", "home", "comedor", "por-ambiente"], options: [], stock: 99,
    madeToOrder: "La elaboramos para vos en 3 a 10 días hábiles, más el tiempo de envío.",
    desc: ["Una bandeja rectangular para reunir tus objetos favoritos y darles un lugar propio en la casa."],
    details: ["Material: yeso", "Medidas: 26,5 × 20 cm", "Incluye: 1 bandeja"],
  },
  {
    id: "383363677", slug: "individual-redondo-35-cm", name: "Individual redondo | Ø 35 cm", price: 16000, kind: "cesta", tone: "#d8cdbd",
    cats: ["tienda", "cesteria-nordica", "individuales", "comedor", "por-ambiente"],
    options: [{ name: "Color", values: ["Chocolate", "Gris", "Zig Zag Beige y Blanco"] }],
    stockBy: { option: "Color", values: { Chocolate: 2, Gris: 4, "Zig Zag Beige y Blanco": 4 } },
    desc: ["Una pieza que transforma la mesa de todos los días. Su textura y forma redonda aportan calidez a cada encuentro, desde un desayuno tranquilo hasta una cena compartida.", "Ideal para combinar con vajilla, textiles y posavasos de nuestra colección."],
    details: ["Material: cordón de cestería nórdica", "Medidas: 35 cm de diámetro", "Incluye: 1 individual"], care: CESTA_CARE,
  },
  {
    id: "383364880", slug: "posavaso-redondo-12-cm", name: "Posavaso redondo | Ø 12 cm", price: 4800, kind: "cesta", tone: "#ddd3c4",
    cats: ["tienda", "cesteria-nordica", "posavasos", "comedor", "por-ambiente"],
    options: [{ name: "Color", values: ["Chocolate", "Zig zag beige y blanco", "Gris"] }],
    stockBy: { option: "Color", values: { Chocolate: 2, "Zig zag beige y blanco": 4, Gris: 4 } },
    desc: ["Un pequeño detalle para acompañar los rituales de todos los días. El primer café de la mañana, una merienda sin apuro o una copa al terminar el día.", "Su trama aporta textura a la mesa y permite crear composiciones con nuestros individuales."],
    details: ["Material: cordón de cestería nórdica", "Medidas: 12 cm de diámetro", "Incluye: 1 posavaso"], care: CESTA_CARE,
  },
  {
    id: "383365387", slug: "minibandeja-redonda-12-4-cm", name: "Minibandeja redonda | Ø 12 × 4 cm", price: 14800, kind: "bandeja", tone: "#cdbba7",
    cats: ["tienda", "cesteria-nordica", "minibandejas", "dormitorio", "por-ambiente"], options: [], stock: 2,
    desc: ["Un lugar para esos pequeños objetos que forman parte de nuestra rutina. Aporta textura y calidez a la mesa de luz, el escritorio o un rincón del baño."],
    details: ["Material: cordón de cestería nórdica", "Medidas: 12 cm de diámetro × 4 cm de alto", "Color: chocolate", "Incluye: 1 minibandeja"], care: CESTA_CARE,
  },
  {
    id: "383365608", slug: "minicanasto-redondo-11-7-cm", name: "Minicanasto redondo | Ø 11 × 7 cm", price: 11400, kind: "cesta", tone: "#cbb9a4",
    cats: ["tienda", "cesteria-nordica", "bandejas-y-canastos", "dormitorio", "por-ambiente"], options: [], stock: 2,
    desc: ["Los pequeños detalles también merecen su lugar. Una pieza compacta para organizar aquellos objetos que queremos tener siempre a mano."],
    details: ["Material: cordón de cestería nórdica", "Medidas: 11 cm de diámetro × 7 cm de alto", "Color: chocolate", "Incluye: 1 minicanasto"], care: CESTA_CARE,
  },
  {
    id: "383365799", slug: "minibandeja-redonda-12-5-cm", name: "Minibandeja redonda | Ø 12 × 5 cm", price: 11400, kind: "bandeja", tone: "#c9cfd6",
    cats: ["tienda", "cesteria-nordica", "bandejas-y-canastos", "dormitorio", "por-ambiente"], options: [], stock: 2,
    desc: ["Una pequeña pausa de color entre las texturas del hogar. Su tonalidad azul aporta personalidad a los espacios sin perder armonía."],
    details: ["Material: cordón de cestería nórdica", "Medidas: 12 cm de diámetro × 5 cm de alto", "Color: azul", "Incluye: 1 minibandeja"], care: CESTA_CARE,
  },
  {
    id: "383366933", slug: "bandeja-de-cesteria-nordica-23-6-cm", name: "Bandeja | 23 × 6 cm", price: 14200, kind: "bandeja", tone: "#c8b49f",
    cats: ["tienda", "cesteria-nordica", "bandejas-y-canastos", "comedor", "living", "por-ambiente"], options: [], stock: 2,
    desc: ["Una forma sencilla de reunir lo cotidiano. Sus bordes elevados permiten organizar distintos objetos en un mismo lugar.", "Ideal para la mesa ratona, la entrada de casa o para acompañar tus aromas favoritos de Lino Jaz."],
    details: ["Material: cordón de cestería nórdica", "Medidas: 23 cm de ancho × 6 cm de alto", "Color: chocolate", "Incluye: 1 bandeja"], care: CESTA_CARE,
  },
  {
    id: "383367325", slug: "canasto-alto-25-11-cm", name: "Canasto alto | Ø 25 × 10 cm", price: 22700, kind: "cesta", tone: "#ece7de",
    cats: ["tienda", "cesteria-nordica", "bandejas-y-canastos", "dormitorio", "living", "por-ambiente"], options: [], stock: 1,
    desc: ["Ordenar también es una manera de cuidar nuestros espacios. Una pieza de textura envolvente y tonalidad blanca que aporta luminosidad y equilibrio."],
    details: ["Material: cordón de cestería nórdica", "Medidas: 25 cm de ancho × 10 cm de alto", "Color: blanco", "Incluye: 1 canasto"], care: CESTA_CARE,
  },
  {
    id: "383367830", slug: "bandeja-baja-25-3-cm", name: "Bandeja baja | 25 × 3 cm", price: 15700, kind: "bandeja", tone: "#e1d6c6",
    cats: ["tienda", "cesteria-nordica", "bandejas-y-canastos", "comedor", "por-ambiente"],
    options: [{ name: "Color", values: ["Chocolate", "Blanco"] }], stock: 2,
    desc: ["Una base para crear pequeñas escenas dentro del hogar. Su perfil bajo permite reunir objetos, combinar texturas y dar protagonismo a los detalles.", "Ideal como centro de mesa, sobre una consola o para acompañar velas y difusores."],
    details: ["Material: cordón de cestería nórdica", "Medidas: 25 cm de ancho × 3 cm de alto", "Incluye: 1 bandeja"], care: CESTA_CARE,
  },
  {
    id: "383368024", slug: "canasto-mediano-25-9-cm", name: "Canasto mediano | 25 × 6 cm", price: 18600, kind: "cesta", tone: "#e6ddd0",
    cats: ["tienda", "cesteria-nordica", "bandejas-y-canastos"], options: [{ name: "Color", values: ["Chocolate", "Blanco"] }],
    desc: ["Una pieza que invita a disfrutar del orden sin renunciar a la estética. Su trama se integra naturalmente a distintos ambientes, aportando textura y serenidad."],
    details: ["Material: cordón de cestería nórdica", "Medidas: 25 cm de ancho × 6 cm de alto", "Incluye: 1 canasto"], care: CESTA_CARE,
  },
  {
    id: "383368269", slug: "canasto-xxl-con-manijas-40-30-cm", name: "Canasto XXL con manijas | Ø 40 × 30 cm", price: 50600, kind: "cesta", tone: "#c3c9cf",
    cats: ["tienda", "cesteria-nordica", "bandejas-y-canastos", "dormitorio", "living", "por-ambiente"], options: [], stock: 1,
    desc: ["Hay objetos que, además de cumplir una función, le dan carácter a un espacio. Trama intercalada en gris y azul, formato amplio y manijas para trasladarlo.", "Ideal para guardar mantas, almohadones, revistas o textiles junto al sillón o al pie de la cama."],
    details: ["Material: cordón de cestería nórdica", "Medidas: 40 cm de diámetro × 30 cm de alto", "Color: gris & azul intercalado", "2 manijas incorporadas"], care: CESTA_CARE,
  },
  {
    id: "383368546", slug: "base-redonda-24-2-cm", name: "Base redonda | Ø 24 × 2 cm", price: 9800, kind: "bandeja", tone: "#dedad3",
    cats: ["tienda", "cesteria-nordica", "bases-decorativas", "comedor", "living", "por-ambiente"],
    options: [{ name: "Color", values: ["Gris", "Zig zag beige y blanco"] }], stock: 1,
    desc: ["Una textura que reúne y enmarca nuestros objetos favoritos. Ideal para acompañar difusores, floreros y pequeños objetos decorativos."],
    details: ["Material: cordón de cestería nórdica", "Medidas: 24 cm de diámetro × 2 cm de alto", "Incluye: 1 base"], care: CESTA_CARE,
  },
  {
    id: "383368879", slug: "base-redonda-21-3-cm", name: "Base redonda | Ø 21 × 3 cm", price: 10600, kind: "bandeja", tone: "#e4dacb",
    cats: ["tienda", "cesteria-nordica", "bases-decorativas", "comedor", "living", "por-ambiente"],
    options: [{ name: "Color", values: ["Blanco", "Chocolate"] }],
    stockBy: { option: "Color", values: { Blanco: 1, Chocolate: 2 } },
    desc: ["Un detalle sencillo que transforma la manera de presentar los objetos cotidianos. Ideal para acompañar un difusor o crear una composición sobre la mesa de luz."],
    details: ["Material: cordón de cestería nórdica", "Medidas: 21 cm de diámetro × 3 cm de alto", "Incluye: 1 base"], care: CESTA_CARE,
  },
  {
    id: "380717009", slug: "personalizacion-corporativa-por-unidad", name: "Personalización corporativa | Por unidad", price: 3500, kind: "servicio", tone: "#e7e2d8",
    cats: ["pedidos-mayoristas"],
    options: [{ name: "Nivel", values: ["Esencial: tag con logo + cinta", "Completa: tag + cinta + tarjeta", "Premium: packaging especial completo"] }],
    desc: ["Sumá la identidad de tu empresa a cada regalo. Agregá este producto al carrito junto con los regalos, en la misma cantidad que vas a regalar (por ejemplo: 15 sets + 15 personalizaciones).", "Nos pondremos en contacto con vos para pedirte el logo, aprobar el diseño y coordinar el plazo de entrega. Mínimo 10 unidades. Una vez aprobado el diseño no admite cambios ni devoluciones."],
  },
  {
    id: "380690143", slug: "compras-mayoristas-y-regalos-corporativos", name: "Compras mayoristas y regalos corporativos | A consultar", price: 0, kind: "servicio", tone: "#e7e2d8",
    cats: ["pedidos-mayoristas", "regalos-corporativos"], options: [],
    desc: ["¿Querés hacer una compra mayorista o armar un regalo personalizado para tu empresa? Armamos regalos para equipos, clientes, eventos y fechas especiales con nuestros gift sets, velas, difusores y home sprays.", "Contanos qué necesitás: cantidad, productos, fecha de entrega y presupuesto, y te enviamos una propuesta con la cotización."],
  },
];

// Precio por variante: el Gift Set Personalizado y la Personalización tienen precios distintos según la opción.
const VARIANT_PRICES: Record<string, Record<string, number>> = {
  "375341727": { "Respiro | Difusor & Vela aromática": 74900, "Pausa | Spray Textil & Vela aromática": 79900 },
  "380717009": { "Esencial: tag con logo + cinta": 3500, "Completa: tag + cinta + tarjeta": 4500, "Premium: packaging especial completo": 7500 },
};

export const PROMOS = {
  transferOff: 0.1, // 10% pagando con transferencia
  installments: 3, // 3 cuotas sin interés
  freeShippingFrom: 100000,
  wholesale: [
    { from: 50, off: 0.2 },
    { from: 30, off: 0.15 },
    { from: 20, off: 0.1 },
    { from: 10, off: 0.05 },
  ],
  // "Completá el ritual" (SUPUESTO a confirmar por Carolina): aroma (vela o difusor) + home spray + bandeja o base = 10% OFF en esas 3 piezas.
  ritualOff: 0.1,
};

export const RITUAL_GROUPS = {
  aroma: ["vela", "difusor"],
  spray: ["spray"],
  base: ["bandeja", "yeso"],
} as const;

// Cupones: se cargan desde el panel (pendiente). Vacío = ningún código es válido todavía.
export const COUPONS: Record<string, { off: number; label: string }> = {};

export const SHIPPING_METHODS = [
  { id: "correo-domicilio", group: "Correo Argentino", label: "Clásico a domicilio", eta: "3 a 6 días hábiles" },
  { id: "correo-expreso", group: "Correo Argentino", label: "Expreso a domicilio", eta: "2 a 4 días hábiles" },
  { id: "correo-sucursal", group: "Correo Argentino", label: "Expreso a sucursal", eta: "2 a 4 días hábiles" },
  { id: "andreani-domicilio", group: "Andreani", label: "A domicilio", eta: "2 a 5 días hábiles" },
  { id: "andreani-sucursal", group: "Andreani", label: "A sucursal", eta: "2 a 5 días hábiles" },
  { id: "cordoba", group: "Córdoba Capital", label: "Envío a coordinar (dentro de Circunvalación)", eta: "1 a 3 días" },
] as const;
export type ShippingId = (typeof SHIPPING_METHODS)[number]["id"];

export function getStoreProduct(idOrSlug: string) {
  return PRODUCTS.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
}

export function getCategory(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function inCategory(slug: string) {
  return PRODUCTS.filter((p) => p.cats.includes(slug));
}

export function variantPrice(p: StoreProduct, sel: Record<string, string>) {
  const table = VARIANT_PRICES[p.id];
  if (table) for (const v of Object.values(sel)) if (table[v]) return table[v];
  return p.price;
}

export function minPrice(p: StoreProduct) {
  const table = VARIANT_PRICES[p.id];
  return table ? Math.min(...Object.values(table)) : p.price;
}

/** Stock de una variante: null = sin límite. */
export function variantStock(p: StoreProduct, sel: Record<string, string>): number | null {
  if (p.stockBy) {
    const v = sel[p.stockBy.option];
    if (v !== undefined && p.stockBy.values[v] !== undefined) return p.stockBy.values[v];
  }
  return p.stock ?? null;
}

export function isValidSelection(p: StoreProduct, sel: Record<string, string>) {
  return p.options.every((o) => o.values.includes(sel[o.name]));
}

export function hasStock(p: StoreProduct) {
  if (p.stockBy) return Object.values(p.stockBy.values).some((n) => n > 0) || p.stock === undefined;
  return p.stock === undefined || p.stock > 0;
}

export function wholesaleOff(units: number) {
  return PROMOS.wholesale.find((w) => units >= w.from)?.off ?? 0;
}

export function formatPrice(n: number) {
  return "$" + Math.round(n).toLocaleString("es-AR");
}

export function breadcrumb(slug: string): Category[] {
  const out: Category[] = [];
  let c = getCategory(slug);
  while (c) {
    out.unshift(c);
    c = c.parent ? getCategory(c.parent) : undefined;
  }
  return out;
}

export function searchProducts(q: string) {
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return PRODUCTS.filter((p) => {
    const hay = norm([p.name, p.tagline ?? "", p.desc.join(" "), p.options.flatMap((o) => o.values).join(" "), p.cats.join(" ")].join(" "));
    return words.every((w) => hay.includes(w));
  });
}
