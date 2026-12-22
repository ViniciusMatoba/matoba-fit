import { useEffect, useState } from 'react';
import { arrayUnion, collection, deleteDoc, doc, onSnapshot, setDoc, writeBatch } from 'firebase/firestore';
import { db } from './firebase';
import { carregar, salvar, semExemplos } from './dados';
import { comSeries, renomearNaLista } from './calculos';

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
      // Um treino editado mantém o mesmo id e substitui o anterior.
      treinos: [...dados.treinos.filter((x) => x.id !== t.id), t],
      academias: t.academia && !dados.academias.includes(t.academia) && !dados.treinos.some((x) => x.id === t.id) ? [...dados.academias, t.academia] : dados.academias,
    }),
    excluirTreino: (id) => gravar({ ...dados, treinos: dados.treinos.filter((t) => t.id !== id) }),
    anotarPeso: (p) => gravar({ ...dados, pesos: [...dados.pesos.filter((x) => x.data !== p.data), p] }),
    anotarMedida: (m) => gravar({
      ...dados,
      medidas: [...dados.medidas.filter((x) => x.data !== m.data), { ...dados.medidas.find((x) => x.data === m.data), ...m }],
    }),
    mudarConfig: (parte) => gravar({ ...dados, ...parte }),
    apagarExemplos: () => gravar(semExemplos(dados)),
    renomearAcademia: (antigo, novo) => gravar({
      ...dados,
      academias: renomearNaLista(dados.academias, antigo, novo),
      treinos: dados.treinos.map((t) => (t.academia === antigo ? { ...t, academia: novo } : t)),
    }),
    // Os treinos já feitos continuam mostrando o nome da academia.
    excluirAcademia: (nome) => gravar({ ...dados, academias: dados.academias.filter((a) => a !== nome) }),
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
  const [medidas, setMedidas] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const falha = (e) => setErro(semPermissao(e));
    const paradas = [
      onSnapshot(collection(db, 'fit', uid, 'treinos'), (s) => setTreinos(s.docs.map((d) => {
        const t = d.data();
        return { ...t, id: d.id, exercicios: (t.exercicios || []).map(comSeries) };
      })), falha),
      onSnapshot(collection(db, 'fit', uid, 'pesos'), (s) => setPesos(s.docs.map((d) => d.data())), falha),
      onSnapshot(collection(db, 'fit', uid, 'medidas'), (s) => setMedidas(s.docs.map((d) => d.data())), falha),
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
      medidas: medidas || [],
      metasMedidas: ajustes?.metasMedidas || {},
      fichas: ajustes?.fichas || [],
      metaSemanal: ajustes?.metaSemanal || 0,
    },
    erro,
    carregando: !treinos || !pesos || !ajustes || !medidas,
    salvarTreino: ({ id, ...t }) => {
      const editado = (treinos || []).some((x) => x.id === id);
      gravar(setDoc(doc(db, 'fit', uid, 'treinos', id), t));
      // Editar um treino antigo não traz de volta uma academia excluída.
      if (t.academia && !editado) mudarConfig({ academias: arrayUnion(t.academia) });
    },
    excluirTreino: (id) => gravar(deleteDoc(doc(db, 'fit', uid, 'treinos', id))),
    anotarPeso: (p) => gravar(setDoc(doc(db, 'fit', uid, 'pesos', p.data), p)),
    // merge: cada medida do dia entra sem apagar as outras.
    anotarMedida: (m) => gravar(setDoc(doc(db, 'fit', uid, 'medidas', m.data), m, { merge: true })),
    mudarConfig,
    renomearAcademia: (antigo, novo) => {
      mudarConfig({ academias: renomearNaLista(ajustes?.academias || [], antigo, novo) });
      // O banco aceita no máximo 500 gravações por lote.
      const doLocal = (treinos || []).filter((t) => t.academia === antigo);
      for (let i = 0; i < doLocal.length; i += 400) {
        const lote = writeBatch(db);
        doLocal.slice(i, i + 400).forEach((t) => lote.update(doc(db, 'fit', uid, 'treinos', t.id), { academia: novo }));
        gravar(lote.commit());
      }
    },
    excluirAcademia: (nome) => mudarConfig({ academias: (ajustes?.academias || []).filter((a) => a !== nome) }),
  };
}
