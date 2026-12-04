import "./style.css";
import { renderizarFamilias } from "./pages/familias.js";
import { renderizarVoluntarios } from "./pages/voluntarios.js";
import { renderizarDoacoes } from "./pages/doacoes.js";
import { renderizarEstoque } from "./pages/estoque.js";
import { renderizarAssistencias } from "./pages/assistencias.js";
const app = document.querySelector("#app");

app.innerHTML = `
  <header class="cabecalho">
    <div class="identidade">
      <h1>ONG SSVP</h1>
      <p>Sistema de Gestão</p>
    </div>

    <nav class="navegacao">
      <button type="button" id="btn-estoque">
        Estoque
      </button>
      <button type="button" id="btn-voluntarios">
        Voluntários
      </button>
      <button type="button" id="btn-familias">
        Famílias
      </button>
      <button type="button" id="btn-doacoes">
        Doações
      </button>
      <button type="button" id="btn-assistencias">
        Assistências
      </button>
    </nav>
  </header>

  <div id="conteudo"></div>
`;

const botaoVoluntarios = document.querySelector("#btn-voluntarios");
const botaoDoacoes = document.querySelector("#btn-doacoes");
const conteudo = document.querySelector("#conteudo");
const botaoFamilias = document.querySelector("#btn-familias");
const botaoEstoque = document.querySelector("#btn-estoque");
const botaoAssistencias = document.querySelector("#btn-assistencias");

async function abrirPagina(renderizar, botaoAtivo) {
  botaoEstoque.classList.remove("ativo");
  botaoFamilias.classList.remove("ativo");
  botaoVoluntarios.classList.remove("ativo");
  botaoDoacoes.classList.remove("ativo");
  botaoAssistencias.classList.remove("ativo");

  botaoAtivo.classList.add("ativo");

  try {
    await renderizar();
  } catch (erro) {
    conteudo.innerHTML = `
      <main class="pagina">
        <p class="mensagem erro">
          Não foi possível carregar a página: ${erro.message}
        </p>
      </main>
    `;
  }
}

botaoVoluntarios.addEventListener("click", () => {
  abrirPagina(renderizarVoluntarios, botaoVoluntarios);
});

botaoDoacoes.addEventListener("click", () => {
  abrirPagina(renderizarDoacoes, botaoDoacoes);
});
botaoFamilias.addEventListener("click", () => {
  abrirPagina(renderizarFamilias, botaoFamilias);
});
// Abre a página de voluntários ao iniciar
abrirPagina(renderizarVoluntarios, botaoVoluntarios);

botaoEstoque.addEventListener("click", () => {
  abrirPagina(renderizarEstoque, botaoEstoque);
});
botaoAssistencias.addEventListener("click", () => {
  abrirPagina(renderizarAssistencias, botaoAssistencias);
});
