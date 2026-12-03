import { api } from "../api.js";
import { mostrarMensagem, limparMensagem } from "../ui.js";

export async function renderizarDoacoes() {
  const app = document.querySelector("#conteudo");

  app.innerHTML = `
    <main class="pagina">
      <header class="cabecalho-pagina">
        <h1>Doações</h1>
        <p>Registro e consulta das doações recebidas pela ONG SSVP.</p>
      </header>

      <section class="painel">
        <h2>Registrar doação</h2>

        <div id="mensagem" class="mensagem" hidden></div>

        <form id="form-doacao">
          <label>
            Voluntário responsável
            <select name="id_voluntario" required>
              <option value="">Carregando voluntários...</option>
            </select>
          </label>

          <label>
            Observação
            <textarea name="observacao" rows="3"
              placeholder="Informações adicionais sobre a doação"></textarea>
          </label>

          <h3>Item recebido</h3>

          <label>
            Produto
            <select name="id_item" required>
              <option value="">Carregando itens...</option>
            </select>
          </label>

          <label>
            Quantidade
            <input
              type="number"
              name="quantidade"
              min="0.001"
              step="0.001"
              required
            >
          </label>

          <label>
            Data de validade
            <input type="date" name="data_validade">
          </label>

          <button type="submit">Registrar doação</button>
        </form>
      </section>

      <section class="painel">
        <h2>Doações registradas</h2>
        <div id="lista-doacoes">Carregando doações...</div>
      </section>
    </main>
  `;

  const formulario = document.querySelector("#form-doacao");
  const mensagem = document.querySelector("#mensagem");
  const lista = document.querySelector("#lista-doacoes");

  const campoVoluntario = formulario.elements.id_voluntario;
  const campoItem = formulario.elements.id_item;

  async function carregarOpcoes() {
    try {
      const [voluntarios, itens] = await Promise.all([api.listarVoluntarios(), api.listarItens()]);

      const ativos = voluntarios.filter((voluntario) => voluntario.situacao === "ATIVO");

      campoVoluntario.innerHTML = `
        <option value="">Selecione um voluntário</option>
        ${ativos
          .map(
            (voluntario) => `
          <option value="${voluntario.id_voluntario}">
            ${voluntario.nome}
          </option>
        `,
          )
          .join("")}
      `;

      campoItem.innerHTML = `
        <option value="">Selecione um produto</option>
        ${itens
          .map(
            (item) => `
          <option value="${item.id_item}">
            ${item.nome} (${item.unidade_medida})
          </option>
        `,
          )
          .join("")}
      `;
    } catch (erro) {
      mostrarMensagem(mensagem, erro.message, "erro");
    }
  }

  async function carregarDoacoes() {
    lista.textContent = "Carregando doações...";

    try {
      const doacoes = await api.listarDoacoes();

      if (!doacoes.length) {
        lista.textContent = "Nenhuma doação registrada.";
        return;
      }

      lista.innerHTML = `
        <div class="lista-registros">
          ${doacoes
            .map(
              (doacao) => `
            <article class="registro">
              <strong>Doação #${doacao.id_doacao}</strong>
              <span>Voluntário: ${doacao.nome_voluntario}</span>
              <span>Data: ${new Date(doacao.data_recebimento).toLocaleString("pt-BR")}</span>
              <span>Observação: ${doacao.observacao || "Não informada"}</span>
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

    const dados = new FormData(formulario);

    const id_voluntario = Number(dados.get("id_voluntario"));
    const id_item = Number(dados.get("id_item"));
    const quantidade = Number(dados.get("quantidade"));
    const observacao = dados.get("observacao").trim();
    const data_validade = dados.get("data_validade");

    try {
      // Primeiro registra a doação
      const respostaDoacao = await fetch("/api/doacoes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id_voluntario,
          observacao,
        }),
      });

      const resultadoDoacao = await respostaDoacao.json();

      if (!respostaDoacao.ok) {
        throw new Error(resultadoDoacao.mensagem || "Não foi possível registrar a doação.");
      }

      // Depois registra o item recebido
      const respostaItem = await fetch("/api/itens-doacao", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id_doacao: resultadoDoacao.id_doacao,
          id_item,
          quantidade,
          data_validade: data_validade || null,
        }),
      });

      const resultadoItem = await respostaItem.json();

      if (!respostaItem.ok) {
        throw new Error(
          `A doação foi criada, mas o item não foi registrado: ${
            resultadoItem.mensagem || "Erro desconhecido."
          }`,
        );
      }

      mostrarMensagem(mensagem, "Doação e item registrados com sucesso!", "sucesso");

      formulario.reset();

      await carregarDoacoes();
    } catch (erro) {
      mostrarMensagem(mensagem, erro.message, "erro");
      await carregarDoacoes();
    }
  });

  await carregarOpcoes();
  await carregarDoacoes();
}
