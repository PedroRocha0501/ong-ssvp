import { api } from "../api.js";
import { mostrarMensagem, limparMensagem } from "../ui.js";

export async function renderizarVoluntarios() {
  const app = document.querySelector("#conteudo");

  app.innerHTML = `
    <main class="pagina">
      <header class="cabecalho-pagina">
        <h1>Voluntários</h1>
        <p>Cadastro e consulta de voluntários da ONG SSVP.</p>
      </header>

      <section class="painel">
        <h2>Cadastrar voluntário</h2>

        <div id="mensagem" class="mensagem" hidden></div>

        <form id="form-voluntario">
          <label>
            Nome completo
            <input type="text" name="nome" required>
          </label>

          <label>
            Telefone
            <input type="text" name="telefone" required>
          </label>

          <label>
            E-mail
            <input type="email" name="email" required>
          </label>

          <label>
            Senha
            <input type="password" name="senha" minlength="8" required>
          </label>

          <button type="submit">Cadastrar voluntário</button>
        </form>
      </section>

      <section class="painel">
        <h2>Voluntários cadastrados</h2>
        <div id="lista-voluntarios">Carregando voluntários...</div>
      </section>
    </main>
  `;

  const formulario = document.querySelector("#form-voluntario");
  const mensagem = document.querySelector("#mensagem");
  const lista = document.querySelector("#lista-voluntarios");

  async function carregarVoluntarios() {
    lista.textContent = "Carregando voluntários...";

    try {
      const voluntarios = await api.listarVoluntarios();

      if (!voluntarios.length) {
        lista.textContent = "Nenhum voluntário cadastrado.";
        return;
      }

      lista.innerHTML = `
        <div class="lista-registros">
          ${voluntarios
            .map(
              (voluntario) => `
            <article class="registro">
              <strong>${voluntario.nome}</strong>
              <span>${voluntario.email}</span>
              <span>${voluntario.telefone}</span>
              <span>Situação: ${voluntario.situacao}</span>
            </article>
          `,
            )
            .join("")}
        </div>
      `;
    } catch (erro) {
      lista.textContent = erro.message;
    }
  }

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limparMensagem(mensagem);

    const dados = Object.fromEntries(new FormData(formulario));

    try {
      const resposta = await fetch("/api/voluntarios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dados),
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.mensagem || "Não foi possível cadastrar o voluntário.");
      }

      mostrarMensagem(mensagem, "Voluntário cadastrado com sucesso!", "sucesso");

      formulario.reset();
      await carregarVoluntarios();
    } catch (erro) {
      mostrarMensagem(mensagem, erro.message, "erro");
    }
  });

  await carregarVoluntarios();
}
