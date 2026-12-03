import { api } from "../api.js";
import { mostrarMensagem, limparMensagem } from "../ui.js";

export async function renderizarFamilias() {
  const app = document.querySelector("#conteudo");

  app.innerHTML = `
    <main class="pagina">
      <header class="cabecalho-pagina">
        <h1>Famílias assistidas</h1>
        <p>Cadastro e acompanhamento das famílias atendidas pela ONG SSVP.</p>
      </header>

      <section class="painel">
        <h2 id="titulo-formulario">Cadastrar família</h2>

        <div id="mensagem-familia" class="mensagem" hidden></div>

        <form id="form-familia">
          <input type="hidden" name="id_familia">

          <label>
            Nome do responsável *
            <input type="text" name="nome_responsavel" required>
          </label>

          <label>
            Telefone
            <input type="tel" name="telefone">
          </label>

          <label>
            CEP
            <input type="text" name="cep">
          </label>

          <label>
            Logradouro *
            <input type="text" name="logradouro" required>
          </label>

          <label>
            Número *
            <input type="text" name="numero" required>
          </label>

          <label>
            Complemento
            <input type="text" name="complemento">
          </label>

          <label>
            Bairro *
            <input type="text" name="bairro" required>
          </label>

          <label>
            Cidade *
            <input type="text" name="cidade" required>
          </label>

          <label>
            Estado (UF) *
            <input type="text" name="estado" maxlength="2" required>
          </label>

          <label>
            Quantidade de pessoas *
            <input type="number" name="quantidade_pessoas" min="1" step="1" required>
          </label>

          <button type="submit" id="btn-salvar-familia">
            Cadastrar família
          </button>

          <button type="button" id="btn-cancelar-edicao" hidden>
            Cancelar edição
          </button>
        </form>
      </section>

      <section class="painel">
        <h2>Famílias cadastradas</h2>
        <div id="lista-familias">Carregando famílias...</div>
      </section>
    </main>
  `;

  const formulario = document.querySelector("#form-familia");
  const mensagem = document.querySelector("#mensagem-familia");
  const lista = document.querySelector("#lista-familias");
  const titulo = document.querySelector("#titulo-formulario");
  const botaoSalvar = document.querySelector("#btn-salvar-familia");
  const botaoCancelar = document.querySelector("#btn-cancelar-edicao");

  let familiasCarregadas = [];

  function escaparHtml(valor) {
    return String(valor ?? "").replace(
      /[&<>"']/g,
      (caractere) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;",
        })[caractere],
    );
  }

  function limparFormulario() {
    formulario.reset();
    formulario.elements.id_familia.value = "";
    titulo.textContent = "Cadastrar família";
    botaoSalvar.textContent = "Cadastrar família";
    botaoCancelar.hidden = true;
    limparMensagem(mensagem);
  }

  async function carregarFamilias() {
    lista.textContent = "Carregando famílias...";

    try {
      familiasCarregadas = await api.listarFamilias();

      if (!familiasCarregadas.length) {
        lista.textContent = "Nenhuma família cadastrada.";
        return;
      }

      lista.innerHTML = `
        <div class="lista-registros">
          ${familiasCarregadas
            .map(
              (familia) => `
            <article class="registro">
              <strong>${escaparHtml(familia.nome_responsavel)}</strong>
              <span>Telefone: ${escaparHtml(familia.telefone || "Não informado")}</span>
              <span>Endereço: ${escaparHtml(familia.logradouro)}, ${escaparHtml(familia.numero)}</span>
              <span>Bairro: ${escaparHtml(familia.bairro)}</span>
              <span>Cidade: ${escaparHtml(familia.cidade)} - ${escaparHtml(familia.estado)}</span>
              <span>Quantidade de pessoas: ${escaparHtml(familia.quantidade_pessoas)}</span>
              <span>Situação: ${escaparHtml(familia.situacao)}</span>

              <div class="acoes-registro">
                <button type="button" data-acao="editar" data-id="${familia.id_familia}">
                  Editar
                </button>

                ${
                  familia.situacao === "ATIVA"
                    ? `
                  <button type="button" data-acao="desativar" data-id="${familia.id_familia}">
                    Desativar
                  </button>
                `
                    : ""
                }
              </div>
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
    const id = dados.id_familia;

    delete dados.id_familia;
    dados.quantidade_pessoas = Number(dados.quantidade_pessoas);

    try {
      const resposta = await fetch(id ? `/api/familias/${id}` : "/api/familias", {
        method: id ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dados),
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.mensagem || "Não foi possível salvar a família.");
      }

      mostrarMensagem(
        mensagem,
        id ? "Família atualizada com sucesso!" : "Família cadastrada com sucesso!",
        "sucesso",
      );

      limparFormulario();
      await carregarFamilias();
    } catch (erro) {
      mostrarMensagem(mensagem, erro.message, "erro");
    }
  });

  botaoCancelar.addEventListener("click", limparFormulario);

  lista.addEventListener("click", async (evento) => {
    const botao = evento.target.closest("button[data-acao]");

    if (!botao) return;

    const id = Number(botao.dataset.id);
    const acao = botao.dataset.acao;

    const familia = familiasCarregadas.find((item) => Number(item.id_familia) === id);

    if (!familia) return;

    if (acao === "editar") {
      limparMensagem(mensagem);

      Object.entries(familia).forEach(([campo, valor]) => {
        if (formulario.elements[campo]) {
          formulario.elements[campo].value = valor ?? "";
        }
      });

      titulo.textContent = "Editar família";
      botaoSalvar.textContent = "Salvar alterações";
      botaoCancelar.hidden = false;

      formulario.scrollIntoView({ behavior: "smooth" });
      return;
    }

    if (acao === "desativar") {
      const confirmar = window.confirm(
        `Deseja realmente desativar o cadastro de ${familia.nome_responsavel}?`,
      );

      if (!confirmar) return;

      try {
        const resposta = await fetch(`/api/familias/${id}/desativar`, {
          method: "PATCH",
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
          throw new Error(resultado.mensagem || "Não foi possível desativar a família.");
        }

        limparFormulario();
        mostrarMensagem(mensagem, resultado.mensagem, "sucesso");
        await carregarFamilias();
      } catch (erro) {
        mostrarMensagem(mensagem, erro.message, "erro");
      }
    }
  });

  await carregarFamilias();
}
