// Leitura de Libras a partir dos 21 pontos da mão (MediaPipe Hands).
// Portado do libras.py do DÁCTILO. Funciona no navegador e no Node (testes).
//
// Como funciona:
//  1. Para cada dedo: razão distância(ponta, pulso) / distância(base, pulso).
//     Alta = esticado (E), baixa = dobrado (D), no meio = curvo (C).
//  2. Polegar: distância da ponta até a base do mindinho.
//  3. Toques entre polegar e dedos (D, F, O), abertura e cruzamento entre
//     indicador e médio (U, V, R) e a inclinação da mão (A x JOIA).
//  4. Uma tabela de regras transforma isso em um sinal.
// Todas as distâncias são divididas pelo tamanho da palma, por isso funciona
// perto ou longe da câmera.

const PULSO = 0, PONTAS = [8, 12, 16, 20], BASES = [5, 9, 13, 17];
const POLEGAR_PONTA = 4, BASE_INDICADOR = 5, BASE_MINDINHO = 17;

export const LIMITES = {
  estendido: [1.55, 1.55, 1.55, 1.45],
  dobrado: [1.20, 1.20, 1.20, 1.15],
  polegarAberto: 1.15, polegarLadoMin: 0.80, polegarAlturaMin: 0.15,
  toquePI: 0.38, toquePM: 0.45, toqueOMedio: 0.55, aberturaC: [0.50, 1.25],
  juntosMax: 1.55, unidosUMax: 1.50,
  joiaEixoMax: 0.55,   // também vale para o H (mão deitada)
  baixoMin: 0.5,       // eixo da mão apontando para baixo na imagem (M, N, P, Q)
  toqueK: 0.40,        // polegar encostando no meio do dedo médio (K, P)
  eMin: 0.82,          // punho meio aberto (E) x punho bem fechado (S)
  gAltura: 1.0,        // ponta do polegar bem alta (paralela ao indicador): G em vez de L   // |componente vertical do eixo da mão|: abaixo disso a mão está "deitada"
};

