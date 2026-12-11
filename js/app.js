// Sinalizaí: app de treino de Libras com a webcam.
import { SINAIS, SINAL, Reconhecedor } from './libras.js';
import { svgSinal } from './desenho.js';
import { Camera, Simulador } from './camera.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sortear = a => a[Math.floor(Math.random() * a.length)];
const embaralhar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hoje = () => new Date().toLocaleDateString('sv'); // AAAA-MM-DD no fuso do aparelho
const ontem = () => new Date(Date.now() - 864e5).toLocaleDateString('sv');
const nomeCurto = k => ({ TE_AMO: 'TE AMO', CEDILHA: 'Ç', NAO: 'NÃO', AVIAO: 'AVIÃO', MAIS_OU_MENOS: '+ ou −' })[k] || k;

/* ---------------- conteúdo: 5 níveis de 12 lições ---------------- */
const par = (id, nome, sinais) => ({ id, nome, sinais });
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat('CEDILHA');
const MOVIMENTO = ['H', 'J', 'Z', 'CEDILHA', 'OI', 'TCHAU', 'SIM', 'NAO', 'VEM', 'BRINCAR', 'AVIAO', 'MAIS_OU_MENOS'];
const PARECIDAS = [['E', 'S', 'A'], ['F', 'T', 'O'], ['G', 'L', 'Q'], ['M', 'N', 'W'], ['U', 'V', 'R', 'K']];
const NIVEIS = [
  {
    nome: 'Primeiros passos', dificuldade: 'Fácil', segurar: 0.8, dicaApos: 6,
    sobre: 'Dois sinais por lição, sempre com desenho e dica.',
    licoes: [
      par('n1a', 'A e B', ['A', 'B']), par('n1b', 'L e Y', ['L', 'Y']), par('n1c', 'I e U', ['I', 'U']),
      par('n1d', 'V e W', ['V', 'W']), par('n1e', 'C e O', ['C', 'O']),
      { id: 'n1r', nome: 'Revisão', revisao: ['A', 'B', 'L', 'Y', 'I', 'U', 'V', 'W', 'C', 'O'] },
      par('n1f', 'D e F', ['D', 'F']), par('n1g', 'S e E', ['S', 'E']), par('n1h', 'OI e TCHAU', ['OI', 'TCHAU']),
      par('n1i', 'SIM e NÃO', ['SIM', 'NAO']), par('n1j', 'JOIA e EU TE AMO', ['JOIA', 'TE_AMO']),
      { id: 'n1p', nome: 'Prova do nível 1', prova: true, revisao: ['A', 'B', 'L', 'Y', 'I', 'U', 'V', 'W', 'C', 'O', 'D', 'F', 'S', 'E', 'OI', 'TCHAU', 'SIM', 'NAO', 'JOIA', 'TE_AMO'] },
    ],
  },
  {
    nome: 'Avançando', dificuldade: 'Médio', segurar: 0.8, dicaApos: 15,
    sobre: 'Letras mais difíceis e com movimento. A dica só aparece se você pedir.',
    licoes: [
      par('n2a', 'R e X', ['R', 'X']), par('n2b', 'G e K', ['G', 'K']),
      par('n2c', 'T (e a diferença do F)', ['T', 'F']),
      par('n2d', 'M e N', ['M', 'N']), par('n2e', 'P e Q', ['P', 'Q']),
      { id: 'n2r', nome: 'Revisão', revisao: ['R', 'X', 'G', 'K', 'T', 'M', 'N', 'P', 'Q'] },
      par('n2f', 'H e Ç', ['H', 'CEDILHA']), par('n2g', 'J e Z', ['J', 'Z']),
      par('n2h', 'VEM e BRINCAR', ['VEM', 'BRINCAR']), par('n2i', 'AVIÃO e MAIS OU MENOS', ['AVIAO', 'MAIS_OU_MENOS']),
      { id: 'n2j', nome: 'Palavras curtas', palavras: ['SOL', 'LUA', 'PAZ', 'MAR', 'RIO', 'UVA', 'DIA', 'BOI', 'PAI', 'SAL', 'FIM', 'LUZ'] },
      { id: 'n2p', nome: 'Prova do nível 2', prova: true, revisao: ['R', 'X', 'G', 'K', 'T', 'M', 'N', 'P', 'Q', 'H', 'CEDILHA', 'J', 'Z', 'VEM', 'BRINCAR', 'AVIAO', 'MAIS_OU_MENOS'], palavrasProva: ['SOL', 'LUZ', 'PAZ'] },
    ],
  },
  {
    nome: 'Soletrando', dificuldade: 'Médio-difícil', segurar: 0.7, dicaApos: 20,
    sobre: 'Hora de juntar as letras e formar palavras de verdade.',
    licoes: [
      { id: 'n3a', nome: 'Animais', palavras: ['GATO', 'PATO', 'VACA', 'SAPO', 'LOBO', 'URSO', 'PEIXE', 'ZEBRA', 'COELHO', 'CAVALO'] },
      { id: 'n3b', nome: 'Escola', palavras: ['AULA', 'MESA', 'LIVRO', 'PROVA', 'LOUSA', 'CANETA', 'ESCOLA', 'CADERNO', 'RECREIO'] },
      { id: 'n3c', nome: 'Sentimentos', palavras: ['AMOR', 'FELIZ', 'CALMA', 'ALEGRIA', 'CARINHO', 'AMIZADE', 'SAUDADE', 'CORAGEM'] },
      { id: 'n3d', nome: 'Comidas', palavras: ['UVA', 'PERA', 'BOLO', 'MILHO', 'ARROZ', 'BANANA', 'PIPOCA', 'QUEIJO', 'SALADA'] },
      { id: 'n3r', nome: 'Revisão do alfabeto', revisao: LETRAS },
      { id: 'n3e', nome: 'Cores', palavras: ['AZUL', 'ROXO', 'ROSA', 'VERDE', 'PRETO', 'CINZA', 'BRANCO', 'AMARELO', 'LARANJA'] },
      { id: 'n3f', nome: 'Família', palavras: ['PAI', 'TIO', 'TIA', 'NETO', 'PRIMO', 'PRIMA', 'FILHO', 'FILHA', 'MADRINHA'] },
      { id: 'n3g', nome: 'Casa', palavras: ['SALA', 'CAMA', 'PORTA', 'QUARTO', 'JANELA', 'COZINHA', 'BANHEIRO'] },
      { id: 'n3h', nome: '3 sinais seguidos', sequencia: 3 },
      { id: 'n3i', nome: 'Soletre o seu nome', seuNome: true },
      { id: 'n3j', nome: 'Se apresente', apresentar: true },
      { id: 'n3p', nome: 'Prova do nível 3', prova: true, revisao: LETRAS, palavrasProva: ['GATO', 'ESCOLA', 'AMOR', 'BOLO', 'AZUL', 'CASA'] },
    ],
  },
  {
    nome: 'Desafios', dificuldade: 'Difícil', segurar: 0.55, dicaApos: Infinity, semDesenho: true,
    sobre: 'Sem desenho, mais rápido e com tempo contado.',
    licoes: [
      { id: 'n4a', nome: 'Letras parecidas', parecidas: PARECIDAS },
      { id: 'n4b', nome: 'Sinais com movimento', revisao: MOVIMENTO },
      { id: 'n4c', nome: 'Contra o relógio', relogio: 8 },
      { id: 'n4d', nome: '4 sinais seguidos', sequencia: 4 },
      { id: 'n4e', nome: 'Palavras longas', palavras: ['BRASIL', 'LIBRAS', 'QUEIJO', 'PALHAÇO', 'AMIZADE', 'CORAGEM', 'ABACAXI'] },
      { id: 'n4r', nome: 'Revisão sem dica', revisao: LETRAS.concat(MOVIMENTO) },
      { id: 'n4f', nome: 'Países', palavras: ['PERU', 'CHILE', 'CHINA', 'CUBA', 'MÉXICO', 'CANADÁ', 'BRASIL', 'FRANÇA', 'PORTUGAL'] },
      { id: 'n4g', nome: 'Cidades', palavras: ['RECIFE', 'NATAL', 'MANAUS', 'PALMAS', 'SALVADOR', 'CURITIBA', 'FORTALEZA'] },
      { id: 'n4h', nome: 'Palavras em sequência', sequencia: 3, soPalavras: true },
      { id: 'n4i', nome: 'Contra o relógio 2', relogio: 7 },
      { id: 'n4j', nome: 'Soletre rápido', palavras: ['GATO', 'BOLO', 'AZUL', 'MESA', 'SAPO', 'LOBO', 'SALA'], limite: 25 },
      { id: 'n4p', nome: 'Prova do nível 4', prova: true, revisao: LETRAS.concat(MOVIMENTO), palavrasProva: ['BRASIL', 'RECIFE', 'CHILE'], limite: 10 },
    ],
  },
  {
    nome: 'Mestre', dificuldade: 'Muito difícil', segurar: 0.45, dicaApos: Infinity, semDesenho: true,
    sobre: 'Só para quem já sabe tudo: rápido, longo e sem ajuda.',
    licoes: [
      { id: 'n5a', nome: 'Relâmpago', relogio: 5 },
      { id: 'n5b', nome: '5 sinais seguidos', sequencia: 5 },
      { id: 'n5c', nome: 'Palavras enormes', palavras: ['BORBOLETA', 'CHOCOLATE', 'BICICLETA', 'TARTARUGA', 'COMPUTADOR', 'MORANGO'] },
      { id: 'n5d', nome: 'Frases curtas', palavras: ['BOM DIA', 'BOA NOITE', 'TUDO BEM', 'SEJA BEM-VINDO', 'ATÉ LOGO'] },
      { id: 'n5e', nome: 'Soletrar sem parar', palavras: ['ESCOLA', 'AMIZADE', 'JANELA', 'LARANJA', 'CAVALO'], limite: 30 },
      { id: 'n5f', nome: 'Parecidas no tempo', parecidas: PARECIDAS, limite: 6 },
      { id: 'n5g', nome: 'Movimento rápido', revisao: MOVIMENTO, limite: 6 },
      { id: 'n5h', nome: 'Apresentação completa', apresentar: true, joia: true },
      { id: 'n5i', nome: 'Maratona', relogio: 6, qtd: 15 },
      { id: 'n5j', nome: 'Revisão geral', revisao: LETRAS.concat(MOVIMENTO, ['TE_AMO', 'JOIA']), palavrasProva: ['LIBRAS', 'BRASIL'] },
      { id: 'n5k', nome: 'Desafio final de soletrar', palavras: ['PARALELEPÍPEDO', 'BORBOLETA', 'TARTARUGA', 'COMPUTADOR'], limite: 45 },
      { id: 'n5p', nome: 'Prova final', prova: true, final: true },
    ],
  },
];
// palavras do modo Soletrar livre
const PALAVRAS = [...new Set(NIVEIS.flatMap(n => n.licoes.flatMap(l => l.palavras || [])).filter(p => !p.includes(' ') && p.length <= 9)), 'CASA', 'BOLA', 'VIDA', 'JOGO', 'AMIGO'];
const META_DIA = 30;

