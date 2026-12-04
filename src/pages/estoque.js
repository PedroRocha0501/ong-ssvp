import { api } from "../api.js";
import { mostrarMensagem, limparMensagem } from "../ui.js";

export async function renderizarEstoque() {
  const app = document.querySelector("#conteudo");

  app.innerHTML = `
    <main class="pagina">
      <header class="cabecalho-pagina">
        <h1>Estoque</h1>
        <p>Consulta dos produtos disponíveis e registro de saídas.</p>
      </header>

      <section class="painel">
        <h2>Estoque disponível por lote</h2>
        <div id="lista-estoque">Carregando estoque...</div>
      </section>

      <section class="painel">
        <h2>Registrar saída de estoque</h2>

        <div id="mensagem-estoque" class="mensagem" hidden></div>

        <form id="form-saida">
          <label>
            Lote / Produto
            <select name="id_item_doacao" required>
              <option value="">Carregando lotes...</option>
            </select>
          </label>

          <label>
            Voluntário responsável
            <select name="id_voluntario" required>
              <option value="">Carregando voluntários...</option>
            </select>
          </label>

          <label>
            Quantidade da saída
            <input
              type="number"
              name="quantidade"
              min="0.001"
              step="0.001"
              required
            >
          </label>

          <label>
            Destino da saída
            <select name="destino_saida" required>
              <option value="">Selecione o destino</option>
              <option value="FAMILIA_CADASTRADA">Família cadastrada</option>
              <option value="PESSOA_NAO_CADASTRADA">Pessoa não cadastrada</option>
              <option value="OUTRA_DESTINACAO">Outra destinação</option>
            </select>
          </label>

          <div id="campo-familia" hidden>
            <label>
              Família assistida
              <select name="id_familia">
                <option value="">Selecione uma família</option>
              </select>
            </label>
          </div>

          <div id="campo-identificacao" hidden>
            <label>
              Identificação do destinatário
              <input
                type="text"
                name="identificacao_destinatario"
                maxlength="150"
              >
            </label>
          </div>

          <label>
            Finalidade da saída
            <select name="finalidade_saida" required>
              <option value="">Selecione a finalidade</option>
              <option value="DESCARTE">Descarte</option>
              <option value="PERDA">Perda</option>
              <option value="UTILIZACAO_EM_ATIVIDADES">Utilização em atividades</option>
              <option value="OUTROS">Outros</option>
            </select>
          </label>

          <label>
            Observação
            <textarea
              name="observacao_saida"
              rows="3"
              placeholder="Informações adicionais sobre a saída"
            ></textarea>
          </label>

          <button type="submit">Registrar saída</button>
        </form>
      </section>
    </main>
  `;

  const formulario = document.querySelector("#form-saida");
  const mensagem = document.querySelector("#mensagem-estoque");
  const lista = document.querySelector("#lista-estoque");

  const campoLote = formulario.elements.id_item_doacao;
  const campoVoluntario = formulario.elements.id_voluntario;
  const campoDestino = formulario.elements.destino_saida;
  const campoFamilia = formulario.elements.id_familia;
  const campoIdentificacao = formulario.elements.identificacao_destinatario;

  let lotesDisponiveis = [];

  function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, (caractere) => {
      const entidades = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return entidades[caractere];
    });
  }

  function formatarData(data) {
    if (!data) return "Não informada";

    const dataFormatada = new Date(data).toLocaleDateString("pt-BR", {
      timeZone: "UTC",
    });

    return dataFormatada;
  }

  async function carregarEstoque() {
    lista.textContent = "Carregando estoque...";

    try {
      lotesDisponiveis = await api.listarEstoque();

      if (!lotesDisponiveis.length) {
        lista.textContent = "Nenhum lote registrado no estoque.";
        return;
      }

      lista.innerHTML = `
        <div class="lista-registros">
          ${lotesDisponiveis
            .map((lote) => {
              const saldo = Number(lote.saldo_disponivel);
              const vencido =
                lote.data_validade &&
                new Date(lote.data_validade) < new Date(new Date().toDateString());

              return `
                <article class="registro">
                  <strong>${escaparHTML(lote.nome_item)}</strong>
                  <span>Categoria: ${escaparHTML(lote.categoria)}</span>
                  <span>Lote: #${lote.id_item_doacao}</span>
                  <span>Doação: #${lote.id_doacao}</span>
                  <span>Recebido: ${Number(lote.quantidade_recebida).toFixed(3)} ${escaparHTML(lote.unidade_medida)}</span>
                  <span>Validade: ${formatarData(lote.data_validade)}</span>
                  <span>Saldo disponível: ${saldo.toFixed(3)} ${escaparHTML(lote.unidade_medida)}</span>
                  ${vencido ? "<span>Produto vencido — saída bloqueada</span>" : ""}
                </article>
              `;
            })
            .join("")}
        </div>
      `;

      campoLote.innerHTML = `
        <option value="">Selecione um lote</option>
        ${lotesDisponiveis
          .filter(
            (lote) =>
              Number(lote.saldo_disponivel) > 0 &&
              (!lote.data_validade ||
                new Date(lote.data_validade) >= new Date(new Date().toDateString())),
          )
          .map(
            (lote) => `
              <option value="${lote.id_item_doacao}">
                ${escaparHTML(lote.nome_item)} — Lote #${lote.id_item_doacao} — Saldo: ${Number(lote.saldo_disponivel).toFixed(3)} ${escaparHTML(lote.unidade_medida)}
              </option>
            `,
          )
          .join("")}
      `;
    } catch (erro) {
      lista.textContent = erro.message;
    }
  }

  async function carregarOpcoes() {
    try {
      const [voluntarios, familias] = await Promise.all([
        api.listarVoluntarios(),
        api.listarFamilias(),
      ]);

      const ativos = voluntarios.filter((voluntario) => voluntario.situacao === "ATIVO");

      const familiasAtivas = familias.filter((familia) => familia.situacao === "ATIVA");

      campoVoluntario.innerHTML = `
        <option value="">Selecione um voluntário</option>
        ${ativos
          .map(
            (voluntario) => `
              <option value="${voluntario.id_voluntario}">
                ${escaparHTML(voluntario.nome)}
              </option>
            `,
          )
          .join("")}
      `;

      campoFamilia.innerHTML = `
        <option value="">Selecione uma família</option>
        ${familiasAtivas
          .map(
            (familia) => `
              <option value="${familia.id_familia}">
                ${escaparHTML(familia.nome_responsavel)}
              </option>
            `,
          )
          .join("")}
      `;
    } catch (erro) {
      mostrarMensagem(mensagem, erro.message, "erro");
    }
  }

  campoDestino.addEventListener("change", () => {
    const destino = campoDestino.value;

    document.querySelector("#campo-familia").hidden = destino !== "FAMILIA_CADASTRADA";

    document.querySelector("#campo-identificacao").hidden = destino !== "PESSOA_NAO_CADASTRADA";

    campoFamilia.required = destino === "FAMILIA_CADASTRADA";
    campoIdentificacao.required = destino === "PESSOA_NAO_CADASTRADA";
  });

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limparMensagem(mensagem);

    const dados = new FormData(formulario);
    const destino = dados.get("destino_saida");

    const saida = {
      id_item_doacao: Number(dados.get("id_item_doacao")),
      id_voluntario: Number(dados.get("id_voluntario")),
      quantidade: Number(dados.get("quantidade")),
      destino_saida: destino,
      finalidade_saida: dados.get("finalidade_saida"),
      id_familia: destino === "FAMILIA_CADASTRADA" ? Number(dados.get("id_familia")) : null,
      identificacao_destinatario:
        destino === "PESSOA_NAO_CADASTRADA" ? dados.get("identificacao_destinatario").trim() : null,
      observacao_saida: dados.get("observacao_saida").trim(),
    };

    try {
      const resultado = await api.registrarSaida(saida);

      mostrarMensagem(mensagem, resultado.mensagem, "sucesso");

      formulario.reset();

      document.querySelector("#campo-familia").hidden = true;
      document.querySelector("#campo-identificacao").hidden = true;

      campoFamilia.required = false;
      campoIdentificacao.required = false;

      await carregarEstoque();
    } catch (erro) {
      mostrarMensagem(mensagem, erro.message, "erro");
    }
  });

  await carregarOpcoes();
  await carregarEstoque();
}