// ---------------------------------------------------------------------------
// Dicionário. icone: desenho do sinal (veja desenho.js)
//   polegar: fora | cima | palma | toca_i | toca_m | lado
//   dedos: indicador..mindinho  c=cima b=baixo a=anel g=gancho
// ---------------------------------------------------------------------------
export const SINAIS = [
  { chave: 'A', texto: 'A', tipo: 'Letra', dica: 'Feche a mão e deixe o polegar esticado para cima, ao lado do indicador.', icone: { polegar: 'cima', dedos: 'bbbb' } },
  { chave: 'B', texto: 'B', tipo: 'Letra', dica: 'Quatro dedos juntos e esticados para cima. O polegar fica dobrado na palma.', icone: { polegar: 'palma', dedos: 'cccc', juntos: true } },
  { chave: 'C', texto: 'C', tipo: 'Letra', dica: 'Curve a mão em forma de C, com um vão entre os dedos e o polegar.', icone: { extra: 'C' } },
  { chave: 'CEDILHA', texto: 'Ç', tipo: 'Letra', dica: 'Faça o C e balance a mão de leve, para os lados.', icone: { extra: 'C', mov: 'tremor' } },
  { chave: 'D', texto: 'D', tipo: 'Letra', dica: 'Indicador para cima. O polegar encosta na ponta do dedo médio.', icone: { polegar: 'toca_m', dedos: 'cbbb', extra: 'D' } },
  { chave: 'E', texto: 'E', tipo: 'Letra', dica: 'Dobre os quatro dedos pela metade, com as pontas perto do polegar, que fica dobrado na palma.', icone: { polegar: 'palma', dedos: 'mmmm', juntos: true } },
  { chave: 'F', texto: 'F', tipo: 'Letra', dica: 'Polegar e indicador fazem um círculo. Os outros três dedos ficam para cima.', icone: { polegar: 'toca_i', dedos: 'accc' } },
  { chave: 'G', texto: 'G', tipo: 'Letra', dica: 'Mão fechada, com o indicador e o polegar esticados para cima, lado a lado.', icone: { polegar: 'cima', dedos: 'cbbb' } },
  { chave: 'H', texto: 'H', tipo: 'Letra', dica: 'Indicador e médio juntos e esticados, com a mão deitada (dedos apontando para o lado).', icone: { polegar: 'palma', dedos: 'ccbb', juntos: true, girar: -90 } },
  { chave: 'I', texto: 'I', tipo: 'Letra', dica: 'Só o mindinho para cima. O polegar fica sobre os outros dedos.', icone: { polegar: 'palma', dedos: 'bbbc' } },
  { chave: 'J', texto: 'J', tipo: 'Letra', dica: 'Faça o I e desenhe um J no ar com o mindinho: para baixo e depois uma curvinha.', icone: { polegar: 'palma', dedos: 'bbbc', mov: 'j' } },
  { chave: 'K', texto: 'K', tipo: 'Letra', dica: 'Indicador e médio para cima. O polegar encosta no meio do dedo médio.', icone: { polegar: 'toca_k', dedos: 'ccbb', incl: [-10, 8, 0, 0] } },
  { chave: 'L', texto: 'L', tipo: 'Letra', dica: 'Polegar e indicador abertos, formando um L.', icone: { polegar: 'fora', dedos: 'cbbb' } },
  { chave: 'M', texto: 'M', tipo: 'Letra', dica: 'Indicador, médio e anelar esticados, com a mão virada para baixo.', icone: { polegar: 'palma', dedos: 'cccb', juntos: true, girar: 180 } },
  { chave: 'N', texto: 'N', tipo: 'Letra', dica: 'Indicador e médio esticados, com a mão virada para baixo.', icone: { polegar: 'palma', dedos: 'ccbb', juntos: true, girar: 180 } },
  { chave: 'O', texto: 'O', tipo: 'Letra', dica: 'Todos os dedos curvados encostando no polegar, formando um O.', icone: { extra: 'O' } },
  { chave: 'P', texto: 'P', tipo: 'Letra', dica: 'Faça o K com a mão virada para baixo.', icone: { polegar: 'toca_k', dedos: 'ccbb', incl: [-10, 8, 0, 0], girar: 180 } },
  { chave: 'Q', texto: 'Q', tipo: 'Letra', dica: 'Faça o G com a mão virada para baixo: indicador e polegar apontando para o chão.', icone: { polegar: 'cima', dedos: 'cbbb', girar: 180 } },
  { chave: 'R', texto: 'R', tipo: 'Letra', dica: 'Indicador e médio para cima, cruzados um sobre o outro.', icone: { polegar: 'palma', dedos: 'ccbb', incl: [14, -14, 0, 0], cruzado: true } },
  { chave: 'S', texto: 'S', tipo: 'Letra', dica: 'Mão fechada, com o polegar passando na frente dos dedos.', icone: { polegar: 'frente', dedos: 'bbbb' } },
  { chave: 'T', texto: 'T', tipo: 'Letra', dica: 'Indicador dobrado encostando na ponta do polegar. Os outros três dedos ficam para cima.', icone: { polegar: 'toca_i', dedos: 'bccc' } },
  { chave: 'U', texto: 'U', tipo: 'Letra', dica: 'Indicador e médio para cima, juntinhos.', icone: { polegar: 'palma', dedos: 'ccbb', juntos: true } },
  { chave: 'V', texto: 'V', tipo: 'Letra', dica: 'Indicador e médio para cima, separados em V.', icone: { polegar: 'palma', dedos: 'ccbb', incl: [-13, 11, 0, 0] } },
  { chave: 'W', texto: 'W', tipo: 'Letra', dica: 'Indicador, médio e anelar para cima, separados.', icone: { polegar: 'palma', dedos: 'cccb', incl: [-16, 0, 16, 0] } },
  { chave: 'X', texto: 'X', tipo: 'Letra', dica: 'Mão fechada com o indicador curvado como um gancho.', icone: { polegar: 'palma', dedos: 'gbbb' } },
  { chave: 'Y', texto: 'Y', tipo: 'Letra', dica: 'Polegar e mindinho abertos. Os outros dedos ficam dobrados.', icone: { polegar: 'fora', dedos: 'bbbc' } },
  { chave: 'Z', texto: 'Z', tipo: 'Letra', dica: 'Com o indicador esticado, desenhe um Z no ar.', icone: { polegar: 'palma', dedos: 'cbbb', mov: 'z' } },
  { chave: 'OI', texto: 'OI', tipo: 'Palavra', dica: 'Mão aberta acenando de um lado para o outro. Também serve para cumprimentar de longe.', icone: { polegar: 'fora', dedos: 'cccc', incl: [-14, -5, 5, 14], mov: 'lateral' } },
  { chave: 'TCHAU', texto: 'TCHAU', tipo: 'Palavra', dica: 'Mão aberta abrindo e fechando várias vezes, dando tchauzinho.', icone: { polegar: 'fora', dedos: 'cccc', incl: [-8, -3, 3, 8], mov: 'abrefecha' } },
  { chave: 'SIM', texto: 'SIM', tipo: 'Palavra', dica: 'Mão fechada em S, balançando para cima e para baixo, como quem concorda com a cabeça.', icone: { polegar: 'frente', dedos: 'bbbb', mov: 'vertical' } },
  { chave: 'NAO', texto: 'NÃO', tipo: 'Palavra', dica: 'Indicador para cima, balançando de um lado para o outro.', icone: { polegar: 'palma', dedos: 'cbbb', mov: 'lateral' } },
  { chave: 'TE_AMO', texto: 'EU TE AMO', tipo: 'Palavra', dica: 'Polegar, indicador e mindinho abertos. Os dedos do meio ficam dobrados.', icone: { polegar: 'fora', dedos: 'cbbc', extra: 'coracao' } },
  { chave: 'VEM', texto: 'VEM', tipo: 'Palavra', dica: 'Indicador para cima dobrando e esticando várias vezes, chamando alguém.', icone: { polegar: 'palma', dedos: 'gbbb', mov: 'chamar' } },
  { chave: 'BRINCAR', texto: 'BRINCAR', tipo: 'Palavra', dica: 'Mão em Y (polegar e mindinho abertos) balançando de um lado para o outro.', icone: { polegar: 'fora', dedos: 'bbbc', mov: 'lateral' } },
  { chave: 'AVIAO', texto: 'AVIÃO', tipo: 'Palavra', dica: 'Polegar, indicador e mindinho abertos, com a mão deitada, voando de um lado para o outro.', icone: { polegar: 'fora', dedos: 'cbbc', girar: -90, mov: 'seta' } },
  { chave: 'MAIS_OU_MENOS', texto: 'MAIS OU MENOS', tipo: 'Palavra', dica: 'Mão aberta deitada, com a palma para baixo, balançando como uma gangorra.', icone: { polegar: 'palma', dedos: 'cccc', juntos: true, girar: -90, mov: 'gangorra' } },
  { chave: 'JOIA', texto: 'JOIA / LEGAL', tipo: 'Palavra', dica: 'Mão fechada deitada, com o polegar apontando para cima (joinha).', icone: { polegar: 'cima', dedos: 'bbbb', deitada: true } },
];
export const SINAL = Object.fromEntries(SINAIS.map(s => [s.chave, s]));

