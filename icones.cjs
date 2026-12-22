// Gera os ícones no estilo neon do Matoba Finanças, sem dependências. Rodar: node icones.cjs
const fs = require('fs');
const zlib = require('zlib');
const tabela = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = tabela[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const bloco = (tipo, dados) => {
  const corpo = Buffer.concat([Buffer.from(tipo), dados]);
  const out = Buffer.alloc(corpo.length + 8);
  out.writeUInt32BE(dados.length, 0); corpo.copy(out, 4); out.writeUInt32BE(crc(corpo), corpo.length + 4);
  return out;
};

// Formas como "distância até a borda" (negativa por dentro), em coordenadas de 1024.
const caixa = (cx, cy, w, h, r) => (x, y) => {
  const dx = Math.abs(x - cx) - w / 2 + r, dy = Math.abs(y - cy) - h / 2 + r;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
};
const traco = (ax, ay, bx, by, r) => (x, y) => {
  const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
  return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) - r;
};
const poligono = (p) => (x, y) => {
  let d = Infinity, dentro = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, ay] = p[j], [bx, by] = p[i];
    d = Math.min(d, traco(ax, ay, bx, by, 0)(x, y));
    if ((ay > y) !== (by > y) && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) dentro = !dentro;
  }
  return dentro ? -d : d;
};
const unir = (...formas) => (x, y) => Math.min(...formas.map((f) => f(x, y)));

const mistura = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const limitar = (v) => Math.max(0, Math.min(1, v));
// Degradê do Finanças: lilás embaixo à esquerda, azul no meio, ciano no alto à direita.
const cor = (x, y) => {
  const t = limitar(((x - 340) + (700 - y)) / 750);
  return t < 0.5 ? mistura([200, 75, 255], [105, 125, 255], t * 2) : mistura([105, 125, 255], [70, 225, 255], t * 2 - 1);
};

// "camadas": a da frente abre um espaço nas de trás, como no ícone do Finanças.
function desenhar(camadas, lado) {
  const escala = 1024 / lado;
  const linhas = Buffer.alloc(lado * (lado * 3 + 1));
  const fundo = caixa(512, 512, 640, 640, 130);
  for (let py = 0; py < lado; py++) for (let px = 0; px < lado; px++) {
    const x = (px + 0.5) * escala, y = (py + 0.5) * escala;
    let c = [10, 17, 36];
    c = mistura(c, mistura([17, 27, 58], [3, 9, 27], limitar((y - 192) / 640)), limitar(0.5 - fundo(x, y) / escala));
    let linha = 0, brilho = 0, corte = 1;
    for (let i = camadas.length - 1; i >= 0; i--) {
      const d = camadas[i](x, y);
      const borda = Math.abs(d);
      linha = Math.max(linha, corte * limitar((8.5 - borda) / escala + 0.5));
      brilho = Math.max(brilho, corte * (0.6 * Math.exp(-borda / 11) + 0.28 * Math.exp(-borda / 38)));
      corte *= limitar((d - 22) / escala + 0.5);
    }
    const neon = cor(x, y);
    c = mistura(c, neon, limitar(brilho));
    c = mistura(c, mistura(neon, [255, 255, 255], 0.35), linha);
    linhas.set(c.map(Math.round), py * (lado * 3 + 1) + 1 + px * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(lado, 0); ihdr.writeUInt32BE(lado, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', ihdr), bloco('IDAT', zlib.deflateSync(linhas, { level: 9 })), bloco('IEND', Buffer.alloc(0)),
  ]);
}

// Halter com a seta de evolução passando por cima.
const halter = unir(
  caixa(512, 612, 300, 52, 20),
  caixa(357, 612, 74, 236, 34), caixa(667, 612, 74, 236, 34),
  caixa(283, 612, 62, 150, 28), caixa(741, 612, 62, 150, 28),
);
const seta = unir(
  traco(292, 580, 438, 434, 24), traco(438, 434, 528, 496, 24), traco(528, 496, 680, 344, 24),
  poligono([[628, 292], [748, 276], [732, 396]]),
);

module.exports = { desenhar, caixa, traco, poligono, unir };
if (require.main === module) {
  for (const lado of [180, 192, 512]) fs.writeFileSync(`public/neon-${lado}.png`, desenhar([halter, seta], lado));
}
