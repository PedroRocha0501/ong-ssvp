import { api } from "../api.js";
import { mostrarMensagem, limparMensagem } from "../ui.js";

export function renderizarLogin() {
  const app = document.querySelector("#conteudo");

  app.innerHTML = `
    <main class="pagina pagina-login">
      <section class="cartao-login">

        <div class="marca-login">
          <div class="icone-login">SSVP</div>
          <h1>ONG SSVP</h1>
          <p>Sociedade de São Vicente de Paulo</p>
        </div>

        <div class="titulo-login">
          <h2>Bem-vindo!</h2>
          <p>Entre com seus dados para acessar o sistema.</p>
        </div>

        <div id="mensagem-login" class="mensagem" hidden></div>

        <form id="form-login">
          <label>
            E-mail
            <input
              type="email"
              name="email"
              placeholder="Digite seu e-mail"
              required
              autocomplete="username"
            >
          </label>

          <label>
            Senha
            <input
              type="password"
              name="senha"
              placeholder="Digite sua senha"
              required
              autocomplete="current-password"
            >
          </label>

          <button type="submit">Entrar no sistema</button>
        </form>

        <p class="rodape-login">Acesso restrito aos usuários autorizados.</p>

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
