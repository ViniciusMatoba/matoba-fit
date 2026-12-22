// Fonte única da versão e do histórico. A cada mudança: novo bloco no topo,
// mesma versão no package.json. O build gera o version.json a partir daqui.
export const CHANGELOG = [
  {
    version: '1.10.0',
    date: '22/12/2026',
    changes: ["Tela de entrada ao abrir o app, como no Finanças."],
  },
  {
    version: '1.9.0',
    date: '22/12/2026',
    changes: ["Ícone novo, no mesmo estilo do Finanças.","O número da versão saiu da barra de botões e foi para o fim da tela."],
  },
  {
    version: '1.8.0',
    date: '22/12/2026',
    changes: [
      'Botão para instalar o aplicativo no celular ou no computador.',
      'Atualização automática: a versão nova é instalada sozinha, como no Finanças.',
    ],
  },
  {
    version: '1.7.0',
    date: '22/12/2026',
    changes: ['O app passa a enviar um resumo dos treinos para o novo Matoba Painel.'],
  },
  {
    version: '1.6.0',
    date: '22/12/2026',
    changes: ['Medidas do corpo: desenho mostrando onde passar a fita, com a explicação de cada medida.'],
  },
  {
    version: '1.5.0',
    date: '22/12/2026',
    changes: [
      'O treino em andamento fica guardado: fechar o app não apaga o que foi preenchido.',
      'Dá para editar um treino já salvo, pelo Histórico.',
      'Fichas de treino: salve um treino como ficha e abra com um toque, já com as últimas cargas.',
      'Tempo de treino: toque em Iniciar ao chegar e em Finalizar ao sair. Conta mesmo com o app fechado.',
      'Esqueceu de iniciar ou parar? O tempo pode ser informado ou corrigido à mão.',
      'Meta semanal de treinos no quadro da semana.',
      'Aviso de recorde de carga.',
      'Medidas do corpo na aba Evolução, com gráfico e previsão.',
    ],
  },
  {
    version: '1.4.0',
    date: '22/12/2026',
    changes: [
      'Ao escolher o tipo de treino, o desenho do corpo (frente e costas) destaca os músculos trabalhados.',
      'Academias: agora dá para editar o nome (vale também nos treinos já registrados) e excluir da lista.',
    ],
  },
  {
    version: '1.3.2',
    date: '22/12/2026',
    changes: ['As listas de escolha abrem no centro da tela.'],
  },
  {
    version: '1.3.1',
    date: '22/12/2026',
    changes: ['Botão "Entrar com Google" com o ícone do Google e visual novo.'],
  },
  {
    version: '1.3.0',
    date: '22/12/2026',
    changes: [
      'Login: caixa "Lembrar meu login" (continua conectado, preenche o e-mail e pede ao celular para salvar a senha).',
      'Correção: o celular podia ficar preso na versão antiga. Agora a versão nova é baixada e a faixa Atualizar aparece.',
    ],
  },
  {
    version: '1.2.0',
    date: '22/12/2026',
    changes: [
      'Listas de escolha (academia, cardio e exercício) abrem dentro do app, no lugar do menu do celular.',
      'Número da versão no rodapé do app, com o histórico de mudanças.',
      'Aviso quando há versão nova, com o botão Atualizar (o app não recarrega sozinho no meio do treino).',
    ],
  },
  {
    version: '1.1.1',
    date: '22/12/2026',
    changes: ['Janela com OK e Cancelar para digitar academia, exercício, peso e metas.'],
  },
  {
    version: '1.1.0',
    date: '22/12/2026',
    changes: ['Novo visual: resumo da semana, tipos de treino em grade, séries em tabela com − e +, ícones e gráficos.'],
  },
  {
    version: '1.0.0',
    date: '22/12/2026',
    changes: ['Primeira versão: treinos com carga por série, cardio, histórico, evolução, login do Matoba Finanças e instalação no celular.'],
  },
];

export const APP_VERSION = CHANGELOG[0].version;
export const APP_VERSION_DATE = CHANGELOG[0].date;