// ---------------------------------------------------------------------------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function extrair(p) {
  if (!p || p.length < 21) return null;
  const palma = dist(p[PULSO], p[9]);
  if (palma < 8) return null;
  const ux = (p[9][0] - p[PULSO][0]) / palma, uy = (p[9][1] - p[PULSO][1]) / palma;
  const altura = i => ((p[i][0] - p[0][0]) * ux + (p[i][1] - p[0][1]) * uy) / palma;
  const lateral = i => (-(p[i][0] - p[0][0]) * uy + (p[i][1] - p[0][1]) * ux) / palma;

  const razoes = PONTAS.map((t, k) => dist(p[t], p[0]) / Math.max(dist(p[BASES[k]], p[0]), 1e-6));
  const estados = razoes.map((r, k) => r >= LIMITES.estendido[k] ? 'E' : r <= LIMITES.dobrado[k] ? 'D' : 'C');

  const polRazao = dist(p[POLEGAR_PONTA], p[BASE_MINDINHO]) / palma;
  const polAltura = altura(POLEGAR_PONTA) - altura(BASE_INDICADOR);
  const polegarAberto = polRazao >= LIMITES.polegarAberto ||
    (polRazao >= LIMITES.polegarLadoMin && polAltura >= LIMITES.polegarAlturaMin);

  const relativo = (i, j) => Math.abs(lateral(PONTAS[i]) - lateral(PONTAS[j])) /
    Math.max(Math.abs(lateral(BASES[i]) - lateral(BASES[j])), 1e-6);
  // cruzado: a ordem lateral das pontas (indicador x médio) é o contrário da ordem das bases
  const cruzado = (lateral(8) - lateral(12)) * Math.sign(lateral(5) - lateral(9)) < -0.05;

  return {
    palma, razoes, estados, polegarAberto, polRazao,
    toquePI: dist(p[4], p[8]) / palma,
    toquePM: dist(p[4], p[12]) / palma,
    aberturaIM: relativo(0, 1),
    juntosMax: Math.max(relativo(0, 1), relativo(1, 2), relativo(2, 3)),
    cruzado,
    eixoVertical: Math.abs(uy),
    angulo: Math.atan2(uy, ux) * 180 / Math.PI,
    apontaBaixo: uy > LIMITES.baixoMin,
    toqueK: dist(p[4], p[10]) / palma,
    polAltura: altura(POLEGAR_PONTA),
    dobraMedia: (razoes[0] + razoes[1] + razoes[2]) / 3,           // 1 = mão em pé, 0 = mão deitada
    polegarSobe: p[4][1] < p[0][1] - 0.5 * palma && p[4][1] < p[9][1] - 0.3 * palma, // y da imagem cresce para baixo
    centro: [0, 5, 9, 13, 17].reduce((s, i) => [s[0] + p[i][0] / 5, s[1] + p[i][1] / 5], [0, 0]),
  };
}

