import express from "express";
import { db } from "../db.js";
import { validarCadastroDoacao, validarItensDoacao } from "../validacao.js";

const router = express.Router();

// Listar todas as doações
router.get("/", async (req, res) => {
  try {
    const [doacoes] = await db.query(
      `SELECT
        d.id_doacao,
        d.id_voluntario,
        v.nome AS nome_voluntario,
        d.data_recebimento,
        d.observacao
       FROM DOACAO d
       INNER JOIN VOLUNTARIO v
         ON d.id_voluntario = v.id_voluntario
       ORDER BY d.data_recebimento DESC`,
    );

    return res.status(200).json(doacoes);
  } catch (erro) {
    console.error("Erro ao listar doações:", erro);
    return res.status(500).json({
      mensagem: "Erro interno ao listar doações.",
    });
  }
});

// Consultar uma doação pelo ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        mensagem: "ID da doação inválido.",
      });
    }

    const [doacoes] = await db.query(
      `SELECT
        d.id_doacao,
        d.id_voluntario,
        v.nome AS nome_voluntario,
        d.data_recebimento,
        d.observacao
       FROM DOACAO d
       INNER JOIN VOLUNTARIO v
         ON d.id_voluntario = v.id_voluntario
       WHERE d.id_doacao = ?`,
      [id],
    );

    if (doacoes.length === 0) {
      return res.status(404).json({
        mensagem: "Doação não encontrada.",
      });
    }

    return res.status(200).json(doacoes[0]);
  } catch (erro) {
    console.error("Erro ao consultar doação:", erro);
    return res.status(500).json({
      mensagem: "Erro interno ao consultar doação.",
    });
  }
});

// Cadastrar uma doação
// Cadastrar uma doação com todos os seus itens
router.post("/", async (req, res) => {
  let conexao;

  try {
    const validacao = validarCadastroDoacao(req.body);

    if (!validacao.valido) {
      return res.status(400).json({
        mensagem: validacao.mensagem,
      });
    }

    const { id_voluntario, observacao, itens } = req.body;

    const validacaoItens = validarItensDoacao(itens);

    if (!validacaoItens.valido) {
      return res.status(400).json({
        mensagem: validacaoItens.mensagem,
      });
    }

    conexao = await db.getConnection();

    await conexao.beginTransaction();

    const [voluntarios] = await conexao.query(
      `SELECT id_voluntario, situacao
       FROM VOLUNTARIO
       WHERE id_voluntario = ?`,
      [id_voluntario],
    );

    if (voluntarios.length === 0) {
      await conexao.rollback();

      return res.status(404).json({
        mensagem: "Voluntário não encontrado.",
      });
    }

    if (voluntarios[0].situacao !== "ATIVO") {
      await conexao.rollback();

      return res.status(409).json({
        mensagem: "Não é possível registrar doação com voluntário inativo.",
      });
    }

    for (const item of itens) {
      const [produtos] = await conexao.query("SELECT id_item FROM ITEM WHERE id_item = ?", [
        item.id_item,
      ]);

      if (produtos.length === 0) {
        await conexao.rollback();

        return res.status(404).json({
          mensagem: `Item ${item.id_item} não encontrado.`,
        });
      }
    }

    const [resultadoDoacao] = await conexao.query(
      `INSERT INTO DOACAO (id_voluntario, observacao)
       VALUES (?, ?)`,
      [id_voluntario, observacao || null],
    );

    const id_doacao = resultadoDoacao.insertId;

    for (const item of itens) {
      await conexao.query(
        `INSERT INTO ITEM_DOACAO (
          id_doacao,
          id_item,
          quantidade,
          data_validade
        ) VALUES (?, ?, ?, ?)`,
        [id_doacao, item.id_item, Number(item.quantidade), item.data_validade || null],
      );
    }

    await conexao.commit();

    return res.status(201).json({
      mensagem: "Doação registrada com sucesso.",
      id_doacao,
    });
  } catch (erro) {
    if (conexao) {
      await conexao.rollback();
    }

    console.error("Erro ao cadastrar doação:", erro);

    return res.status(500).json({
      mensagem: "Erro interno ao cadastrar doação.",
    });
  } finally {
    if (conexao) {
      conexao.release();
    }
  }
});

export default router;
