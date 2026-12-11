// Desenho (SVG) de cada sinal, a partir de SINAIS[].icone.
// Coordenadas num quadro de 200 x 200, como no ícone do DÁCTILO.

const BASE_X = [70, 91, 112, 133], BASE_X_JUNTOS = [76, 94, 112, 130];
const COMP = [66, 74, 68, 54], BASE_Y = 108, L = 17;

const capsula = (x1, y1, x2, y2, cls = 'dedo', w = L) =>
  `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}"/>`;

function mao(spec) {
  const xs = spec.juntos ? BASE_X_JUNTOS : BASE_X, dedos = spec.dedos || 'bbbb', incl = spec.incl || [0, 0, 0, 0];
  let atras = '', frente = '';
  // dedos esticados, desenhados antes da palma
  const ordem = spec.cruzado ? [1, 0, 2, 3] : [0, 1, 2, 3];
  for (const k of ordem) {
    const x = xs[k], a = incl[k] * Math.PI / 180;
    if (dedos[k] === 'c') atras += capsula(x, BASE_Y + 6, x + COMP[k] * Math.sin(a), BASE_Y - COMP[k] * Math.cos(a));
    if (dedos[k] === 'm') atras += `<path class="dedo" stroke-width="${L}" d="M${x} ${BASE_Y + 6}V${BASE_Y - 22}q0 -12 -10 -8"/>`;
    if (dedos[k] === 'g') atras += `<path class="dedo" stroke-width="${L}" d="M${x} ${BASE_Y + 6}V${BASE_Y - 34}q0 -16 16 -12"/>`;
  }
  // palma
  let svg = `<rect class="pulso" x="72" y="160" width="60" height="44" rx="8"/>` + atras +
    `<rect class="palma" x="56" y="100" width="92" height="72" rx="20"/>`;
  // dedos dobrados (nós dos dedos sobre a palma)
  for (let k = 0; k < 4; k++) if (dedos[k] === 'b') frente += capsula(xs[k], 104, xs[k], 122, 'dobrado', 15);
  // F: indicador em anel com o polegar
  if (dedos[0] === 'a') frente += `<circle class="anel" cx="66" cy="92" r="15"/>`;
  // polegar
  const p = spec.polegar;
  if (p === 'fora') frente += capsula(64, 150, 26, 112);
  if (p === 'cima') frente += capsula(60, 146, 58, 86);
  if (p === 'palma') frente += capsula(62, 152, 104, 136, 'dobrado', 15);
  if (p === 'frente') frente += capsula(62, 146, 124, 120, 'dedo', 15);
  if (p === 'toca_i') frente += capsula(62, 150, 64, 106);
  if (p === 'toca_k') frente += capsula(62, 150, 98, 70) + `<circle class="toque" cx="98" cy="70" r="7"/>`;
  if (p === 'toca_m') frente += capsula(62, 150, 90, 122) + `<circle class="toque" cx="91" cy="120" r="7"/>`;
  return svg + frente;
}

export function svgSinal(sinal, { classe = '' } = {}) {
  const spec = sinal.icone || {};
  let corpo;
  if (spec.extra === 'C')
    corpo = `<rect class="pulso" x="78" y="150" width="52" height="54" rx="8"/>
      <path class="dedo" fill="none" stroke-width="24" d="M140 58 C70 30 40 80 52 120 C62 152 110 160 140 142"/>`;
  else if (spec.extra === 'O')
    corpo = `<rect class="pulso" x="78" y="150" width="52" height="54" rx="8"/>
      <circle class="dedo" fill="none" stroke-width="24" cx="100" cy="95" r="44"/>`;
  else if (spec.deitada)
    corpo = `<g transform="rotate(90 100 120)"><rect class="pulso" x="72" y="160" width="60" height="44" rx="8"/>
      <rect class="palma" x="56" y="100" width="92" height="72" rx="20"/>
      ${[70, 91, 112, 133].map(x => capsula(x, 104, x, 122, 'dobrado', 15)).join('')}</g>${capsula(92, 92, 92, 36)}`;
  else corpo = mao(spec);
  if (spec.girar) corpo = `<g transform="rotate(${spec.girar} 100 110)">${corpo}</g>`;

  let extra = '';
  if (spec.extra === 'coracao') extra = `<path class="enfeite" d="M168 40c-6-12-24-8-20 6 3 9 20 18 20 18s17-9 20-18c4-14-14-18-20-6z"/>`;
  const mov = { // setas de movimento
    j: '<path class="enfeite-l" d="M168 40v50q0 22-20 22" /><path class="enfeite-l" d="M140 104l8 8-8 8"/>',
    z: '<path class="enfeite-l" d="M140 22h44l-44 40h44"/>',
    tremor: '<path class="enfeite-l" d="M18 90l-8 10 8 10-8 10M182 90l8 10-8 10 8 10"/>',
    vertical: '<path class="enfeite-l" d="M176 60v70M168 70l8-10 8 10M168 120l8 10 8-10"/>',
    abrefecha: '<path class="enfeite-l" d="M56 30q-6-8 0-16M100 16q0-10 0-14M144 30q6-8 0-16"/>',
    chamar: '<path class="enfeite-l" d="M150 40q20 20 0 40"/><path class="enfeite-l" d="M140 74l10 6 2-12"/>',
    seta: '<path class="enfeite-l" d="M30 40h60M78 30l12 10-12 10"/>',
    gangorra: '<path class="enfeite-l" d="M30 60q-14 16 0 32M170 60q14 16 0 32M22 64l8-4 2 8M178 88l-8 4-2-8"/>',
    lateral: '<path class="enfeite-l" d="M24 70q-10 20 0 40M14 60q-16 30 0 60M176 70q10 20 0 40M186 60q16 30 0 60"/>',
  }[spec.mov];
  if (mov) extra += mov;
  if (spec.extra === 'aceno') extra = `<path class="enfeite-l" d="M24 70q-10 20 0 40M14 60q-16 30 0 60M176 70q10 20 0 40M186 60q16 30 0 60"/>`;
  return `<svg class="sinal-svg ${classe}" viewBox="0 0 200 210" role="img" aria-label="Desenho do sinal ${sinal.texto}">${corpo}${extra}</svg>`;
}
