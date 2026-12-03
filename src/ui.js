export function mostrarMensagem(elemento, mensagem, tipo = "sucesso") {
  elemento.textContent = mensagem;
  elemento.className = `mensagem ${tipo}`;
  elemento.hidden = false;
}

export function limparMensagem(elemento) {
  elemento.textContent = "";
  elemento.className = "mensagem";
  elemento.hidden = true;
}
