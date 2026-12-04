import "./style.css";
import { api } from "./api.js";
import { renderizarLogin } from "./pages/login.js";
import { renderizarFamilias } from "./pages/familias.js";
import { renderizarVoluntarios } from "./pages/voluntarios.js";
import { renderizarDoacoes } from "./pages/doacoes.js";
import { renderizarEstoque } from "./pages/estoque.js";
import { renderizarAssistencias } from "./pages/assistencias.js";

const app = document.querySelector("#app");

function mostrarSistema() {
  app.innerHTML = `
    <header class="cabecalho">
      <div class="identidade">
        <h1>ONG SSVP</h1>
        <p>Sistema de Gestão</p>
      </div>

      <nav class="navegacao">
        <button type="button" id="btn-estoque">Estoque</button>
        <button type="button" id="btn-voluntarios">Voluntários</button>
        <button type="button" id="btn-familias">Famílias</button>
        <button type="button" id="btn-doacoes">Doações</button>
        <button type="button" id="btn-assistencias">Assistências</button>
        <button type="button" id="btn-sair">Sair</button>
      </nav>
    </header>

    <div id="conteudo"></div>
  `;

  const conteudo = document.querySelector("#conteudo");

  const botaoVoluntarios = document.querySelector("#btn-voluntarios");
  const botaoDoacoes = document.querySelector("#btn-doacoes");
  const botaoFamilias = document.querySelector("#btn-familias");
  const botaoEstoque = document.querySelector("#btn-estoque");
  const botaoAssistencias = document.querySelector("#btn-assistencias");
  const botaoSair = document.querySelector("#btn-sair");

  async function abrirPagina(renderizar, botaoAtivo) {
    const botoes = [botaoEstoque, botaoFamilias, botaoVoluntarios, botaoDoacoes, botaoAssistencias];

    botoes.forEach((botao) => botao.classList.remove("ativo"));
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

  botaoEstoque.addEventListener("click", () => {
    abrirPagina(renderizarEstoque, botaoEstoque);
  });

  botaoAssistencias.addEventListener("click", () => {
    abrirPagina(renderizarAssistencias, botaoAssistencias);
  });

  botaoSair.addEventListener("click", () => {
    api.logout();
    mostrarLogin();
  });

  abrirPagina(renderizarVoluntarios, botaoVoluntarios);
}

function mostrarLogin() {
  app.innerHTML = '<div id="conteudo"></div>';
  renderizarLogin();
}

function iniciarSistema() {
  if (api.obterToken()) {
    mostrarSistema();
  } else {
    mostrarLogin();
  }
}

window.addEventListener("loginRealizado", () => {
  mostrarSistema();
});

iniciarSistema();
