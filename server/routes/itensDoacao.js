import express from "express";
import { db } from "../db.js";

const router = express.Router();

// Listar os itens de uma doação
router.get("/:id_doacao", async (req, res) => {
  try {
    const { id_doacao } = req.params;

    if (!/^[1-9]\d*$/.test(id_doacao)) {
      return res.status(400).json({
        mensagem: "ID da doação inválido.",
      });
    }

    const [itens] = await db.query(
      `SELECT
      id_item_doacao,
      id_doacao,
      ITEM_DOACAO.id_item,
      ITEM.nome AS nome_item,
      ITEM.unidade_medida,
      ITEM_DOACAO.quantidade,
      ITEM_DOACAO.data_validade
      FROM ITEM_DOACAO
      INNER JOIN ITEM
      ON ITEM.id_item = ITEM_DOACAO.id_item
      WHERE ITEM_DOACAO.id_doacao = ?
      ORDER BY ITEM_DOACAO.id_item_doacao ASC`,
      [id_doacao],
    );

    return res.status(200).json(itens);
  } catch (erro) {
    console.error("Erro ao listar itens da doação:", erro);

    return res.status(500).json({
      mensagem: "Erro interno ao listar itens da doação.",
    });
  }
});
// Cadastrar item em uma doação
router.post("/", async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        mensagem: "Informe os dados do item da doação.",
      });
    }

    const { id_doacao, id_item, quantidade, data_validade } = req.body;

    if (!Number.isInteger(id_doacao) || id_doacao <= 0) {
      return res.status(400).json({
        mensagem: "Informe uma doação válida.",
      });
    }

    if (!Number.isInteger(id_item) || id_item <= 0) {
      return res.status(400).json({
        mensagem: "Informe um item válido.",
      });
    }

    const quantidadeNumerica = Number(quantidade);

    if (
      !Number.isFinite(quantidadeNumerica) ||
      quantidadeNumerica <= 0 ||
      quantidadeNumerica > 9999999.999
    ) {
      return res.status(400).json({
        mensagem: "Informe uma quantidade válida.",
      });
    }

    if (data_validade !== undefined && data_validade !== null && data_validade !== "") {
      if (typeof data_validade !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data_validade)) {
        return res.status(400).json({
          mensagem: "Informe uma data de validade válida.",
        });
      }

      const data = new Date(`${data_validade}T00:00:00Z`);

      if (Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== data_validade) {
        return res.status(400).json({
          mensagem: "A data de validade informada não existe.",
        });
      }
    }

    const [doacoes] = await db.query("SELECT id_doacao FROM DOACAO WHERE id_doacao = ?", [
      id_doacao,
    ]);

    if (doacoes.length === 0) {
      return res.status(404).json({
        mensagem: "Doação não encontrada.",
      });
    }

    const [itens] = await db.query("SELECT id_item FROM ITEM WHERE id_item = ?", [id_item]);

    if (itens.length === 0) {
      return res.status(404).json({
        mensagem: "Item não encontrado.",
      });
    }

    const [resultado] = await db.query(
      `INSERT INTO ITEM_DOACAO (
        id_doacao,
        id_item,
        quantidade,
        data_validade
      ) VALUES (?, ?, ?, ?)`,
      [id_doacao, id_item, quantidadeNumerica, data_validade || null],
    );

    return res.status(201).json({
      mensagem: "Item registrado na doação com sucesso.",
      id_item_doacao: resultado.insertId,
    });
  } catch (erro) {
    console.error("Erro ao cadastrar item da doação:", erro);

    return res.status(500).json({
      mensagem: "Erro interno ao cadastrar item da doação.",
    });
  }
});
export default router;
