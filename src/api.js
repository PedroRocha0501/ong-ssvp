const API_URL = "/api";

async function requisicao(endpoint, opcoes = {}) {
  const resposta = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...opcoes.headers,
    },
    ...opcoes,
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.mensagem || dados.erro || "Ocorreu um erro na requisição.");
  }

  return dados;
}

export const api = {
  listarVoluntarios() {
    return requisicao("/voluntarios");
  },

  listarDoacoes() {
    return requisicao("/doacoes");
  },

  listarItensDoacao(id_doacao) {
    return requisicao(`/itens-doacao/${id_doacao}`);
  },
  registrarDoacao(dados) {
    return requisicao("/doacoes", {
      method: "POST",
      body: JSON.stringify(dados),
    });
  },

  listarItens() {
    return requisicao("/itens");
  },

  listarCategorias() {
    return requisicao("/categorias");
  },

  listarFamilias() {
    return requisicao("/familias");
  },
  listarAssistencias() {
    return requisicao("/assistencias");
  },

  registrarAssistencia(dados) {
    return requisicao("/assistencias", {
      method: "POST",
      body: JSON.stringify(dados),
    });
  },
  listarEstoque() {
    return requisicao("/movimentacoes/estoque");
  },

  registrarSaida(dados) {
    return requisicao("/movimentacoes", {
      method: "POST",
      body: JSON.stringify(dados),
    });
  },
};
