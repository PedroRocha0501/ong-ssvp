import { api } from "../api.js";
import { mostrarMensagem, limparMensagem } from "../ui.js";

export function renderizarLogin() {
  const app = document.querySelector("#conteudo");

  app.innerHTML = `
    <main class="pagina">
      <section class="painel">
        <header class="cabecalho-pagina">
          <h1>ONG SSVP</h1>
          <p>Acesso ao sistema de gestão</p>
        </header>

        <div id="mensagem-login" class="mensagem" hidden></div>

        <form id="form-login">
          <label>
            E-mail
            <input
              type="email"
              name="email"
              required
              autocomplete="username"
            >
          </label>

          <label>
            Senha
            <input
              type="password"
              name="senha"
              required
              autocomplete="current-password"
            >
          </label>

          <button type="submit">Entrar</button>
        </form>
      </section>
    </main>
  `;

  const formulario = document.querySelector("#form-login");
  const mensagem = document.querySelector("#mensagem-login");

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limparMensagem(mensagem);

    const dados = Object.fromEntries(new FormData(formulario));

    try {
      await api.login(dados);

      mostrarMensagem(mensagem, "Login realizado com sucesso!", "sucesso");

      window.dispatchEvent(new Event("loginRealizado"));
    } catch (erro) {
      mostrarMensagem(mensagem, erro.message, "erro");
    }
  });
}
