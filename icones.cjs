// Gera os ícones (halter branco sobre roxo), sem dependências. Rodar: node icones.cjs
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
// Retângulos em fração do lado: [x, y, largura, altura]
const halter = [[0.34, 0.47, 0.32, 0.06], [0.27, 0.33, 0.08, 0.34], [0.65, 0.33, 0.08, 0.34], [0.20, 0.40, 0.06, 0.20], [0.74, 0.40, 0.06, 0.20]];
for (const lado of [180, 192, 512]) {
  const linhas = Buffer.alloc(lado * (lado * 3 + 1));
  for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) {
    const fx = (x + 0.5) / lado, fy = (y + 0.5) / lado;
    const branco = halter.some(([a, b, l, h]) => fx >= a && fx < a + l && fy >= b && fy < b + h);
    linhas.set(branco ? [255, 255, 255] : [99, 102, 241], y * (lado * 3 + 1) + 1 + x * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(lado, 0); ihdr.writeUInt32BE(lado, 4); ihdr[8] = 8; ihdr[9] = 2;
  fs.writeFileSync(`public/icon-${lado}.png`, Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', ihdr), bloco('IDAT', zlib.deflateSync(linhas)), bloco('IEND', Buffer.alloc(0)),
  ]));
}
