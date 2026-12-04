import "dotenv/config";
import express from "express";
import { db } from "./db.js";
import voluntariosRoutes from "./routes/voluntarios.js";
import familiasRoutes from "./routes/familias.js";
import categoriasRoutes from "./routes/categorias.js";
import itensRoutes from "./routes/itens.js";
import doacoesRoutes from "./routes/doacoes.js";
import itensDoacaoRoutes from "./routes/itensDoacao.js";
import movimentacoesRoutes from "./routes/movimentacoes.js";
import assistenciasRoutes from "./routes/assistencias.js";
import authRoutes from "./routes/auth.js";
import { autenticarToken } from "./middleware/auth.js";

const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/doacoes", autenticarToken, doacoesRoutes);
app.use("/api/itens-doacao", autenticarToken, itensDoacaoRoutes);
app.use("/api/movimentacoes", autenticarToken, movimentacoesRoutes);
app.use("/api/assistencias", autenticarToken, assistenciasRoutes);
app.use("/api/itens", autenticarToken, itensRoutes);
app.use("/api/voluntarios", autenticarToken, voluntariosRoutes);
app.use("/api/familias", autenticarToken, familiasRoutes);
app.use("/api/categorias", autenticarToken, categoriasRoutes);

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "ONG SSVP",
    hora: new Date().toISOString(),
  });
});

// Teste de conexão com o MySQL
app.get("/api/db-test", async (req, res) => {
  try {
    const [resultado] = await db.query("SELECT VERSION() AS versao");

    res.json({
      status: "conectado",
      banco: "ong_ssvp",
      versao_mysql: resultado[0].versao,
    });
  } catch (erro) {
    console.error("Erro na conexão com MySQL:", erro.message);

    res.status(500).json({
      status: "erro",
      mensagem: "Não foi possível conectar ao banco de dados.",
    });
  }
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});
