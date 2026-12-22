// Ilustração própria do corpo (frente e costas), destacando os músculos do treino.
// Cada forma é desenhada só no lado esquerdo e espelhada para o direito.
export const CORPO = [
  'M50 29 L39 31 Q28 33 26 44 L31 64 Q34 84 32 108 L50 113 Z', // tronco
  'M28 40 Q19 45 18 58 L16 77 L23 79 L29 62 Q32 50 31 43 Z', // braço
  'M16 76 L12 98 L11 113 L18 114 L21 98 L23 78 Z', // antebraço
  'M32 106 Q29 130 34 154 L35 164 Q32 178 37 194 L38 209 L45 209 L45 192 Q49 178 46 164 L50 112 Z', // perna
];

const FRENTE = [
  ['Ombro', 'M37 33 Q27 34 25 45 L25 52 Q33 50 38 40 Z'],
  ['Peito', 'M49 39 L39 39 Q32 44 31 53 Q37 62 49 58 Z'],
  ['Bíceps', 'M25 53 Q19 59 19 69 Q21 75 25 72 Q30 63 30 52 Z'],
  ['Abdômen', 'M49 62 L42 63 Q39 82 43 98 L49 104 Z'],
  ['Perna', 'M34 112 Q31 133 37 155 L45 155 Q49 135 48 116 Z'],
  ['Perna', 'M36 169 Q35 182 39 195 L43 195 Q46 182 44 169 Z'],
];

const COSTAS = [
  ['Ombro', 'M37 33 Q27 34 25 45 L25 52 Q33 50 38 40 Z'],
  ['Costas', 'M49 33 L40 35 Q33 41 32 49 Q33 68 42 83 L49 90 Z'],
  ['Tríceps', 'M24 52 Q18 61 18 73 L23 75 Q30 65 30 52 Z'],
  ['Perna', 'M49 96 L36 97 Q31 109 37 117 Q44 120 49 114 Z'], // glúteo
  ['Perna', 'M34 121 Q32 139 37 156 L45 156 Q49 139 48 120 Z'],
  ['Perna', 'M36 166 Q33 179 39 194 L43 194 Q48 180 45 166 Z'],
];

function Figura({ rotulo, musculos, ativos }) {
  const metade = (
    <>
      {CORPO.map((d) => <path key={d} d={d} className="pele" />)}
      {musculos.map(([grupo, d]) => <path key={d} d={d} className={ativos.includes(grupo) ? 'musculo ativo' : 'musculo'} />)}
    </>
  );
  return (
    <figure>
      <svg viewBox="0 0 100 220" aria-hidden="true">
        <circle cx="50" cy="15" r="11" className="pele" />
        <rect x="45" y="23" width="10" height="9" className="pele" />
        {metade}
        <g transform="translate(100 0) scale(-1 1)">{metade}</g>
      </svg>
      <figcaption>{rotulo}</figcaption>
    </figure>
  );
}

export default function Musculos({ tipos }) {
  return (
    <div className="card musculos" role="img" aria-label={`Músculos trabalhados: ${tipos.join(', ')}`}>
      <Figura rotulo="Frente" musculos={FRENTE} ativos={tipos} />
      <Figura rotulo="Costas" musculos={COSTAS} ativos={tipos} />
    </div>
  );
}
