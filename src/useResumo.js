import { useEffect, useRef } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { montarResumo } from './resumo';
import { hoje } from './calculos';

// Grava o resumo do painel quando os dados mudam. Uma falha aqui nunca atrapalha o app.
export function useResumo(uid, dados, carregando) {
  const gravado = useRef('');
  const texto = uid === 'local' || carregando ? '' : JSON.stringify(montarResumo(dados, hoje()));

  useEffect(() => {
    if (!texto || texto === gravado.current) return undefined;
    const espera = setTimeout(() => {
      setDoc(doc(db, 'painel', uid, 'apps', 'fit'), { ...JSON.parse(texto), atualizadoEm: new Date().toISOString() })
        .then(() => { gravado.current = texto; })
        .catch((e) => console.warn('[resumo]', e.code || e.message));
    }, 2000);
    return () => clearTimeout(espera);
  }, [uid, texto]);
}