export function classificar(c) {
  if (!c) return null;
  const [i, m, r, p] = c.estados, pol = c.polegarAberto, L = LIMITES;
  const nao = e => e !== 'E';

  // mão virada para baixo: M, N, P, Q
  if (c.apontaBaixo) {
    if (i === 'E' && m === 'E' && r === 'E' && nao(p)) return 'M';
    if (i === 'E' && m === 'E' && nao(r) && nao(p)) return c.toqueK <= L.toqueK ? 'P' : 'N';
    if (i === 'E' && nao(m) && nao(r) && nao(p)) return 'Q';
    return null;
  }
  // mão deitada com dois dedos: H
  if (c.eixoVertical <= L.joiaEixoMax && i === 'E' && m === 'E' && nao(r) && nao(p)) return 'H';

  // polegar encostando em outro dedo
  if (m === 'E' && r === 'E' && p === 'E' && i !== 'E' && c.toquePI <= L.toquePI) return i === 'D' ? 'T' : 'F';
  if (i === 'E' && nao(m) && nao(r) && nao(p) && c.toquePM <= L.toquePM) return 'D';
  if (i === 'E' && m === 'E' && nao(r) && nao(p) && c.toqueK <= L.toqueK) return 'K';

  // mão curvada: O, C e E
  if (i === 'C' && m === 'C' && 'CD'.includes(r) && 'CD'.includes(p)) {
    if (c.toquePI <= L.toquePI && c.toquePM <= L.toqueOMedio) return 'O';
    if (r === 'C' && c.toquePI >= L.aberturaC[0] && c.toquePI <= L.aberturaC[1]) return 'C';
    return pol ? null : 'E';
  }
  if (i === 'C' && m === 'D' && r === 'D' && p === 'D') return pol ? null : 'X';

  // punho
  if (i === 'D' && m === 'D' && r === 'D' && p === 'D') {
    if (!pol) return c.dobraMedia >= L.eMin ? 'E' : 'S'; // E: dedos dobrados só pela metade
    return c.eixoVertical <= L.joiaEixoMax && c.polegarSobe ? 'JOIA' : 'A';
  }

  // dedos esticados
  if (i === 'E' && m === 'E' && r === 'E' && p === 'E')
    return !pol && c.juntosMax <= L.juntosMax ? 'B' : null;
  if (i === 'E' && m === 'E' && r === 'E' && nao(p)) return 'W';
  if (i === 'E' && m === 'E' && nao(r) && nao(p)) {
    if (c.cruzado) return 'R';
    return c.aberturaIM <= L.unidosUMax ? 'U' : 'V';
  }
  if (i === 'E' && p === 'E' && nao(m) && nao(r)) return pol ? 'TE_AMO' : null;
  // só o indicador: L, G, ou 'UM' (base do Z e do NÃO, que precisam de movimento)
  if (i === 'E' && nao(m) && nao(r) && nao(p)) return !pol ? 'UM' : c.polAltura >= L.gAltura ? 'G' : 'L';
  if (p === 'E' && nao(i) && nao(m) && nao(r)) return pol ? 'Y' : 'I';
  return null;
}