/* ---------------- progresso (fica salvo no navegador) ---------------- */
const CHAVE = 'sinalizai-v1';
function lerProgresso() {
  const salvo = localStorage.getItem(CHAVE);
  try { return JSON.parse(salvo || '{}'); }
  catch { localStorage.setItem(CHAVE + '-corrompido', salvo); return {}; } // começa do zero, mas guarda uma cópia
}
const P = Object.assign({ nome: '', xp: 0, licoes: {}, ofensiva: 0, ultimoDia: null, xpHoje: 0, diaXp: null, recorde: 0, feitos: {} },
  lerProgresso());
const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(P));
function ganhar(n) {
  if (P.diaXp !== hoje()) { P.diaXp = hoje(); P.xpHoje = 0; }
  if (P.ultimoDia !== hoje()) { P.ofensiva = P.ultimoDia === ontem() ? P.ofensiva + 1 : 1; P.ultimoDia = hoje(); }
  P.xp += n; P.xpHoje += n; salvar(); placar();
}
function placar() {
  const xpHoje = P.diaXp === hoje() ? P.xpHoje : 0, dias = P.ultimoDia === hoje() || P.ultimoDia === ontem() ? P.ofensiva : 0;
  $('#p-ofensiva').textContent = `🔥 ${dias} ${dias === 1 ? 'dia' : 'dias'}`;
  $('#p-pontos').textContent = `⭐ ${P.xp} pontos`;
  $('#meta-texto').textContent = xpHoje >= META_DIA ? `Meta de hoje cumprida! (${xpHoje} pontos)` : `Meta de hoje: ${xpHoje} de ${META_DIA} pontos`;
  $('#meta-barra').style.width = Math.min(100, xpHoje / META_DIA * 100) + '%';
}

