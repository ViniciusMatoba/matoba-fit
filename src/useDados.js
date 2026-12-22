import { useEffect, useState } from 'react';
import { arrayUnion, collection, deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { carregar, salvar, semExemplos } from './dados';
import { comSeries } from './calculos';

// Dados só neste navegador (protótipo).
export function useDadosLocais() {
  const [dados, setDados] = useState(carregar);
  const [erro, setErro] = useState('');
  const gravar = (novo) => {
    setDados(novo);
    setErro(salvar(novo) ? '' : 'Este navegador não deixou salvar. Os registros serão perdidos ao fechar.');
  };

  return {
    dados,
    erro,
    carregando: false,
    salvarTreino: (t) => gravar({
      ...dados,
      treinos: [...dados.treinos, t],
      academias: t.academia && !dados.academias.includes(t.academia) ? [...dados.academias, t.academia] : dados.academias,
    }),
    excluirTreino: (id) => gravar({ ...dados, treinos: dados.treinos.filter((t) => t.id !== id) }),
    anotarPeso: (p) => gravar({ ...dados, pesos: [...dados.pesos.filter((x) => x.data !== p.data), p] }),
    mudarConfig: (parte) => gravar({ ...dados, ...parte }),
    apagarExemplos: () => gravar(semExemplos(dados)),
  };
}

const semPermissao = (e) => (e.code === 'permission-denied'
  ? 'O banco de dados ainda não liberou o acesso do Matoba Fit para esta conta.'
  : 'Não foi possível acessar o banco de dados. Tente de novo em instantes.');

// Dados na conta: fit/{uid} (ajustes), fit/{uid}/treinos e fit/{uid}/pesos.
export function useDadosNuvem(uid) {
  const [treinos, setTreinos] = useState(null);
  const [pesos, setPesos] = useState(null);
  const [ajustes, setAjustes] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const falha = (e) => setErro(semPermissao(e));
    const paradas = [
      onSnapshot(collection(db, 'fit', uid, 'treinos'), (s) => setTreinos(s.docs.map((d) => {
        const t = d.data();
        return { ...t, id: d.id, exercicios: (t.exercicios || []).map(comSeries) };
      })), falha),
      onSnapshot(collection(db, 'fit', uid, 'pesos'), (s) => setPesos(s.docs.map((d) => d.data())), falha),
      onSnapshot(doc(db, 'fit', uid), (s) => setAjustes(s.data() || {}), falha),
    ];
    return () => paradas.forEach((parar) => parar());
  }, [uid]);

  // Sem await: sem sinal, a gravação fica no aparelho e sobe quando a conexão voltar.
  const gravar = (promessa) => promessa.catch((e) => setErro(semPermissao(e)));
  const mudarConfig = (parte) => gravar(setDoc(doc(db, 'fit', uid), parte, { merge: true }));

  return {
    dados: {
      treinos: treinos || [],
      pesos: pesos || [],
      academias: ajustes?.academias || [],
      metas: ajustes?.metas || {},
      metaPeso: ajustes?.metaPeso || 0,
    },
    erro,
    carregando: !treinos || !pesos || !ajustes,
    salvarTreino: ({ id, ...t }) => {
      gravar(setDoc(doc(db, 'fit', uid, 'treinos', id), t));
      if (t.academia) mudarConfig({ academias: arrayUnion(t.academia) });
    },
    excluirTreino: (id) => gravar(deleteDoc(doc(db, 'fit', uid, 'treinos', id))),
    anotarPeso: (p) => gravar(setDoc(doc(db, 'fit', uid, 'pesos', p.data), p)),
    mudarConfig,
  };
}