// ---------------------------------------------------------------------------
// Aceno ("OI"): mão aberta indo e voltando
// ---------------------------------------------------------------------------
export function contarViradas(xs, limiar) {
  if (xs.length < 3) return 0;
  let extremo = xs[0], dir = 0, viradas = 0;
  for (const x of xs.slice(1)) {
    if (dir === 0) { if (x - extremo >= limiar) { dir = 1; extremo = x; } else if (extremo - x >= limiar) { dir = -1; extremo = x; } }
    else if (dir === 1) { if (x > extremo) extremo = x; else if (extremo - x >= limiar) { dir = -1; extremo = x; viradas++; } }
    else { if (x < extremo) extremo = x; else if (x - extremo >= limiar) { dir = 1; extremo = x; viradas++; } }
  }
  return viradas;
}

// ---------------------------------------------------------------------------
// Reconhecedor com suavização: o sinal só "vale" quando aparece na maior parte
// dos quadros recentes. 'progresso' sobe de 0 a 1 enquanto o sinal é segurado.
// ---------------------------------------------------------------------------
// formas de mão que, em movimento, viram outro sinal (D e 'só o indicador' são a mesma família)
const FAMILIA = { I: 'I', UM: 'UM', D: 'UM', S: 'S', C: 'C', Y: 'Y', TE_AMO: 'TE_AMO' };

// conta quantas vezes um valor mudou numa lista
const trocas = xs => xs.reduce((n, x, i) => n + (i > 0 && x !== xs[i - 1] ? 1 : 0), 0);

export class Reconhecedor {
  constructor({ janela = 0.4, proporcao = 0.6, segurar = 1.0 } = {}) {
    Object.assign(this, { janela, proporcao, segurar });
    this.limpar();
  }
  limpar() { this.hist = []; this.trilha = []; this.fam = null; this.mov = null; this.atual = null; this.desde = 0; this.maoSeq = []; this.dedoSeq = []; }

  // Sinais com movimento: olha o caminho de um ponto da mão no último 1,2 s
  // (em tamanhos de palma, então não depende da distância da câmera).
  movimento(fam) {
    const tr = this.trilha;
    if (tr.length < 6) return null;
    const xs = tr.map(a => a[1]), ys = tr.map(a => a[2]);
    const larg = Math.max(...xs) - Math.min(...xs), alt = Math.max(...ys) - Math.min(...ys);
    const vx = contarViradas(xs, 0.3), vy = contarViradas(ys, 0.3);
    if (fam === 'ABERTA') return vx >= 2 ? 'OI' : null;
    if (fam === 'S') return vy >= 2 ? 'SIM' : null;
    if (fam === 'UM') {
      if (vx >= 2 && alt < 0.5) return 'NAO';
      if (larg >= 0.9 && alt >= 0.6 && vx >= 1) return 'Z';
      return null;
    }
    if (fam === 'I') return Math.hypot(larg, alt) >= 0.8 ? 'J' : null;
    if (fam === 'C') return contarViradas(xs, 0.15) >= 2 || contarViradas(ys, 0.15) >= 2 ? 'CEDILHA' : null;
    if (fam === 'Y') return vx >= 2 ? 'BRINCAR' : null;
    if (fam === 'TE_AMO') return larg >= 0.9 ? 'AVIAO' : null;
    if (fam === 'DEITADA') return contarViradas(tr.map(a => a[3]), 12) >= 2 ? 'MAIS_OU_MENOS' : null;
    return null;
  }