/* ---------------- som ---------------- */
let audio;
function nota(f, dur = .25, vol = .12) {
  try {
    audio ||= new AudioContext();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
  } catch { /* sem som, tudo bem */ }
}
const somAcerto = () => [523, 659, 784].forEach((f, i) => setTimeout(() => nota(f), i * 90));
const somLetra = () => nota(660, .12);
const somErro = () => [330, 262].forEach((f, i) => setTimeout(() => nota(f, .3), i * 140));

/* ---------------- telas ---------------- */
let atividade = null;
function mostrarTela(nome) {
  if (nome !== 'licao') desligarFonte();
  $$('.tela').forEach(t => t.hidden = t.id !== 'tela-' + nome);
  const marcado = nome === 'licao' ? atividade?.menu : nome === 'fim' ? 'inicio' : nome;
  $$('header nav button').forEach(b => b.setAttribute('aria-current', b.dataset.ir === marcado));
  window.scrollTo(0, 0);
}
function ir(destino) {
  if (destino === 'inicio') { atividade = null; desenharTrilha(); mostrarTela('inicio'); }
  if (destino === 'dicionario') { atividade = null; desenharDicionario(); mostrarTela('dicionario'); }
  if (destino === 'treino') comecar(treinoLivre());
  if (destino === 'relampago') comecar(relampago());
  if (destino === 'soletrar') comecar(soletrarLivre());
}
$$('[data-ir]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); ir(b.dataset.ir); }));
$('#sair').addEventListener('click', () => ir('inicio'));

const nivelLiberado = n => n === 0 || P.licoes[NIVEIS[n - 1].licoes.at(-1).id] > 0;
const licaoLiberada = (n, i) => nivelLiberado(n) && (i === 0 || P.licoes[NIVEIS[n].licoes[i - 1].id] > 0);
let nivelVisto = null;

function desenharTrilha() {
  if (nivelVisto === null) nivelVisto = Math.max(...NIVEIS.map((_, n) => nivelLiberado(n) ? n : 0));
  const nivel = NIVEIS[nivelVisto], feitas = nivel.licoes.filter(l => P.licoes[l.id] > 0).length;
  $('#abas').innerHTML = NIVEIS.map((nv, n) => `<button data-nivel="${n}" aria-pressed="${n === nivelVisto}" ${nivelLiberado(n) ? '' : 'disabled'}>
    ${nivelLiberado(n) ? '' : '🔒 '}Nível ${n + 1}<small>${nv.dificuldade}</small></button>`).join('');
  $$('[data-nivel]').forEach(b => b.addEventListener('click', () => { nivelVisto = +b.dataset.nivel; desenharTrilha(); }));
  $('#nivel-info').innerHTML = `<h2>Nível ${nivelVisto + 1}: ${nivel.nome}</h2><p>${nivel.sobre} · ${feitas} de ${nivel.licoes.length} lições feitas</p>`;
  $('#trilha').innerHTML = nivel.licoes.map((l, i) => {
    const est = P.licoes[l.id] || 0, ok = licaoLiberada(nivelVisto, i);
    const desc = l.sinais ? l.sinais.map(k => SINAL[k].texto).join(' · ') : l.palavras ? l.palavras.slice(0, 4).join(', ') + '…'
      : l.prova ? (l.final ? 'Um pouco de tudo, para fechar com chave de ouro' : 'Passe nela para abrir o próximo nível')
      : l.revisao ? 'Revisando: ' + l.revisao.slice(0, 6).map(k => SINAL[k].texto).join(', ') + (l.revisao.length > 6 ? '…' : '')
      : l.relogio ? `Cada sinal em até ${l.relogio} segundos` : l.sequencia ? `Faça ${l.sequencia} sinais na ordem, sem parar`
      : l.parecidas ? 'E e S, F e T, G e L, M e N…' : l.seuNome ? 'Soletre o seu nome letra por letra' : 'OI + o seu nome soletrado';
    const lado = est ? `${'★'.repeat(est)}${'☆'.repeat(3 - est)}` : ok ? '<span class="comecar">Começar</span>' : '';
    return `<li><button class="no ${est ? 'feita' : ''} ${ok ? '' : 'bloqueada'} ${l.prova ? 'prova' : ''}" data-licao="${nivelVisto}:${i}" ${ok ? '' : 'disabled'}>
      <span class="bola">${ok ? (l.prova ? '🏁' : i + 1) : '🔒'}</span><span><b>${l.nome}</b><small>${desc}</small></span>
      <span class="lado" aria-label="${est} de 3 estrelas">${lado}</span></button></li>`;
  }).join('');
  $$('[data-licao]').forEach(b => b.addEventListener('click', () => { const [n, i] = b.dataset.licao.split(':').map(Number); comecar(licao(n, i)); }));
}

function desenharDicionario() {
  $('#grade-sinais').innerHTML = SINAIS.map(s => `<button data-sinal="${s.chave}" class="${P.feitos[s.chave] ? 'feito' : ''}">
    ${svgSinal(s, { classe: 'pequeno' })}<b>${s.texto}</b><small>${P.feitos[s.chave] ? '✓ você já fez' : s.tipo}</small></button>`).join('');
  $$('[data-sinal]').forEach(b => b.addEventListener('click', () => comecar(treinoLivre(b.dataset.sinal))));
}

/* ---------------- câmera / mão virtual ---------------- */
const video = $('#video'), tela = $('#tela'), g = tela.getContext('2d');
let usarSim = new URLSearchParams(location.search).has('sim'), fonte = null;
const camera = new Camera(video), simulador = new Simulador(), reconhecedor = new Reconhecedor({ segurar: 0.8 });

function desligarFonte() { camera.parar(); simulador.parar(); fonte = null; }
async function ligarFonte() {
  if (fonte && (fonte === simulador) === usarSim) return;
  desligarFonte();
  $('#simulador').hidden = !usarSim; $('#alternar-sim').textContent = usarSim ? 'Voltar para a webcam' : 'Estou sem webcam';
  if (usarSim) { fonte = simulador; semCamera(null); return; }
  semCamera('<p>Ligando a câmera… Na primeira vez pode demorar alguns segundos.</p>');
  try { if (await camera.iniciar()) { fonte = camera; semCamera(null); } }
  catch (e) {
    camera.parar();
    semCamera(ajudaCamera(e) + `
      <div><button class="pri" id="tentar">Tentar de novo</button> <button id="ir-sim">Usar a mão virtual</button></div>`);
    $('#tentar')?.addEventListener('click', () => ligarFonte());
    $('#ir-sim')?.addEventListener('click', () => alternarSim(true));
  }
}
// Passo a passo para liberar a câmera, conforme o erro, o sistema e o navegador da pessoa
function ajudaCamera(e) {
  const ua = navigator.userAgent, mac = /Macintosh|Mac OS X/.test(ua), win = /Windows/.test(ua);
  const safari = /Safari/.test(ua) && !/Chrome|Chromium|Edg|Firefox/.test(ua);
  const edge = /Edg\//.test(ua), firefox = /Firefox/.test(ua);
  const navegador = safari ? 'Safari' : edge ? 'Microsoft Edge' : firefox ? 'Firefox' : 'Google Chrome';
  const lista = passos => `<ol>${passos.map(p => `<li>${p}</li>`).join('')}</ol>`;
  const nome = e?.name || '';
  if (!window.isSecureContext) return `<h2>Abra o app pelo endereço certo</h2>
    <p>O navegador só libera a câmera em um site com <b>https://</b> ou em <b>http://localhost</b>. Abra o Sinalizaí pelo link do site ou pelo iniciador.</p>`;
  if (nome === 'NotAllowedError' || nome === 'SecurityError') {
    const site = safari
      ? ['No menu <b>Safari</b>, lá em cima, clique em <b>Ajustes</b> e depois na aba <b>Sites</b>.', 'Na lista da esquerda, clique em <b>Câmera</b>.', 'Ao lado deste site, escolha <b>Permitir</b>.']
      : firefox
        ? ['Clique no ícone da câmera riscada, à esquerda do endereço do site.', 'Tire o bloqueio da câmera.']
        : ['Clique no ícone à esquerda do endereço do site (um cadeado ou dois risquinhos).', 'Em <b>Câmera</b>, escolha <b>Permitir</b>.'];
    const sistema = mac
      ? [`Clique na <b>maçã</b>, no canto de cima à esquerda, e abra <b>Ajustes do Sistema</b> &gt; <b>Privacidade e Segurança</b> &gt; <b>Câmera</b>.`, `Ligue a chave do <b>${navegador}</b>. Se ele não estiver na lista, siga os passos do navegador acima e tente de novo.`, `Feche o ${navegador} por completo (Cmd+Q) e abra de novo.`]
      : win
        ? ['Abra <b>Configurações</b> &gt; <b>Privacidade e segurança</b> &gt; <b>Câmera</b>.', 'Ligue <b>Acesso à câmera</b> e <b>Permitir que aplicativos da área de trabalho acessem a câmera</b>.', `Feche o ${navegador} e abra de novo.`]
        : [];
    return `<h2>A câmera está bloqueada</h2>
      <p><b>1. No ${navegador}</b></p>${lista(site)}
      ${sistema.length ? `<p><b>2. No ${mac ? 'Mac' : 'Windows'}</b> (se o passo 1 não resolver)</p>${lista(sistema)}` : ''}
      <p>Depois clique em <b>Tentar de novo</b>.</p>`;
  }
  if (nome === 'NotFoundError' || nome === 'OverconstrainedError') return `<h2>Não achei nenhuma câmera</h2>
    <p>Veja se a webcam está conectada. Se for uma câmera USB, tire e coloque de novo.</p>`;
  if (nome === 'NotReadableError' || nome === 'AbortError') return `<h2>A câmera está ocupada</h2>
    <p>Outro programa (como Meet, Zoom, FaceTime ou outra aba) está usando a câmera. Feche ele e tente de novo.</p>`;
  if (e?.daInternet) return `<h2>Não consegui carregar o reconhecimento de mãos</h2>
    <p>Na primeira vez o app precisa de internet para baixar o reconhecimento. Veja se a internet está funcionando e tente de novo.</p>`;
  return `<h2>Não consegui ligar a câmera</h2><p>${e?.message || 'Tente de novo.'}</p>`;
}
function semCamera(html) { $('#sem-camera').hidden = !html; if (html) $('#sem-camera').innerHTML = html; }
function alternarSim(v = !usarSim) { usarSim = v; desligarFonte();
  $('#alternar-sim').textContent = usarSim ? 'Voltar para a webcam' : 'Estou sem webcam';
  if (!$('#tela-licao').hidden) ligarFonte();
}
$('#alternar-sim').addEventListener('click', () => alternarSim());
$('#sim-botoes').innerHTML = `<button data-sim="">nada</button>` + SINAIS.map(s => `<button data-sim="${s.chave}" title="${s.texto}">${nomeCurto(s.chave)}</button>`).join('');
$$('[data-sim]').forEach(b => b.addEventListener('click', () => {
  simulador.sinal = b.dataset.sim || null; $$('[data-sim]').forEach(x => x.classList.toggle('on', x === b));
}));

const OSSOS = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 13, 17, 0], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
function desenharMao(pts, certo) {
  const W = fonte?.largura || 640, H = fonte?.altura || 480;
  if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; }
  g.clearRect(0, 0, W, H);
  if (!pts) return;
  const p = pts.map(([x, y]) => [W - x, y]); // espelhado, como num espelho
  g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = certo ? '#7ff0c0' : '#6fe3ea'; g.lineWidth = 5;
  g.beginPath(); OSSOS.forEach(o => o.forEach((i, k) => k ? g.lineTo(...p[i]) : g.moveTo(...p[i]))); g.stroke();
  g.fillStyle = '#fff'; p.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); });
  g.restore();
}

