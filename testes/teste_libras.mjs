// Teste automático do reconhecimento (sem câmera): node testes/teste_libras.mjs
import { SINAIS, extrair, classificar, gerarPontos, Reconhecedor, movimentoSimulado, poseSimulada } from '../js/libras.js';
const COM_MOVIMENTO = ['OI', 'SIM', 'NAO', 'Z', 'J', 'CEDILHA', 'TCHAU', 'VEM', 'BRINCAR', 'AVIAO', 'MAIS_OU_MENOS'];

let semente = 7;
const aleatorio = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
const TENTATIVAS = 300;
let falhou = false;

console.log('1) Cada sinal, mão reta e sem ruído (mão direita e esquerda)');
for (const { chave } of SINAIS) {
  if (COM_MOVIMENTO.includes(chave)) continue;
  for (const espelhar of [false, true]) {
    const lido = classificar(extrair(gerarPontos(chave, { espelhar })));
    if (lido !== chave) falhou = true;
    console.log(`   ${lido === chave ? 'ok ' : 'ERRO'} ${chave.padEnd(7)} ${espelhar ? 'esq' : 'dir'} -> ${lido}`);
  }
}

console.log(`2) Robustez: ${TENTATIVAS} mãos por sinal (rotação ±25°, ruído, tamanhos diferentes)`);
for (const { chave } of SINAIS) {
  if (COM_MOVIMENTO.includes(chave)) continue;
  let certos = 0; const erros = {};
  for (let n = 0; n < TENTATIVAS; n++) {
    const lido = classificar(extrair(gerarPontos(chave, {
      rotacao: (aleatorio() - 0.5) * 50, ruido: 0.012, escala: 90 + aleatorio() * 120,
      espelhar: aleatorio() < 0.5, aleatorio,
    })));
    if (lido === chave) certos++; else erros[lido] = (erros[lido] || 0) + 1;
  }
  const taxa = certos / TENTATIVAS;
  if (taxa < 0.9) falhou = true;
  console.log(`   ${taxa >= 0.9 ? 'ok ' : 'ERRO'} ${chave.padEnd(7)} ${(taxa * 100).toFixed(1)}%  ${JSON.stringify(erros)}`);
}

console.log('3) Sinais com movimento (2,5 s de mão se mexendo, com ruído)');
for (const chave of COM_MOVIMENTO) {
  let certos = 0;
  for (let n = 0; n < 20; n++) {
    const r = new Reconhecedor({ segurar: 0.8 }), fase = aleatorio() * 3; let pegou = false;
    for (let t = 0; t < 2.5; t += 1 / 30) {
      const [dx, dy, giro = 0] = movimentoSimulado(chave, t + fase);
      const e = r.atualizar(gerarPontos(poseSimulada(chave, t + fase), { giro, dx: dx * 150, dy: dy * 150, ruido: 0.01, rotacao: (aleatorio() - 0.5) * 6, espelhar: n % 2 === 1, aleatorio }), t);
      if (e.chave === chave && e.progresso >= 1) pegou = true;
    }
    if (pegou) certos++;
  }
  if (certos < 18) falhou = true;
  console.log(`   ${certos >= 18 ? 'ok ' : 'ERRO'} ${chave.padEnd(7)} ${certos}/20`);
}

console.log('4) Mão parada não pode virar sinal com movimento');
for (const [base, movel] of [['I', 'J'], ['S', 'SIM'], ['C', 'CEDILHA'], ['B', 'OI'], ['L', null], ['Y', 'BRINCAR'], ['TE_AMO', 'AVIAO'], ['X', 'VEM'], ['H', 'MAIS_OU_MENOS']]) {
  const r = new Reconhecedor({ segurar: 0.8 }); const vistos = new Set();
  for (let t = 0; t < 2.5; t += 1 / 30) vistos.add(r.atualizar(gerarPontos(base, { ruido: 0.012, aleatorio }), t).chave);
  const ok = (!movel || !vistos.has(movel)) && vistos.has(base); if (!ok) falhou = true;
  console.log(`   ${ok ? 'ok ' : 'ERRO'} ${base} parado -> ${[...vistos].join(', ')}`);
}
{
  const r = new Reconhecedor(); let vistos = new Set();
  for (let t = 0; t < 2.5; t += 1 / 30) vistos.add(r.atualizar(gerarPontos('NAO', { ruido: 0.012, aleatorio }), t).chave);
  const ok = !vistos.has('NAO') && !vistos.has('Z'); if (!ok) falhou = true;
  console.log(`   ${ok ? 'ok ' : 'ERRO'} indicador parado (sem mexer) -> ${[...vistos].join(', ')}`);
  const ok3 = new Reconhecedor().atualizar(null, 0).chave === null; if (!ok3) falhou = true;
  console.log(`   ${ok3 ? 'ok ' : 'ERRO'} sem mão -> nada`);
}

console.log(falhou ? '\nFALHOU' : '\nTUDO CERTO');
process.exit(falhou ? 1 : 0);
