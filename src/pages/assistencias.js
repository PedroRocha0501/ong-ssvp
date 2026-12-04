import { api } from "../api.js";
import { mostrarMensagem, limparMensagem } from "../ui.js";

export async function renderizarAssistencias() {
  const app = document.querySelector("#conteudo");

  app.innerHTML = `
    <main class="pagina">
      <header class="cabecalho-pagina">
        <h1>Assistências</h1>
        <p>Registro e acompanhamento das assistências prestadas pela ONG SSVP.</p>
      </header>

      <section class="painel">
        <h2>Registrar assistência</h2>

        <div id="mensagem-assistencia" class="mensagem" hidden></div>

        <form id="form-assistencia">
          <label>
            Destinatário *
            <select name="tipo_destinatario" id="tipo-destinatario" required>
              <option value="familia">Família cadastrada</option>
              <option value="externo">Outro destinatário</option>
            </select>
          </label>

          <div id="campo-familia">
            <label>
              Família assistida *
              <select name="id_familia" id="id-familia" required>
                <option value="">Selecione uma família</option>
              </select>
            </label>
          </div>

          <div id="campo-destinatario" hidden>
            <label>
              Identificação do destinatário *
              <input
                type="text"
                name="identificacao_destinatario"
                maxlength="150"
                disabled
              >
            </label>
          </div>

          <label>
            Voluntário responsável *
            <select name="id_voluntario" required>
              <option value="">Selecione um voluntário</option>
            </select>
          </label>

          <label>
            Tipo de assistência *
            <select name="tipo_assistencia" required>
              <option value="">Selecione o tipo</option>
              <option value="DOACAO_ALIMENTOS">Doação de alimentos</option>
              <option value="DOACAO_ROUPAS">Doação de roupas</option>
              <option value="PRODUTOS_HIGIENE">Produtos de higiene</option>
              <option value="ORIENTACAO_SOCIAL">Orientação social</option>
              <option value="OUTROS">Outros</option>
            </select>
          </label>

          <label>
            Descrição
            <textarea name="descricao" rows="4"></textarea>
          </label>

          <button type="submit">Registrar assistência</button>
        </form>
      </section>

      <section class="painel">
        <h2>Histórico de assistências</h2>
        <div id="lista-assistencias">Carregando assistências...</div>
      </section>
    </main>
  `;

  const formulario = document.querySelector("#form-assistencia");
  const mensagem = document.querySelector("#mensagem-assistencia");
  const lista = document.querySelector("#lista-assistencias");
  const tipoDestinatario = document.querySelector("#tipo-destinatario");
  const campoFamilia = document.querySelector("#campo-familia");
  const campoDestinatario = document.querySelector("#campo-destinatario");
  const selectFamilia = document.querySelector("#id-familia");
  const inputDestinatario = formulario.elements.identificacao_destinatario;
  const selectVoluntario = formulario.elements.id_voluntario;

  let assistenciasCarregadas = [];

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

  function formatarData(valor) {
    if (!valor) return "Não informada";

    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) return escaparHtml(valor);

    return data.toLocaleString("pt-BR");
  }

  function nomeTipo(tipo) {
    const tipos = {
      DOACAO_ALIMENTOS: "Doação de alimentos",
      DOACAO_ROUPAS: "Doação de roupas",
      PRODUTOS_HIGIENE: "Produtos de higiene",
      ORIENTACAO_SOCIAL: "Orientação social",
      OUTROS: "Outros",
    };

    return tipos[tipo] || tipo;
  }

  function atualizarDestinatario() {
    const externo = tipoDestinatario.value === "externo";

    campoFamilia.hidden = externo;
    campoDestinatario.hidden = !externo;

    selectFamilia.required = !externo;
    selectFamilia.disabled = externo;

    inputDestinatario.required = externo;
    inputDestinatario.disabled = !externo;
  }

  async function carregarOpcoes() {
    const [familias, voluntarios] = await Promise.all([
      api.listarFamilias(),
      api.listarVoluntarios(),
    ]);

    const familiasAtivas = familias.filter((familia) => familia.situacao === "ATIVA");

    const voluntariosAtivos = voluntarios.filter((voluntario) => voluntario.situacao === "ATIVO");

    selectFamilia.innerHTML = `
      <option value="">Selecione uma família</option>
      ${familiasAtivas
        .map(
          (familia) => `
            <option value="${familia.id_familia}">
              ${escaparHtml(familia.nome_responsavel)}
            </option>
          `,
        )
        .join("")}
    `;

    selectVoluntario.innerHTML = `
      <option value="">Selecione um voluntário</option>
      ${voluntariosAtivos
        .map(
          (voluntario) => `
            <option value="${voluntario.id_voluntario}">
              ${escaparHtml(voluntario.nome)}
            </option>
          `,
        )
        .join("")}
    `;
  }

  async function carregarAssistencias() {
    lista.textContent = "Carregando assistências...";

    try {
      assistenciasCarregadas = await api.listarAssistencias();

      if (!assistenciasCarregadas.length) {
        lista.textContent = "Nenhuma assistência registrada.";
        return;
      }

      lista.innerHTML = `
        <div class="lista-registros">
          ${assistenciasCarregadas
            .map((assistencia) => {
              const destinatario = assistencia.id_familia
                ? assistencia.nome_responsavel
                : assistencia.identificacao_destinatario;

              return `
                <article class="registro">
                  <strong>Assistência #${escaparHtml(assistencia.id_assistencia)}</strong>
                  <span>Data: ${escaparHtml(formatarData(assistencia.data_atendimento))}</span>
                  <span>Tipo: ${escaparHtml(nomeTipo(assistencia.tipo_assistencia))}</span>
                  <span>Destinatário: ${escaparHtml(destinatario || "Não informado")}</span>
                  <span>Voluntário: ${escaparHtml(assistencia.nome_voluntario)}</span>
                  <span>Descrição: ${escaparHtml(assistencia.descricao || "Não informada")}</span>
                </article>
              `;
            })
            .join("")}
        </div>
      `;
    } catch (erro) {
      lista.textContent = erro.message;
    }
  }

  tipoDestinatario.addEventListener("change", atualizarDestinatario);

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limparMensagem(mensagem);

    const dados = Object.fromEntries(new FormData(formulario));

    if (dados.tipo_destinatario === "familia") {
      dados.id_familia = Number(dados.id_familia);
      dados.identificacao_destinatario = null;
    } else {
      dados.id_familia = null;
    }

    dados.id_voluntario = Number(dados.id_voluntario);

    delete dados.tipo_destinatario;

    try {
      const resposta = await api.registrarAssistencia(dados);

      mostrarMensagem(
        mensagem,
        resposta.mensagem || "Assistência registrada com sucesso!",
        "sucesso",
      );

      formulario.reset();
      atualizarDestinatario();

      await carregarAssistencias();
    } catch (erro) {
      mostrarMensagem(mensagem, erro.message, "erro");
    }
  });

  try {
    await carregarOpcoes();
    atualizarDestinatario();
    await carregarAssistencias();
  } catch (erro) {
    mostrarMensagem(mensagem, erro.message, "erro");
    lista.textContent = "Não foi possível carregar os dados.";
  }
}