let ultimaLeitura = '';
function laco() {
  requestAnimationFrame(laco);
  if (!atividade || $('#tela-licao').hidden) return;
  const pts = fonte ? fonte.ler() : null, est = reconhecedor.atualizar(pts, performance.now() / 1000);
  const alvo = atividade.alvo?.(), certo = !!alvo && est.chave === alvo;
  desenharMao(pts, certo);
  const leitura = !fonte ? 'Preparando…' : !pts ? 'Mostre a mão para a câmera' : est.chave ? `Estou vendo: <b>${SINAL[est.chave].texto}</b>` : 'Estou vendo sua mão…';
  if (leitura !== ultimaLeitura) $('#leitura').innerHTML = ultimaLeitura = leitura; // só quando muda: o leitor de tela lê cada troca
  $('#anel').style.strokeDashoffset = 276.5 * (1 - (certo ? est.progresso : 0));
  atividade.quadro?.(est);
}
requestAnimationFrame(laco);

function comecar(a) {
  atividade = a; reconhecedor.limpar(); reconhecedor.segurar = a.segurar || 0.8; simulador.sinal = null; $$('[data-sim]').forEach(x => x.classList.remove('on'));
  mostrarTela('licao'); a.iniciar(); ligarFonte();
}
function rodape(cls, html) { const r = $('#rodape'); r.className = 'rodape ' + cls; r.innerHTML = html; }
function progressoBarra(f, txt) { $('#barra-licao').style.width = f * 100 + '%'; $('#contador-licao').textContent = txt; }
const ELOGIOS = ['Mandou bem!', 'Isso aí!', 'Perfeito!', 'Muito bom!', 'Arrasou!', 'Certinho!'];
const ANIMO = ['Sem problema, esse volta daqui a pouco.', 'Tudo bem, errar faz parte. Ele volta no fim.', 'Quase! Você vai ver esse de novo.'];

