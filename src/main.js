import "./style.css";
import { api } from "./api.js";
import { renderizarLogin } from "./pages/login.js";
import { renderizarInicio } from "./pages/inicio.js";
import { renderizarFamilias } from "./pages/familias.js";
import { renderizarVoluntarios } from "./pages/voluntarios.js";
import { renderizarDoacoes } from "./pages/doacoes.js";
import { renderizarEstoque } from "./pages/estoque.js";
import { renderizarAssistencias } from "./pages/assistencias.js";

const temaInicial = localStorage.getItem("tema") || "claro";
document.documentElement.setAttribute("data-tema", temaInicial);

const app = document.querySelector("#app");

function mostrarSistema() {
  app.innerHTML = `
    <header class="cabecalho">
      <div class="identidade">
        <h1>ONG SSVP</h1>
        <p>Sistema de Gestão</p>
        <button type="button" id="btn-tema" class="botao-tema" aria-label="Alternar tema">
  🌙
</button>
      </div>

      <nav class="navegacao">
        <button type="button" id="btn-inicio">Início</button>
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

  const botaoInicio = document.querySelector("#btn-inicio");
  const botaoVoluntarios = document.querySelector("#btn-voluntarios");
  const botaoDoacoes = document.querySelector("#btn-doacoes");
  const botaoFamilias = document.querySelector("#btn-familias");
  const botaoEstoque = document.querySelector("#btn-estoque");
  const botaoAssistencias = document.querySelector("#btn-assistencias");
  const botaoSair = document.querySelector("#btn-sair");
  const botaoTema = document.querySelector("#btn-tema");

  function aplicarTema(tema) {
    document.documentElement.setAttribute("data-tema", tema);

    botaoTema.textContent = tema === "escuro" ? "☀️" : "🌙";

    botaoTema.setAttribute(
      "aria-label",
      tema === "escuro" ? "Ativar tema claro" : "Ativar tema escuro",
    );

    localStorage.setItem("tema", tema);
  }

  const temaSalvo = localStorage.getItem("tema") || "claro";
  aplicarTema(temaSalvo);

  botaoTema.addEventListener("click", () => {
    const temaAtual = document.documentElement.getAttribute("data-tema");
    aplicarTema(temaAtual === "escuro" ? "claro" : "escuro");
  });
  async function abrirPagina(renderizar, botaoAtivo) {
    const botoes = [
      botaoInicio,
      botaoEstoque,
      botaoFamilias,
      botaoVoluntarios,
      botaoDoacoes,
      botaoAssistencias,
    ];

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
  botaoInicio.addEventListener("click", () => {
    abrirPagina(renderizarInicio, botaoInicio);
  });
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

  abrirPagina(renderizarInicio, botaoInicio);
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
