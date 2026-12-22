import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import Popup from './Popup.jsx';
import Selecao from './Selecao.jsx';
import GuiaMedida from './GuiaMedida.jsx';
import { Grafico, Numeros, Projecao } from './Grafico.jsx';
import { hoje, numero } from './calculos';

const PARTES = ['Braço', 'Peito', 'Cintura', 'Quadril', 'Coxa', 'Panturrilha'];
const cm = (v) => `${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} cm`;

export default function Medidas({ medidas, metas, onMedida, onConfig }) {
  const [parte, setParte] = useState('Braço');
  const [popup, setPopup] = useState(null); // 'medida' | 'meta'
  const pontos = medidas.filter((m) => m[parte] > 0).map((m) => ({ data: m.data, valor: m[parte] })).sort((a, b) => a.data.localeCompare(b.data));

  return (
    <section className="card">
      <h2>Medidas do corpo</h2>
      <Selecao titulo="Medida" opcoes={PARTES} valor={parte} onEscolher={setParte} />
      <GuiaMedida parte={parte} />
      <Numeros pontos={pontos} formato={cm} />
      <Grafico pontos={pontos} cor="#F59E0B" formato={cm} />
      <button className="suave" onClick={() => setPopup('medida')}><Plus size={15} /> Anotar medida de hoje</button>
      <button className="campo" onClick={() => setPopup('meta')}>
        <span>Meta de {parte.toLowerCase()}</span>
        <strong>{metas[parte] ? cm(metas[parte]) : 'Definir'} <Pencil size={14} /></strong>
      </button>
      <Projecao pontos={pontos} meta={metas[parte]} formato={cm} />

      {popup === 'medida' && <Popup numerico titulo={`${parte} hoje (cm)`} onFechar={() => setPopup(null)} onOk={(v) => numero(v) > 0 && onMedida({ data: hoje(), [parte]: numero(v) })} />}
      {popup === 'meta' && <Popup numerico titulo={`Meta de ${parte.toLowerCase()} (cm)`} inicial={metas[parte] || ''} onFechar={() => setPopup(null)} onOk={(v) => onConfig({ metasMedidas: { ...metas, [parte]: numero(v) } })} />}
    </section>
  );
}