/* ---------------- soletrar: uma sequência de sinais, um de cada vez ---------------- */
// letras de uma palavra (acentos viram a letra simples, menos o Ç, que tem sinal próprio)
const letrasDe = palavra => [...limparPalavra(palavra, 40)].map(ch => ch === 'Ç' ? 'CEDILHA' : ch);
function limparPalavra(txt, max = 12) {
  return txt.toUpperCase().replace(/Ç/g, '\u0001').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\u0001/g, 'Ç').replace(/[^A-ZÇ]/g, '').slice(0, max);
}
// Monta o exercício no cartão e devolve quem controla ele
function soletrador(rotulo, itens, { aoTerminar, titulo = 'Soletre a palavra', extra = '', aoPintar, dicaApos = 10 } = {}) {
  const s = { i: 0, soltar: false, inicio: performance.now(), dica: false };
  function pintar() {
    const campo = $('#minha-palavra'), digitado = campo?.value, focado = campo && campo === document.activeElement;
    const atual = SINAL[itens[s.i]], qual = atual?.tipo === 'Palavra' ? 'o sinal' : 'a letra';
    $('#cartao').innerHTML = `<span class="etiqueta">${titulo}</span><h2>${rotulo}</h2>
      <div class="letras">${itens.map((k, j) => `<span class="${j < s.i ? 'ok' : j === s.i ? 'atual' : ''} ${SINAL[k].texto.length > 2 ? 'longo' : ''}">${SINAL[k].texto}</span>`).join('')}</div>
      ${atual ? `<p>Agora ${qual} <b>${atual.texto}</b>${s.soltar ? ' de novo: solte a mão e faça outra vez' : ''}.</p>
      <div id="ajuda-sinal" ${s.dica ? '' : 'hidden'}>${svgSinal(atual, { classe: 'pequeno' })}<p class="dica">${atual.dica}</p></div>` : ''}${extra}`;
    aoPintar?.();
    const novo = $('#minha-palavra'); // redesenhar o cartão não pode apagar o que a pessoa está digitando
    if (novo && digitado) novo.value = digitado;
    if (novo && focado) novo.focus();
  }
  pintar();
  return {
    alvo: () => s.soltar ? null : itens[s.i] ?? null,
    mostrarDica() { s.dica = true; pintar(); },
    quadro(est) {
      if (s.i >= itens.length) return;
      if (s.soltar) { if (est.chave !== itens[s.i]) { s.soltar = false; pintar(); } return; }
      if (est.chave === itens[s.i] && est.progresso >= 0.7) {
        s.i++; s.dica = false; s.inicio = performance.now(); somLetra();
        if (s.i >= itens.length) { pintar(); return aoTerminar(); }
        s.soltar = itens[s.i] === itens[s.i - 1]; // sinal repetido: precisa soltar e fazer de novo
        pintar();
      } else if (!s.dica && performance.now() - s.inicio > dicaApos * 1000) { s.dica = true; pintar(); }
    },
  };
}

/* ---------------- lição ---------------- */
const MAX_TENTATIVAS = 3; // depois disso o sinal sai da fila: a câmera pode não estar reconhecendo
const TODOS = SINAIS.map(s => s.chave);
function sequenciaAleatoria(n = 3, de = TODOS) {
  const seq = [];
  while (seq.length < n) { const k = sortear(de); if (k !== seq.at(-1)) seq.push(k); }
  return seq;
}
function montarExercicios(l, nivel) {
  const lembrar = k => ({ tipo: 'lembrar', k }), escolha = (k, grupo) => ({ tipo: 'escolha', k, grupo });
  const PALAVRAS_SINAL = SINAIS.filter(x => x.tipo === 'Palavra').map(x => x.chave);
  if (l.sinais) return [...l.sinais.map(k => ({ tipo: 'aprender', k })), ...embaralhar(l.sinais).map(k => escolha(k)),
    ...embaralhar(l.sinais).map(lembrar), ...embaralhar(l.sinais).map(lembrar)];
  if (l.palavras) return embaralhar(l.palavras).slice(0, 4).map(palavra => ({ tipo: 'soletrar', palavra }));
  if (l.sequencia) return [0, 1, 2, 3].map(() => ({ tipo: 'sequencia', itens: sequenciaAleatoria(l.sequencia, l.soPalavras ? PALAVRAS_SINAL : TODOS) }));
  if (l.parecidas) return embaralhar(l.parecidas.flatMap(gr => [lembrar(sortear(gr)), escolha(sortear(gr), gr)]));
  if (l.relogio) return embaralhar(TODOS).slice(0, l.qtd || 8).map(lembrar);
  if (l.seuNome) return [{ tipo: 'nome' }, { tipo: 'soletrar', palavra: sortear(PALAVRAS) }, { tipo: 'nome' }];
  if (l.apresentar) return [{ tipo: 'apresentar' }, { tipo: 'sequencia', itens: ['OI', ...sequenciaAleatoria(2)] }, { tipo: 'apresentar' }];
  if (l.final) return embaralhar([...embaralhar(TODOS).slice(0, 10).map(lembrar), { tipo: 'soletrar', palavra: sortear(PALAVRAS.filter(p => p.length >= 6)) },
    { tipo: 'soletrar', palavra: sortear(PALAVRAS) }, { tipo: 'sequencia', itens: sequenciaAleatoria(4) }, { tipo: 'apresentar' }]);
  const lista = l.revisao, qtd = Math.min(10, lista.length);
  return embaralhar([...embaralhar(lista).slice(0, qtd).map(lembrar), ...embaralhar(lista).slice(0, 2).map(k => escolha(k)),
    ...(l.palavrasProva ? embaralhar(l.palavrasProva).slice(0, l.prova ? 2 : 1).map(palavra => ({ tipo: 'soletrar', palavra })) : [])]);
}

