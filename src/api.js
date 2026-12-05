const API_URL = "/api";
const CHAVE_TOKEN = "token";

function obterToken() {
  return sessionStorage.getItem(CHAVE_TOKEN);
}

async function requisicao(endpoint, opcoes = {}) {
  const token = obterToken();

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...opcoes.headers,
  };

  const resposta = await fetch(`${API_URL}${endpoint}`, {
    ...opcoes,
    headers,
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.mensagem || dados.erro || "Ocorreu um erro na requisição.");
  }

  return dados;
}

export const api = {
  async login(dados) {
    const resposta = await requisicao("/auth/login", {
      method: "POST",
      body: JSON.stringify(dados),
    });

    sessionStorage.setItem(CHAVE_TOKEN, resposta.token);

    return resposta;
  },

  logout() {
    sessionStorage.removeItem(CHAVE_TOKEN);
  },

  obterToken,

  listarVoluntarios() {
    return requisicao("/voluntarios");
  },
  cadastrarVoluntario(dados) {
    return requisicao("/voluntarios", {
      method: "POST",
      body: JSON.stringify(dados),
    });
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
  cadastrarCategoria(dados) {
    return requisicao("/categorias", {
      method: "POST",
      body: JSON.stringify(dados),
    });
  },

  cadastrarItem(dados) {
    return requisicao("/itens", {
      method: "POST",
      body: JSON.stringify(dados),
    });
  },
  atualizarItem(id, dados) {
    return requisicao(`/itens/${id}`, {
      method: "PUT",
      body: JSON.stringify(dados),
    });
  },
  desativarItem(id) {
    return requisicao(`/itens/${id}/desativar`, {
      method: "PATCH",
    });
  },
  listarFamilias() {
    return requisicao("/familias");
  },
  cadastrarFamilia(dados) {
    return requisicao("/familias", {
      method: "POST",
      body: JSON.stringify(dados),
    });
  },

  atualizarFamilia(id, dados) {
    return requisicao(`/familias/${id}`, {
      method: "PUT",
      body: JSON.stringify(dados),
    });
  },

  desativarFamilia(id) {
    return requisicao(`/familias/${id}/desativar`, {
      method: "PATCH",
    });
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
