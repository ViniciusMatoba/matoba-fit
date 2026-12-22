import { CORPO } from './Musculos.jsx';

// Onde passar a fita: altura e largura no desenho (viewBox 100 x 220) e como fazer.
const GUIA = {
  'Braço': { cx: 23.5, cy: 60, rx: 8, texto: 'No meio do braço, entre o ombro e o cotovelo, no ponto mais grosso. Braço solto ao lado do corpo.' },
  Peito: { cx: 50, cy: 50, rx: 23, texto: 'Na altura dos mamilos, passando a fita pelas costas. Solte o ar e deixe os braços relaxados.' },
  Cintura: { cx: 50, cy: 84, rx: 18, texto: 'No ponto mais fino do tronco, em geral um pouco acima do umbigo. Não encolha a barriga.' },
  Quadril: { cx: 50, cy: 106, rx: 19, texto: 'Na parte mais larga do bumbum, em pé e com os pés juntos.' },
  Coxa: { cx: 41, cy: 121, rx: 11, texto: 'No ponto mais grosso, logo abaixo do bumbum. Em pé, com o peso nas duas pernas.' },
  Panturrilha: { cx: 41, cy: 173, rx: 9, texto: 'Na parte mais grossa da batata da perna. Em pé, com o peso nas duas pernas.' },
};

export default function GuiaMedida({ parte }) {
  const { cx, cy, rx, texto } = GUIA[parte];
  const volta = (lado) => `M${cx - rx} ${cy} A${rx} 3.5 0 0 ${lado} ${cx + rx} ${cy}`;
  const metade = CORPO.map((d) => <path key={d} d={d} className="pele" />);

  return (
    <div className="guia">
      <svg viewBox="0 0 100 220" role="img" aria-label={`Onde medir: ${parte}`}>
        <circle cx="50" cy="15" r="11" className="pele" />
        <rect x="45" y="23" width="10" height="9" className="pele" />
        {metade}
        <g transform="translate(100 0) scale(-1 1)">{metade}</g>
        <path d={volta(1)} className="fita atras" />
        <path d={volta(0)} className="fita" />
      </svg>
      <div>
        <strong>Onde medir</strong>
        <p>{texto}</p>
        <p className="fraco">Fita justa, sem apertar, e reta. Meça sempre do mesmo lado, no mesmo horário e antes do treino.</p>
      </div>
    </div>
  );
}