function licao(n, indice) {
  const nivel = NIVEIS[n], l = nivel.licoes[indice];
  const limite = l.relogio || l.limite || (l.final ? 10 : 0); // segundos por exercício (0 = sem tempo)
  const s = { fila: montarExercicios(l, n), feitos: 0, erros: 0, desistencias: 0, xp: 0, atual: null, travado: false, inicio: 0, viuDica: false, sol: null };
  s.total = s.fila.length;
  const botaoDica = !nivel.semDesenho;

  function comSoletrador(rotulo, itens, titulo, pontos) {
    s.sol = soletrador(rotulo, itens, { titulo, dicaApos: nivel.dicaApos === Infinity ? Infinity : 10, aoTerminar: () => acertou(pontos) });
    rodape('', `<span class="msg" id="msg">Um sinal de cada vez. Quando um fica verde, passe para o próximo.</span>${botaoDica ? '<button id="ver-dica">Me dá uma dica</button>' : ''}<button id="pular">Pular esta</button>`);
    $('#ver-dica')?.addEventListener('click', () => { s.viuDica = true; s.sol.mostrarDica(); });
    $('#pular').addEventListener('click', () => errou());
  }

  function proximo() {
    s.atual = s.fila.shift(); s.travado = false; s.inicio = performance.now(); s.viuDica = false; s.sol = null; reconhecedor.limpar();
    if (!s.atual) return terminar();
    progressoBarra(s.feitos / s.total, `${s.feitos} de ${s.total}`);
    const t = s.atual.tipo;
    if (t === 'soletrar') return comSoletrador(s.atual.palavra, letrasDe(s.atual.palavra), 'Soletre a palavra', 10 + 2 * letrasDe(s.atual.palavra).length);
    if (t === 'sequencia') return comSoletrador('Faça na ordem', s.atual.itens, `${s.atual.itens.length} sinais seguidos`, 20);
    if (t === 'nome' || t === 'apresentar') {
      if (!P.nome) return pedirNome();
      return t === 'nome'
        ? comSoletrador(P.nome, letrasDe(P.nome), 'Seu nome', 10 + 2 * letrasDe(P.nome).length)
        : comSoletrador(`OI, eu sou ${P.nome}${l.joia ? ', JOIA?' : ''}`, ['OI', ...letrasDe(P.nome), ...(l.joia ? ['JOIA'] : [])], 'Se apresente', 30);
    }
    const sinal = SINAL[s.atual.k], palavra = sinal.tipo === 'Palavra';
    if (t === 'escolha') {
      const outros = s.atual.grupo ? s.atual.grupo.filter(k => k !== sinal.chave).map(k => SINAL[k]) : [];
      const opcoes = embaralhar([sinal, ...outros, ...embaralhar(SINAIS.filter(x => x !== sinal && !outros.includes(x))).slice(0, 3 - outros.length)].slice(0, 4));
      $('#cartao').innerHTML = `<span class="etiqueta">Pergunta rápida</span><h2>Que sinal é este?</h2>${svgSinal(sinal)}
        <div class="opcoes">${opcoes.map(o => `<button data-op="${o.chave}">${o.texto}</button>`).join('')}</div>`;
      $$('[data-op]').forEach(b => b.addEventListener('click', () => {
        if (s.travado) return;
        b.classList.add(b.dataset.op === sinal.chave ? 'certa' : 'errada');
        $(`[data-op="${sinal.chave}"]`).classList.add('certa');
        b.dataset.op === sinal.chave ? acertou(10) : errou();
      }));
      rodape('', `<span class="msg">Essa é sem câmera: só clicar na resposta.</span>`);
      return;
    }
    const novo = t === 'aprender', nome = palavra ? 'a palavra' : 'a letra';
    $('#cartao').innerHTML = `${novo ? '<span class="etiqueta">Sinal novo</span>' : limite ? `<span class="etiqueta">⏱ ${limite} segundos</span>` : ''}
      <h2>${novo ? `Sua vez! Faça ${nome}` : limite ? 'Rápido!' : `Lembra ${palavra ? 'desta palavra' : 'desta letra'}?`}</h2>
      <div class="alvo ${palavra ? 'palavra' : ''}">${sinal.texto}</div>
      <div id="ajuda-sinal" ${novo ? '' : 'hidden'}>${svgSinal(sinal)}<p class="dica">${sinal.dica}</p></div>`;
    const texto = novo ? 'Faça o sinal e segure até o círculo verde fechar.' : limite ? `Você tem ${limite} segundos.` : botaoDica ? 'Tenta de memória. Se travar, peça uma dica.' : 'Agora é sem dica. Você consegue!';
    rodape('', `<span class="msg" id="msg">${texto}</span>${!novo && botaoDica && !limite ? '<button id="ver-dica">Me dá uma dica</button>' : ''}<button id="pular">Pular esta</button>`);
    $('#ver-dica')?.addEventListener('click', e => { s.viuDica = true; $('#ajuda-sinal').hidden = false; e.target.remove(); });
    $('#pular').addEventListener('click', () => errou());
  }

  function pedirNome() {
    $('#cartao').innerHTML = `<span class="etiqueta">Prazer!</span><h2>Como você se chama?</h2><p>Vou guardar só aqui no seu aparelho.</p>
      <form class="form-palavra" id="form-nome"><input id="campo-nome" aria-label="Seu primeiro nome" maxlength="12" placeholder="Seu primeiro nome" autocomplete="given-name"><button class="pri">Pronto</button></form>`;
    rodape('', `<span class="msg">Digite só o primeiro nome, sem espaço.</span>`);
    $('#campo-nome').focus();
    $('#form-nome').addEventListener('submit', e => {
      e.preventDefault(); const nome = limparPalavra($('#campo-nome').value);
      if (!nome) return;
      P.nome = nome; salvar(); s.fila.unshift(s.atual); proximo();
    });
  }

  function acertou(base) {
    s.travado = true; s.feitos++;
    const pts = s.viuDica ? Math.round(base / 2) : base; s.xp += pts; ganhar(pts);
    if (s.atual.k) { P.feitos[s.atual.k] = (P.feitos[s.atual.k] || 0) + 1; salvar(); }
    somAcerto(); progressoBarra(s.feitos / s.total, `${s.feitos} de ${s.total}`);
    rodape('acerto', `<span class="msg">${sortear(ELOGIOS)} +${pts} pontos</span><button class="pri" id="continuar">Continuar</button>`);
    $('#continuar').focus(); $('#continuar').addEventListener('click', proximo);
  }
  function errou(motivo) {
    s.travado = true; s.erros++;
    const tentativas = (s.atual.tentativas || 0) + 1, desistiu = tentativas >= MAX_TENTATIVAS;
    if (desistiu) { s.feitos++; s.desistencias++; progressoBarra(s.feitos / s.total, `${s.feitos} de ${s.total}`); }
    else s.fila.push({ ...s.atual, tentativas, tipo: s.atual.tipo === 'lembrar' && !nivel.semDesenho ? 'aprender' : s.atual.tipo }); // volta no fim
    somErro();
    if (s.atual.k) {
      const sinal = SINAL[s.atual.k];
      $('#cartao').innerHTML = `<span class="etiqueta">Era assim</span><div class="alvo">${sinal.texto}</div>${svgSinal(sinal)}<p class="dica">${sinal.dica}</p>`;
    }
    rodape('erro', `<span class="msg">${desistiu ? 'Vamos deixar esse para outro dia.' : motivo || sortear(ANIMO)}</span><button class="pri" id="continuar">Continuar</button>`);
    $('#continuar').focus(); $('#continuar').addEventListener('click', proximo);
  }
  function terminar() {
    if (l.prova && s.desistencias > 2) {
      atividade = null;
      $('#tela-fim').innerHTML = `<span class="etiqueta">Quase!</span><h1>${l.nome}</h1><p>Ficaram ${s.desistencias} exercícios sem fazer. Para passar na prova, deixe no máximo 2.</p>
        <div><button class="pri" id="fim-repetir">Tentar de novo</button> <button id="fim-voltar">Voltar para as lições</button></div>`;
      mostrarTela('fim');
      $('#fim-voltar').addEventListener('click', () => ir('inicio'));
      $('#fim-repetir').addEventListener('click', () => comecar(licao(n, indice)));
      return;
    }
    const estrelas = s.erros === 0 ? 3 : s.erros <= 2 ? 2 : 1, bonus = 5 * estrelas * (l.prova ? 2 : 1);
    ganhar(bonus);
    const abriuNivel = l.prova && !P.licoes[l.id] && NIVEIS[n + 1];
    P.licoes[l.id] = Math.max(P.licoes[l.id] || 0, estrelas); salvar();
    if (abriuNivel) nivelVisto = n + 1;
    atividade = null;
    const frase = l.final ? `Você terminou o último nível${P.nome ? ', ' + P.nome : ''}! Agora é praticar com pessoas surdas de verdade.`
      : abriuNivel ? `Nível ${n + 2} liberado: ${NIVEIS[n + 1].nome}!`
      : estrelas === 3 ? 'Sem nenhum erro. Que orgulho!' : estrelas === 2 ? 'Foi muito bem! Mais um treino e vira 3 estrelas.' : 'Lição feita! Repetir ajuda a fixar.';
    $('#tela-fim').innerHTML = `<span class="etiqueta">${l.prova ? 'Prova concluída' : 'Lição concluída'}</span><h1>${l.nome}</h1><p>${frase}</p>
      <div class="grande-estrelas pula">${'★'.repeat(estrelas)}${'☆'.repeat(3 - estrelas)}</div>
      <div class="resumo"><div><b>+${s.xp + bonus}</b>pontos</div><div><b>${s.erros}</b>${s.erros === 1 ? 'erro' : 'erros'}</div><div><b>🔥 ${P.ofensiva}</b>${P.ofensiva === 1 ? 'dia seguido' : 'dias seguidos'}</div></div>
      <div><button class="pri" id="fim-voltar">${abriuNivel ? 'Ir para o próximo nível' : 'Voltar para as lições'}</button> <button id="fim-repetir">Fazer de novo</button></div>`;
    mostrarTela('fim'); somAcerto();
    $('#fim-voltar').addEventListener('click', () => ir('inicio'));
    $('#fim-repetir').addEventListener('click', () => comecar(licao(n, indice)));
  }

  return {
    menu: 'inicio',
    segurar: nivel.segurar,
    iniciar: proximo,
    alvo: () => s.travado || !s.atual || s.atual.tipo === 'escolha' ? null : s.sol ? s.sol.alvo() : s.atual.k ?? null,
    quadro(est) {
      if (s.travado || !s.atual) return;
      if (s.sol) {
        if (l.limite && (performance.now() - s.inicio) / 1000 > l.limite) return errou('Acabou o tempo! Essa volta no fim.');
        if (l.limite) $('#msg').textContent = `⏱ ${Math.ceil(l.limite - (performance.now() - s.inicio) / 1000)} s para terminar`;
        return s.sol.quadro(est);
      }
      if (!s.atual.k || s.atual.tipo === 'escolha') return;
      if (est.chave === s.atual.k && est.progresso >= 1) return acertou(limite ? 15 : 10);
      const passou = (performance.now() - s.inicio) / 1000;
      if (limite) {
        if (passou > limite) return errou('Acabou o tempo! Esse volta no fim.');
        $('#msg').textContent = `⏱ ${Math.ceil(limite - passou)} s`;
      } else if (est.chave === s.atual.k && est.progresso > 0.3) $('#msg').textContent = 'Quase lá, segura mais um pouquinho…';
      if (!s.viuDica && s.atual.tipo === 'lembrar' && passou > nivel.dicaApos) {
        s.viuDica = true; $('#ajuda-sinal').hidden = false; $('#ver-dica')?.remove();
      }
    },
  };
}