  // pontos: 21 pontos em pixels (ou null se não há mão); t em segundos
  atualizar(pontos, t) {
    const c = pontos ? extrair(pontos) : null;
    let bruto = classificar(c), fam = null;
    if (c) {
      const abertos = c.estados.filter(e => e === 'E').length;
      fam = FAMILIA[bruto] || (abertos >= 3 ? (c.eixoVertical <= LIMITES.joiaEixoMax ? 'DEITADA' : 'ABERTA') : null);
      // abre-e-fecha da mão (TCHAU) e do indicador (VEM): contam as trocas no último 1,5 s
      if (abertos >= 3) this.maoSeq.push([t, 'aberta']); else if (abertos === 0) this.maoSeq.push([t, 'fechada']);
      const [i, m, r, p] = c.estados;
      if (m !== 'E' && r !== 'E' && p !== 'E') this.dedoSeq.push([t, i === 'E' ? 'reto' : 'dobrado']);
      const k = fam === 'I' ? 20 : fam === 'UM' ? 8 : null; // ponta do mindinho (J) ou do indicador (Z, NÃO)
      const pt = k !== null ? pontos[k] : c.centro;
      if (fam !== this.fam) { this.fam = fam; this.trilha = []; }
      if (fam) {
        this.trilha.push([t, pt[0] / c.palma, pt[1] / c.palma, c.angulo]);
        while (t - this.trilha[0][0] > 1.2) this.trilha.shift();
      }
    } else { this.fam = null; this.trilha = []; }

    for (const seq of [this.maoSeq, this.dedoSeq]) while (seq.length && t - seq[0][0] > 1.5) seq.shift();
    if (!c) { this.maoSeq = []; this.dedoSeq = []; }

    let mov = this.movimento(fam), qualquer = false;
    if (!mov && trocas(this.maoSeq.map(a => a[1])) >= 3) { mov = 'TCHAU'; qualquer = true; }
    if (!mov && trocas(this.dedoSeq.map(a => a[1])) >= 3) { mov = 'VEM'; qualquer = true; }
    if (mov) this.mov = { chave: mov, fam: qualquer ? '*' : fam, ate: t + 1.4 };
    if (this.mov && t < this.mov.ate && c && (this.mov.fam === '*' || fam === this.mov.fam)) bruto = this.mov.chave;
    else if (this.mov && (t >= this.mov.ate || (fam && this.mov.fam !== '*' && fam !== this.mov.fam))) this.mov = null;
    if (bruto === 'UM') bruto = null;

    this.hist.push([t, bruto]);
    while (this.hist.length && t - this.hist[0][0] > this.janela) this.hist.shift();
    const cont = {};
    for (const [, k] of this.hist) cont[k] = (cont[k] || 0) + 1;
    let chave = null;
    for (const [k, n] of Object.entries(cont))
      if (k !== 'null' && n / this.hist.length >= this.proporcao && this.hist.length >= 3) chave = k;

    if (chave !== this.atual) { this.atual = chave; this.desde = t; }
    const progresso = chave ? Math.min(1, (t - this.desde) / this.segurar) : 0;
    return { chave, bruto, progresso, maoVisivel: !!c, estados: c?.estados ?? [] };
  }
}

