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

          <h3>Itens recebidos</h3>

          <div id="itens-doacao"></div>

            <button type="button" id="adicionar-item">
            + Adicionar item
          </button>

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
  const areaItens = document.querySelector("#itens-doacao");
  const botaoAdicionarItem = document.querySelector("#adicionar-item");

  let itensDisponiveis = [];

  async function carregarOpcoes() {
    try {
      const [voluntarios, itens] = await Promise.all([api.listarVoluntarios(), api.listarItens()]);
      itensDisponiveis = itens;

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
    } catch (erro) {
      mostrarMensagem(mensagem, erro.message, "erro");
    }
  }

  function adicionarLinhaItem() {
    const linha = document.createElement("div");
    linha.className = "item-doacao";

    const campoProduto = document.createElement("select");
    campoProduto.name = "id_item";
    campoProduto.required = true;

    const opcaoInicial = document.createElement("option");
    opcaoInicial.value = "";
    opcaoInicial.textContent = "Selecione um produto";
    campoProduto.appendChild(opcaoInicial);

    itensDisponiveis.forEach((item) => {
      const opcao = document.createElement("option");
      opcao.value = item.id_item;
      opcao.textContent = `${item.nome} (${item.unidade_medida})`;
      campoProduto.appendChild(opcao);
    });

    const campoQuantidade = document.createElement("input");
    campoQuantidade.type = "number";
    campoQuantidade.name = "quantidade";
    campoQuantidade.min = "0.001";
    campoQuantidade.step = "0.001";
    campoQuantidade.placeholder = "Quantidade";
    campoQuantidade.required = true;

    const campoValidade = document.createElement("input");
    campoValidade.type = "date";
    campoValidade.name = "data_validade";

    const botaoRemover = document.createElement("button");
    botaoRemover.type = "button";
    botaoRemover.textContent = "Remover";
    botaoRemover.addEventListener("click", () => {
      const quantidadeLinhas = areaItens.querySelectorAll(".item-doacao").length;

      if (quantidadeLinhas > 1) {
        linha.remove();
      } else {
        mostrarMensagem(mensagem, "A doação precisa ter pelo menos um item.", "erro");
      }
    });

    linha.append(campoProduto, campoQuantidade, campoValidade, botaoRemover);
    areaItens.appendChild(linha);
  }
  botaoAdicionarItem.addEventListener("click", adicionarLinhaItem);
  async function carregarDoacoes() {
    lista.textContent = "Carregando doações...";

    try {
      const doacoes = await api.listarDoacoes();

      if (!doacoes.length) {
        lista.textContent = "Nenhuma doação registrada.";
        return;
      }

      const doacoesComItens = await Promise.all(
        doacoes.map(async (doacao) => ({
          ...doacao,
          itens: await api.listarItensDoacao(doacao.id_doacao),
        })),
      );

      lista.innerHTML = `
        <div class="lista-registros">
          ${doacoesComItens
            .map(
              (doacao) => `
            <article class="registro">
              <strong>Doação #${doacao.id_doacao}</strong>
              <span>Voluntário: ${doacao.nome_voluntario}</span>
              <span>Data: ${new Date(doacao.data_recebimento).toLocaleString("pt-BR")}</span>
              <span>Observação: ${doacao.observacao || "Não informada"}</span>

              <strong>Itens recebidos:</strong>
              <ul>
                ${doacao.itens
                  .map(
                    (item) => `
                  <li>
                    ${item.nome_item} -
                    ${Number(item.quantidade).toLocaleString("pt-BR")}
                    ${item.unidade_medida}
                    ${
                      item.data_validade
                        ? ` (Validade: ${new Date(item.data_validade).toLocaleDateString("pt-BR", {
                            timeZone: "UTC",
                          })})`
                        : ""
                    }
                  </li>
                `,
                  )
                  .join("")}
              </ul>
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
    const observacao = dados.get("observacao").trim();

    const itens = [...areaItens.querySelectorAll(".item-doacao")].map((linha) => ({
      id_item: Number(linha.querySelector('[name="id_item"]').value),
      quantidade: Number(linha.querySelector('[name="quantidade"]').value),
      data_validade: linha.querySelector('[name="data_validade"]').value || null,
    }));

    try {
      await api.registrarDoacao({
        id_voluntario,
        observacao,
        itens,
      });

      mostrarMensagem(mensagem, "Doação registrada com sucesso!", "sucesso");

      formulario.reset();
      areaItens.innerHTML = "";
      adicionarLinhaItem();

      await carregarDoacoes();
    } catch (erro) {
      mostrarMensagem(mensagem, erro.message, "erro");
      await carregarDoacoes();
    }
  });

  await carregarOpcoes();
  adicionarLinhaItem();
  await carregarDoacoes();
}