/* ---------------- soletrar livre (inclusive o seu nome) ---------------- */
function soletrarLivre() {
  let sol = null, palavra = null;
  function nova(p) {
    palavra = p; reconhecedor.limpar();
    sol = soletrador(palavra, letrasDe(palavra), {
      titulo: 'Soletrar',
      extra: `<form class="form-palavra" id="form-palavra"><input id="minha-palavra" aria-label="Palavra para soletrar" maxlength="12" placeholder="Ou digite uma palavra (seu nome!)" autocomplete="off"><button>Usar</button></form>`,
      aoPintar: () => $('#form-palavra').addEventListener('submit', e => {
        e.preventDefault(); const p2 = limparPalavra($('#minha-palavra').value);
        if (p2) { $('#minha-palavra').value = ''; nova(p2); }
      }),
      aoTerminar: () => {
        ganhar(2 * letrasDe(palavra).length); somAcerto();
        rodape('acerto', `<span class="msg">Você soletrou ${palavra}! +${2 * letrasDe(palavra).length} pontos</span><button class="pri" id="outra">Outra palavra</button>`);
        $('#outra').addEventListener('click', () => nova(sortear(PALAVRAS.filter(x => x !== palavra))));
      },
    });
    rodape('', `<span class="msg">Uma letra de cada vez. Dica: comece pelo seu nome!</span><button id="ver-dica">Me dá uma dica</button><button id="trocar">Outra palavra</button>`);
    $('#ver-dica').addEventListener('click', () => sol.mostrarDica());
    $('#trocar').addEventListener('click', () => nova(sortear(PALAVRAS.filter(x => x !== palavra))));
  }
  return {
    menu: 'soletrar',
    iniciar() { progressoBarra(0, ''); nova(sortear(PALAVRAS)); },
    alvo: () => sol?.alvo(),
    quadro: est => sol?.quadro(est),
  };
}