// ---------------------------------------------------------------------------
// Mão sintética (para o simulador sem câmera e para os testes)
// Referencial da mão: palma = 1, pulso em (0,0), +y para cima, +x lado do polegar
// ---------------------------------------------------------------------------
const MCP = [[0.28, 0.98], [0, 1], [-0.26, 0.95], [-0.5, 0.84]];
const COMP = [[0.40, 0.24, 0.20], [0.43, 0.26, 0.21], [0.40, 0.25, 0.21], [0.30, 0.18, 0.17]];
const FLEX = { E: [4, 6, 4], C: [40, 45, 25], D: [85, 100, 60], M: [55, 70, 40] };
const CMC = [0.30, 0.22];
const POLEGAR = {
  fora: [[0.62, 0.45], [0.88, 0.62], [1.10, 0.78]],
  cima: [[0.48, 0.58], [0.52, 0.95], [0.52, 1.20]],
  palma: [[0.35, 0.45], [0.18, 0.52], [0.00, 0.58]],
  frente: [[0.38, 0.50], [0.20, 0.62], [-0.05, 0.66]],
  lado: [[0.55, 0.32], [0.85, 0.36], [1.12, 0.40]],
};
export const POSES = {
  A: { flex: 'DDDD', abd: [0, 0, 0, 0], pol: 'cima' },
  B: { flex: 'EEEE', abd: [0, 0, 0, 0], pol: 'palma' },
  C: { flex: 'CCCC', abd: [0, 0, 0, 0], pol: ['livre', [0.95, 0.95]] },
  D: { flex: 'EMMM', abd: [0, 0, 0, 0], pol: ['alvo', 1] },
  F: { flex: 'CEEE', abd: [0, 4, 8, 12], pol: ['alvo', 0] },
  I: { flex: 'DDDE', abd: [0, 0, 0, 0], pol: 'palma' },
  L: { flex: 'EDDD', abd: [0, 0, 0, 0], pol: 'fora' },
  O: { flex: 'CCCC', abd: [0, 0, 0, 0], pol: ['alvo', 0] },
  R: { flex: 'EEDD', abd: [-16, 16, 0, 0], pol: 'palma' },
  S: { flex: 'DDDD', abd: [0, 0, 0, 0], pol: 'frente' },
  U: { flex: 'EEDD', abd: [0, 0, 0, 0], pol: 'palma' },
  V: { flex: 'EEDD', abd: [12, -8, 0, 0], pol: 'palma' },
  W: { flex: 'EEED', abd: [14, 0, -14, 0], pol: 'palma' },
  X: { flex: 'CDDD', abd: [0, 0, 0, 0], pol: 'palma' },
  Y: { flex: 'DDDE', abd: [0, 0, 0, 0], pol: 'fora' },
  OI: { flex: 'EEEE', abd: [14, 5, -5, -14], pol: 'fora' },
  TE_AMO: { flex: 'EDDE', abd: [4, 0, 0, -4], pol: 'fora' },
  JOIA: { flex: 'DDDD', abd: [0, 0, 0, 0], pol: 'lado', rotacao: 90 },
  E: { flex: 'MMMM', abd: [0, 0, 0, 0], pol: 'palma' },
  G: { flex: 'EDDD', abd: [0, 0, 0, 0], pol: 'cima' },
  H: { flex: 'EEDD', abd: [0, 0, 0, 0], pol: 'palma', rotacao: 90 },
  K: { flex: 'EEDD', abd: [10, -6, 0, 0], pol: ['ponto', 10] },
  M: { flex: 'EEED', abd: [0, 0, 0, 0], pol: 'palma', rotacao: 180 },
  N: { flex: 'EEDD', abd: [0, 0, 0, 0], pol: 'palma', rotacao: 180 },
  P: { flex: 'EEDD', abd: [10, -6, 0, 0], pol: ['ponto', 10], rotacao: 180 },
  Q: { flex: 'EDDD', abd: [0, 0, 0, 0], pol: 'cima', rotacao: 180 },
  T: { flex: 'DEEE', abd: [0, 4, 8, 12], pol: ['alvo', 0] },
  J: { flex: 'DDDE', abd: [0, 0, 0, 0], pol: 'palma' },
  Z: { flex: 'EDDD', abd: [0, 0, 0, 0], pol: 'palma' },
  CEDILHA: { flex: 'CCCC', abd: [0, 0, 0, 0], pol: ['livre', [0.95, 0.95]] },
  SIM: { flex: 'DDDD', abd: [0, 0, 0, 0], pol: 'frente' },
  NAO: { flex: 'EDDD', abd: [0, 0, 0, 0], pol: 'palma' },
  BRINCAR: { flex: 'DDDE', abd: [0, 0, 0, 0], pol: 'fora' },
  AVIAO: { flex: 'EDDE', abd: [4, 0, 0, -4], pol: 'fora', rotacao: 90 },
  MAIS_OU_MENOS: { flex: 'EEEE', abd: [0, 0, 0, 0], pol: 'palma', rotacao: 90 },
  TCHAU: { flex: 'EEEE', abd: [10, 3, -3, -10], pol: 'fora' },
  VEM: { flex: 'EDDD', abd: [0, 0, 0, 0], pol: 'palma' },
};

// Sinais que trocam de forma enquanto acontecem: qual forma mostrar no instante t
export function poseSimulada(chave, t) {
  if (chave === 'TCHAU') return t % 0.5 < 0.25 ? 'TCHAU' : 'S';
  if (chave === 'VEM') return t % 0.5 < 0.25 ? 'VEM' : 'X';
  return chave;
}

