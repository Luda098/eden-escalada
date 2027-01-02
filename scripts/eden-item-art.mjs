import { mkdirSync, writeFileSync } from "node:fs";

const itemDir = "/workspace/public/eden/items";
const moveDir = "/workspace/public/eden/moves";
mkdirSync(itemDir, { recursive: true });
mkdirSync(moveDir, { recursive: true });

const ivory = "#e8e2d6";
const ember = "#d4654a";
const leather = "#8a5a3a";
const mail = "#c8c2b6";
const iron = "#8d8680";
const brass = "#d4a574";
const ward = "#8eae9a";

function svg(body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="28" fill="#1c1916"/>${body}</svg>`;
}

function helm(fill, edge) {
  return svg(`<path d="M32 84V54c0-22 14-36 32-36s32 14 32 36v30H32z" fill="${fill}" stroke="${edge}" stroke-width="3"/><path d="M44 62h40M40 78h48" stroke="${ivory}" stroke-width="3"/>`);
}
function chest(fill, edge) {
  return svg(`<path d="M34 28h60l8 18-10 62H36L26 46z" fill="${fill}" stroke="${edge}" stroke-width="3"/><path d="M64 32v70" stroke="${ivory}" stroke-width="3"/>`);
}
function arms(fill, edge) {
  return svg(`<path d="M28 36h22v56H28zM78 36h22v56H78z" fill="${fill}" stroke="${edge}" stroke-width="3"/><path d="M32 52h14M82 52h14M32 70h14M82 70h14" stroke="${ivory}" stroke-width="3"/>`);
}
function legs(fill, edge) {
  return svg(`<path d="M40 24h48l6 18-8 62H70V42H58v62H42L34 42z" fill="${fill}" stroke="${edge}" stroke-width="3"/>`);
}
function boots(fill, edge) {
  return svg(`<path d="M36 28h18v46l28 10v16H28V74zM74 28h18v40H74z" fill="${fill}" stroke="${edge}" stroke-width="3"/>`);
}
function blade(fill, long) {
  const h = long ? 78 : 58;
  return svg(`<path d="M60 18h8v${h}h-8z" fill="${fill}" stroke="${ivory}" stroke-width="3"/><path d="M46 ${22 + h}h36v8H46z" fill="${ember}"/><rect x="60" y="${34 + h}" width="8" height="16" fill="${brass}"/>`);
}
function mace() {
  return svg(`<rect x="60" y="36" width="8" height="70" fill="${brass}"/><circle cx="64" cy="30" r="16" fill="${iron}" stroke="${ivory}" stroke-width="3"/><circle cx="64" cy="30" r="5" fill="${ember}"/>`);
}
function club() {
  return svg(`<path d="M58 78c-16-4-22-20-14-34 8-16 28-20 36-6 8 14 2 32-10 40l8 28h-16z" fill="${leather}" stroke="${ivory}" stroke-width="3"/>`);
}
function dagger(long) {
  const h = long ? 62 : 44;
  return svg(`<path d="M62 16h4v${h}h-4z" fill="${ivory}"/><path d="M50 ${20 + h}h28v6H50z" fill="${ember}"/><rect x="62" y="${30 + h}" width="4" height="18" fill="${brass}"/>`);
}
function dual() {
  return svg(`<path d="M40 20h4v48h-4zM84 20h4v48h-4z" fill="${ivory}"/><path d="M30 70h24v5H30zM74 70h24v5H74z" fill="${ember}"/><rect x="40" y="78" width="4" height="16" fill="${brass}"/><rect x="84" y="78" width="4" height="16" fill="${brass}"/>`);
}
function bow(fill, thick) {
  const w = thick ? 8 : 4;
  return svg(`<path d="M78 18c-28 10-40 28-40 46s12 36 40 46" fill="none" stroke="${fill}" stroke-width="${w + 2}"/><path d="M78 22v84" stroke="${ivory}" stroke-width="2"/><path d="M78 64h-22" stroke="${ember}" stroke-width="3"/>`);
}
function knife() {
  return svg(`<path d="M28 78 L78 28h12L40 90z" fill="${ivory}"/><rect x="24" y="80" width="22" height="8" rx="2" fill="${leather}"/>`);
}
function axe() {
  return svg(`<rect x="60" y="24" width="8" height="80" fill="${brass}"/><path d="M68 28c22 8 26 28 8 40H68z" fill="${iron}" stroke="${ivory}" stroke-width="3"/>`);
}
function spear() {
  return svg(`<rect x="60" y="28" width="8" height="76" fill="${brass}"/><path d="M64 14l14 22H50z" fill="${ivory}"/>`);
}
function cloth(fill) {
  return svg(`<path d="M40 24h48l10 80H30z" fill="${fill}" stroke="${ivory}" stroke-width="3"/><path d="M52 24c4 16 20 16 24 0" fill="none" stroke="${ember}" stroke-width="3"/>`);
}
function cape() {
  return svg(`<path d="M28 28h72l-10 76H40z" fill="#3d4a44" stroke="${ward}" stroke-width="3"/>`);
}
function ring() {
  return svg(`<circle cx="64" cy="64" r="22" fill="none" stroke="${brass}" stroke-width="8"/><circle cx="64" cy="42" r="6" fill="${ember}"/>`);
}
function charm() {
  return svg(`<circle cx="64" cy="70" r="18" fill="${leather}" stroke="${ivory}" stroke-width="3"/><path d="M64 24v28" stroke="${brass}" stroke-width="3"/>`);
}
function flask() {
  return svg(`<path d="M54 20h20v16l16 48c4 14-6 24-26 24s-30-10-26-24l16-48z" fill="${ember}" stroke="${ivory}" stroke-width="3"/>`);
}
function hide() {
  return svg(`<path d="M30 40c10-16 58-16 68 0 8 28-8 64-34 64S22 68 30 40z" fill="${leather}" stroke="${ivory}" stroke-width="3"/>`);
}
function linen() {
  return svg(`<path d="M36 28h56v72H36z" fill="#d9d0c2" stroke="${ivory}" stroke-width="3"/><path d="M36 48h56M36 68h56" stroke="#1c1916" stroke-width="2"/>`);
}
function resin() {
  return svg(`<circle cx="64" cy="68" r="24" fill="${brass}" stroke="${ivory}" stroke-width="3"/><circle cx="56" cy="60" r="6" fill="${ivory}" opacity="0.7"/>`);
}
function nail() {
  return svg(`<rect x="60" y="24" width="8" height="70" fill="${iron}"/><rect x="48" y="24" width="32" height="8" fill="${ivory}"/>`);
}
function rope() {
  return svg(`<path d="M40 36c20 10 28 10 48 0M36 56c24 12 32 12 56 0M40 76c20 10 28 10 48 0" fill="none" stroke="${brass}" stroke-width="6"/>`);
}

const items = {
  "elmo-couro": helm(leather, ivory),
  "peito-couro": chest(leather, ivory),
  "braco-couro": arms(leather, ivory),
  "calca-couro": legs(leather, ivory),
  "bota-couro": boots(leather, ivory),
  "elmo-malha": helm(mail, ivory),
  "peito-malha": chest(mail, ivory),
  "braco-malha": arms(mail, ivory),
  "calca-malha": legs(mail, ivory),
  "bota-malha": boots(mail, ivory),
  "elmo-ferro": helm(iron, ember),
  "peito-ferro": chest(iron, ember),
  "braco-ferro": arms(iron, ember),
  "calca-ferro": legs(iron, ember),
  "bota-ferro": boots(iron, ember),
  "espada-longa": blade(ivory, true),
  maca: mace(),
  porrete: club(),
  "espada-uma-mao": blade(ivory, false),
  adaga: dagger(false),
  "adagas-duplas": dual(),
  "adaga-longa": dagger(true),
  "arco-leve": bow(ivory, false),
  "arco-medio": bow(brass, false),
  "arco-pesado": bow(iron, true),
  faca: knife(),
  espada: blade(ivory, false),
  machado: axe(),
  lanca: spear(),
  elmo: helm(iron, ivory),
  peito: chest(iron, ivory),
  calca: legs(iron, ivory),
  bota: boots(leather, ivory),
  bracal: arms(leather, ember),
  tunica: cloth("#3a342c"),
  capa: cape(),
  anel: ring(),
  amuleto: charm(),
  cantil: flask(),
  pocao: flask(),
  couro: hide(),
  linho: linen(),
  resina: resin(),
  prego: nail(),
  corda: rope(),
};

const moves = {
  rapido: svg(`<path d="M24 78 L78 28" stroke="${ivory}" stroke-width="6"/><path d="M62 24h28v20" fill="none" stroke="${ember}" stroke-width="6"/>`),
  pesado: svg(`<path d="M30 86 L64 24 L98 86" fill="none" stroke="${ember}" stroke-width="8"/><path d="M48 86h32" stroke="${ivory}" stroke-width="6"/>`),
  acumulo: svg(`<path d="M36 48h56M36 64h56M36 80h56" stroke="${brass}" stroke-width="6"/><circle cx="64" cy="64" r="28" fill="none" stroke="${ivory}" stroke-width="3"/>`),
  reflexo: svg(`<path d="M64 20v36" stroke="${ward}" stroke-width="6"/><path d="M40 44c8 28 40 28 48 0" fill="none" stroke="${ivory}" stroke-width="4"/><circle cx="64" cy="86" r="8" fill="${ward}"/>`),
  continuo: svg(`<path d="M24 64h80" stroke="${ivory}" stroke-width="4" stroke-dasharray="8 8"/><circle cx="64" cy="64" r="6" fill="${ember}"/>`),
  fisico: svg(`<path d="M28 92 L92 28" stroke="${ivory}" stroke-width="8"/><path d="M70 24h26v18" fill="none" stroke="${ember}" stroke-width="6"/>`),
  defesa: svg(`<path d="M64 20l32 14v28c0 24-14 38-32 46-18-8-32-22-32-46V34z" fill="#26221d" stroke="${ivory}" stroke-width="3"/>`),
  magico: svg(`<path d="M64 18l8 28h28l-22 16 8 28-22-16-22 16 8-28-22-16h28z" fill="${ember}"/>`),
  barreira: svg(`<path d="M24 78c12-36 68-36 80 0" fill="none" stroke="${ward}" stroke-width="6"/><path d="M32 78h64v10H32z" fill="${ivory}"/>`),
};

for (const [id, body] of Object.entries(items)) writeFileSync(`${itemDir}/${id}.svg`, body);
for (const [id, body] of Object.entries(moves)) writeFileSync(`${moveDir}/${id}.svg`, body);
console.log(Object.keys(items).length, Object.keys(moves).length);