/* ---------------- treino livre ---------------- */
function treinoLivre(foco = null) {
  const feitosAgora = new Set();
  let mostrado, ultimoMarcado = null;
  function cartao(chave) {
    const s = SINAL[foco || chave];
    $('#cartao').innerHTML = `<span class="etiqueta">${foco ? 'Treinando um sinal' : 'Treino livre'}</span>
      ${s ? `<div class="alvo ${s.tipo === 'Palavra' ? 'palavra' : ''}">${s.texto}</div>${svgSinal(s)}<p class="dica">${s.dica}</p>`
        : '<h2>Faça qualquer sinal</h2><p>Mostre um sinal para a câmera e veja o que eu entendo.</p>'}
      <div class="chips">${SINAIS.map(x => `<span data-chip="${x.chave}" class="${feitosAgora.has(x.chave) ? 'on' : ''}">${nomeCurto(x.chave)}</span>`).join('')}</div>`;
  }
  return {
    menu: 'treino',
    iniciar() {
      progressoBarra(0, ''); mostrado = undefined; cartao(null);
      rodape('', `<span class="msg">${foco ? 'Segure o sinal até o círculo fechar.' : 'Os sinais que você acertar ficam verdes ali embaixo.'}</span>${foco ? '<button id="tirar-foco">Treinar todos</button>' : ''}`);
      $('#tirar-foco')?.addEventListener('click', () => comecar(treinoLivre()));
    },
    alvo: () => foco || reconhecedor.atual,
    quadro(est) {
      if (!foco && est.chave !== mostrado && est.chave) { mostrado = est.chave; cartao(est.chave); }
      if (est.chave && est.progresso >= 1 && ultimoMarcado !== est.chave && (!foco || est.chave === foco)) {
        ultimoMarcado = est.chave; feitosAgora.add(est.chave); P.feitos[est.chave] = (P.feitos[est.chave] || 0) + 1; salvar();
        $(`[data-chip="${est.chave}"]`)?.classList.add('on'); somAcerto();
        rodape('acerto', `<span class="msg">${SINAL[est.chave].texto}: ${sortear(ELOGIOS).toLowerCase()}</span>`);
      }
      if (!est.chave) ultimoMarcado = null;
    },
  };
}

/* ---------------- desafio de 1 minuto ---------------- */
function relampago() {
  const s = { fim: 0, pontos: 0, alvo: null, rodando: false };
  function proximoSinal() {
    let k; do k = sortear(SINAIS).chave; while (k === s.alvo);
    s.alvo = k; reconhecedor.limpar();
    const sinal = SINAL[k];
    $('#cartao').innerHTML = `<span class="etiqueta">Rápido!</span><div class="relogio" id="relogio"></div>
      <div class="alvo ${sinal.tipo === 'Palavra' ? 'palavra' : ''} pula">${sinal.texto}</div><p>Acertos: <b>${s.pontos}</b> · Seu recorde: ${P.recorde}</p>`;
  }
  function inicio() {
    s.rodando = false; s.alvo = null;
    $('#cartao').innerHTML = `<span class="etiqueta">Desafio de 1 minuto</span><h2>Quantos sinais você faz em 60 segundos?</h2>
      <p>Vai aparecer uma letra ou palavra. Fez, apareceu outra. Cada acerto vale 2 pontos.</p><p>Seu recorde: <b>${P.recorde}</b></p>
      <button class="pri" id="valendo">Começar</button>`;
    rodape('', `<span class="msg">Prepare a mão e respire fundo.</span>`);
    progressoBarra(0, '');
    $('#valendo').addEventListener('click', () => {
      Object.assign(s, { fim: performance.now() + 60000, pontos: 0, rodando: true }); proximoSinal();
      rodape('', `<span class="msg">Valendo!</span><button id="pular">Pular</button>`);
      $('#pular').addEventListener('click', proximoSinal);
    });
  }
  return {
    menu: 'relampago',
    iniciar: inicio,
    alvo: () => s.rodando ? s.alvo : null,
    quadro(est) {
      if (!s.rodando) return;
      const resta = Math.max(0, s.fim - performance.now());
      $('#relogio').textContent = Math.ceil(resta / 1000) + ' s'; progressoBarra(1 - resta / 60000, '');
      if (est.chave === s.alvo && est.progresso >= 0.6) { s.pontos++; ganhar(2); somAcerto(); proximoSinal(); }
      if (resta <= 0) {
        s.rodando = false; const novo = s.pontos > P.recorde; P.recorde = Math.max(P.recorde, s.pontos); salvar();
        $('#cartao').innerHTML = `<span class="etiqueta">Acabou o tempo</span><div class="alvo pula">${s.pontos}</div><p>${novo ? '🏆 Recorde novo!' : `Seu recorde: ${P.recorde}`}</p><button class="pri" id="de-novo">Jogar de novo</button>`;
        rodape('acerto', `<span class="msg">Você fez ${s.pontos} ${s.pontos === 1 ? 'sinal' : 'sinais'} em 1 minuto.</span>`);
        $('#de-novo').addEventListener('click', inicio);
      }
    },
  };
}

/* ---------------- começo ---------------- */
placar();
ir('inicio');
window.sinalizai = { P, simulador, SINAIS }; // usado nos testes automáticos
