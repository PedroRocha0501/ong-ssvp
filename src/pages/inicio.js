import { api } from "../api.js";

export async function renderizarInicio() {
  const app = document.querySelector("#conteudo");

  app.innerHTML = `
    <main class="pagina pagina-inicio">
      <header class="titulo-pagina">
        <h2>Visão geral</h2>
        <p>Acompanhe as principais informações do sistema.</p>
      </header>

      <section class="indicadores-inicio" id="indicadores-inicio">
  <p>Carregando informações...</p>
</section>

<section class="acesso-rapido">
  <h3>Acesso rápido</h3>
  <p>Acesse diretamente as principais áreas do sistema.</p>

  <div class="atalhos-inicio">
    <button type="button" id="atalho-estoque">Estoque</button>
    <button type="button" id="atalho-voluntarios">Voluntários</button>
    <button type="button" id="atalho-familias">Famílias</button>
    <button type="button" id="atalho-doacoes">Doações</button>
    <button type="button" id="atalho-assistencias">Assistências</button>
  </div>
</section>
    </main>
  `;

  const indicadores = document.querySelector("#indicadores-inicio");

  const [familias, voluntarios, itens, doacoes, assistencias] = await Promise.all([
    api.listarFamilias(),
    api.listarVoluntarios(),
    api.listarItens(),
    api.listarDoacoes(),
    api.listarAssistencias(),
  ]);

  const dados = [
    {
      titulo: "Famílias ativas",
      icone: "👨‍👩‍👧‍👦",
      quantidade: familias.filter((item) => item.situacao === "ATIVA").length,
    },
    {
      titulo: "Voluntários ativos",
      icone: "🤝",
      quantidade: voluntarios.filter((item) => item.situacao === "ATIVO").length,
    },
    {
      titulo: "Itens no catálogo",
      icone: "📦",
      quantidade: itens.filter((item) => item.status === "ATIVO").length,
    },
    {
      titulo: "Doações registradas",
      icone: "🎁",
      quantidade: doacoes.length,
    },
    {
      titulo: "Assistências registradas",
      icone: "❤️",
      quantidade: assistencias.length,
    },
  ];
  indicadores.innerHTML = dados
    .map(
      (item) => `
          <article class="cartao-indicador">
          <div class="icone-indicador">${item.icone}</div>
          <span>${item.titulo}</span>
          <strong>${item.quantidade}</strong>
        </article>
      `,
    )
    .join("");
  document.querySelector("#atalho-estoque").addEventListener("click", () => {
    document.querySelector("#btn-estoque").click();
  });

  document.querySelector("#atalho-voluntarios").addEventListener("click", () => {
    document.querySelector("#btn-voluntarios").click();
  });

  document.querySelector("#atalho-familias").addEventListener("click", () => {
    document.querySelector("#btn-familias").click();
  });

  document.querySelector("#atalho-doacoes").addEventListener("click", () => {
    document.querySelector("#btn-doacoes").click();
  });

  document.querySelector("#atalho-assistencias").addEventListener("click", () => {
    document.querySelector("#btn-assistencias").click();
  });
}