// Movimento da mão sintética no instante t, em tamanhos de palma (+y = para baixo na imagem)
export function movimentoSimulado(chave, t) {
  const S = Math.sin, PI2 = 2 * Math.PI;
  if (chave === 'OI') return [0.9 * S(PI2 * 2.2 * t), 0];
  if (chave === 'SIM') return [0, 0.45 * S(PI2 * 2 * t)];
  if (chave === 'NAO') return [0.55 * S(PI2 * 2.5 * t), 0];
  if (chave === 'CEDILHA') return [0.22 * S(PI2 * 4 * t), 0];
  if (chave === 'BRINCAR') return [0.45 * S(PI2 * 3 * t), 0];
  if (chave === 'AVIAO') return [0.8 * S(PI2 * 0.8 * t), 0];
  if (chave === 'MAIS_OU_MENOS') return [0, 0, 18 * S(PI2 * 2 * t)];
  if (chave === 'Z') {
    const u = t % 1;
    if (u < 1 / 3) return [-0.6 + 3.6 * u, -0.4];
    if (u < 2 / 3) return [0.6 - 3.6 * (u - 1 / 3), -0.4 + 2.4 * (u - 1 / 3)];
    return [-0.6 + 3.6 * (u - 2 / 3), 0.4];
  }
  if (chave === 'J') {
    const u = (t % 1.2) / 1.2;
    return u < 0.6 ? [0, -0.4 + 1.33 * u] : [-(u - 0.6) * 1.2, 0.4];
  }
  return [0, 0];
}

function cadeia(mcp, comp, flex, abd) {
  const a = abd * Math.PI / 180, dx = Math.sin(a), dy = Math.cos(a), out = [];
  let ang = 0, d = 0;
  comp.forEach((tam, k) => { ang += flex[k] * Math.PI / 180; d += tam * Math.cos(ang); out.push([mcp[0] + dx * d, mcp[1] + dy * d]); });
  return out;
}

export function pontosDaMao(chave) {
  const pose = POSES[chave], pts = Array(21).fill([0, 0]), pontas = [];
  for (let k = 0; k < 4; k++) {
    const c = cadeia(MCP[k], COMP[k], FLEX[pose.flex[k]], pose.abd[k]), b = 5 + 4 * k;
    pts[b] = MCP[k]; pts[b + 1] = c[0]; pts[b + 2] = c[1]; pts[b + 3] = c[2]; pontas.push(c[2]);
  }
  let j;
  if (typeof pose.pol === 'string') j = POLEGAR[pose.pol];
  else {
    const [modo, alvo] = pose.pol, dest = modo === 'alvo' ? pontas[alvo] : modo === 'ponto' ? pts[alvo] : alvo;
    const vx = dest[0] - CMC[0], vy = dest[1] - CMC[1], n = Math.hypot(vx, vy) || 1, nx = vy / n, ny = -vx / n;
    const pt = t => [CMC[0] + vx * t + nx * Math.sin(Math.PI * t) * 0.06, CMC[1] + vy * t + ny * Math.sin(Math.PI * t) * 0.06];
    j = [pt(0.42), pt(0.74), dest];
  }
  pts[1] = CMC; pts[2] = j[0]; pts[3] = j[1]; pts[4] = j[2];
  return pts;
}

// Pontos em pixels. rotacao em graus (anti-horário); ruido em fração da palma.
export function gerarPontos(chave, { pulso = [320, 400], escala = 150, rotacao = 0, giro = 0, ruido = 0, dx = 0, dy = 0, espelhar = false, aleatorio = Math.random } = {}) {
  const ang = (rotacao + (POSES[chave].rotacao || 0) * (espelhar ? -1 : 1) + giro) * Math.PI / 180, c = Math.cos(ang), s = Math.sin(ang);
  const gauss = () => Math.sqrt(-2 * Math.log(aleatorio() || 1e-9)) * Math.cos(2 * Math.PI * aleatorio());
  return pontosDaMao(chave).map(([x, y]) => {
    if (espelhar) x = -x;
    const rx = x * c - y * s, ry = x * s + y * c;
    let px = pulso[0] + dx + escala * rx, py = pulso[1] + dy - escala * ry;
    if (ruido) { px += gauss() * ruido * escala; py += gauss() * ruido * escala; }
    return [px, py];
  });
}
