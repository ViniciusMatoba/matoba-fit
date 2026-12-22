// Treino em andamento, guardado no aparelho para não se perder se o app fechar.
export const temConteudo = (f) => f.tipos.length > 0 || f.exercicios.length > 0 || f.cardios.length > 0;

export function lerRascunho(chave) {
  try {
    const f = JSON.parse(localStorage.getItem(chave));
    return f && Array.isArray(f.exercicios) && Array.isArray(f.tipos) && Array.isArray(f.cardios) ? f : null;
  } catch {
    return null;
  }
}

export function guardarRascunho(chave, form) {
  try {
    if (temConteudo(form)) localStorage.setItem(chave, JSON.stringify(form));
    else localStorage.removeItem(chave);
  } catch { /* sem armazenamento: o treino segue só na tela */ }
}
