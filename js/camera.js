// Fonte das mãos: webcam (MediaPipe Hand Landmarker) ou simulador (mão sintética).
// As duas entregam a mesma coisa: os 21 pontos da mão em pixels.

import { gerarPontos, POSES, movimentoSimulado, poseSimulada } from './libras.js';

const VERSAO = '1.3.0';
const WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSAO}/wasm`;
const MODELO = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export class Camera {
  constructor(video) { this.video = video; this.detector = null; this.ultimoTempo = -1; this.ultimo = null; this.vez = 0; this.carregando = null; }

  // Devolve false se desligaram a câmera (ou pediram outra vez) enquanto ela ainda carregava
  async iniciar() {
    const vez = ++this.vez;
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Este navegador não deixa usar a câmera.');
    const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false });
    if (vez !== this.vez) { stream.getTracks().forEach(t => t.stop()); return false; }
    this.video.srcObject = stream;
    try {
      await this.video.play();
      await (this.carregando ||= this.carregar().catch(e => { e.daInternet = true; throw e; }));
    }
    catch (e) {
      this.carregando = null;
      if (vez !== this.vez) return false;
      throw e;
    }
    return vez === this.vez;
  }

  async carregar() {
    const { FilesetResolver, HandLandmarker } = await import(`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSAO}/vision_bundle.mjs`);
    const vision = await FilesetResolver.forVisionTasks(WASM);
    const opcoes = delegate => ({ baseOptions: { modelAssetPath: MODELO, delegate }, runningMode: 'VIDEO', numHands: 1 });
    try { this.detector = await HandLandmarker.createFromOptions(vision, opcoes('GPU')); }
    catch { this.detector = await HandLandmarker.createFromOptions(vision, opcoes('CPU')); }
  }

  parar() { this.vez++; this.ultimo = null; this.video.srcObject?.getTracks().forEach(t => t.stop()); this.video.srcObject = null; }

  get largura() { return this.video.videoWidth || 640; }
  get altura() { return this.video.videoHeight || 480; }

  // Devolve os pontos em pixels da imagem (sem espelhar) ou null
  ler() {
    const v = this.video;
    if (!this.detector || v.readyState < 2) return this.ultimo;
    if (v.currentTime === this.ultimoTempo) return this.ultimo;
    this.ultimoTempo = v.currentTime;
    const r = this.detector.detectForVideo(v, performance.now());
    const lm = r.landmarks?.[0];
    this.ultimo = lm ? lm.map(p => [p.x * this.largura, p.y * this.altura]) : null;
    return this.ultimo;
  }
}

// Simulador: escolha um sinal e ele gera uma mão tremendo um pouquinho, como uma mão de verdade.
export class Simulador {
  constructor() { this.sinal = null; this.largura = 640; this.altura = 480; this.t0 = performance.now(); }
  async iniciar() {}
  parar() { this.sinal = null; }
  ler() {
    if (!this.sinal || !POSES[this.sinal]) return null;
    const t = (performance.now() - this.t0) / 1000;
    // pontos no referencial da câmera (não espelhado): mão direita aparece com o polegar à esquerda
    const [dx, dy, balanco = 0] = movimentoSimulado(this.sinal, t), escala = 110, pose = poseSimulada(this.sinal, t);
    const giro = POSES[this.sinal].rotacao || 0; // mão virada para baixo fica no alto da tela
    return gerarPontos(pose, { giro: balanco,
      pulso: [this.largura / 2, giro === 180 ? 90 : giro ? this.altura / 2 + 20 : this.altura - 60], escala, ruido: 0.006,
      rotacao: 4 * Math.sin(t * 1.3), espelhar: true, dx: dx * escala, dy: dy * escala,
    });
  }
}
