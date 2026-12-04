import express from "express";
import { db } from "../db.js";

const router = express.Router();

// Consultar estoque disponível por lote
router.get("/estoque", async (req, res) => {
  try {
    const [estoque] = await db.query(
      `SELECT
        i.id_item,
        i.nome AS nome_item,
        i.unidade_medida,
        c.nome AS categoria,
        idc.id_item_doacao,
        idc.id_doacao,
        d.data_recebimento,
        idc.quantidade AS quantidade_recebida,
        idc.data_validade,
        COALESCE(
          SUM(
            CASE
              WHEN me.tipo_movimentacao = 'ENTRADA'
                THEN me.quantidade
              WHEN me.tipo_movimentacao = 'SAIDA'
                THEN -me.quantidade
              ELSE 0
            END
          ), 0
        ) AS saldo_disponivel
       FROM ITEM_DOACAO idc
       INNER JOIN ITEM i
         ON i.id_item = idc.id_item
       INNER JOIN CATEGORIA c
         ON c.id_categoria = i.id_categoria
       INNER JOIN DOACAO d
         ON d.id_doacao = idc.id_doacao
       LEFT JOIN MOVIMENTACAO_ESTOQUE me
         ON me.id_item_doacao = idc.id_item_doacao
       GROUP BY
         i.id_item,
         i.nome,
         i.unidade_medida,
         c.nome,
         idc.id_item_doacao,
         idc.id_doacao,
         d.data_recebimento,
         idc.quantidade,
         idc.data_validade
       ORDER BY
         i.nome ASC,
         idc.data_validade ASC`,
    );

    return res.status(200).json(estoque);
  } catch (erro) {
    console.error("Erro ao consultar estoque:", erro);

    return res.status(500).json({
      mensagem: "Não foi possível consultar o estoque.",
    });
  }
});

// Registrar saída de estoque
router.post("/", async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        mensagem: "Informe os dados da saída.",
      });
    }

    const {
      id_item_doacao,
      id_voluntario,
      id_familia,
      quantidade,
      destino_saida,
      finalidade_saida,
      identificacao_destinatario,
      observacao_saida,
    } = req.body;

    if (!Number.isInteger(id_item_doacao) || id_item_doacao <= 0) {
      return res.status(400).json({
        mensagem: "Informe um lote válido.",
      });
    }

    if (!Number.isInteger(id_voluntario) || id_voluntario <= 0) {
      return res.status(400).json({
        mensagem: "Informe um voluntário válido.",
      });
    }

    const quantidadeNumerica = Number(quantidade);

    if (
      !Number.isFinite(quantidadeNumerica) ||
      quantidadeNumerica <= 0 ||
      quantidadeNumerica > 9999999.999 ||
      String(quantidade).split(".")[1]?.length > 3
    ) {
      return res.status(400).json({
        mensagem: "Informe uma quantidade válida, com até três casas decimais.",
      });
    }

    const destinos = ["FAMILIA_CADASTRADA", "PESSOA_NAO_CADASTRADA", "OUTRA_DESTINACAO"];

    const finalidades = ["DESCARTE", "PERDA", "UTILIZACAO_EM_ATIVIDADES", "OUTROS"];

    if (!destinos.includes(destino_saida)) {
      return res.status(400).json({
        mensagem: "Informe um destino válido.",
      });
    }

    if (!finalidades.includes(finalidade_saida)) {
      return res.status(400).json({
        mensagem: "Informe uma finalidade válida.",
      });
    }

    if (
      observacao_saida !== undefined &&
      observacao_saida !== null &&
      typeof observacao_saida !== "string"
    ) {
      return res.status(400).json({
        mensagem: "A observação deve ser um texto válido.",
      });
    }

    const [lotes] = await db.query(
      "SELECT id_item_doacao FROM ITEM_DOACAO WHERE id_item_doacao = ?",
      [id_item_doacao],
    );

    if (lotes.length === 0) {
      return res.status(404).json({
        mensagem: "Lote não encontrado.",
      });
    }

    const [voluntarios] = await db.query(
      `SELECT id_voluntario
       FROM VOLUNTARIO
       WHERE id_voluntario = ?
         AND situacao = 'ATIVO'`,
      [id_voluntario],
    );

    if (voluntarios.length === 0) {
      return res.status(400).json({
        mensagem: "O voluntário informado não existe ou está inativo.",
      });
    }

    let familia = null;
    let identificacao = null;

    if (destino_saida === "FAMILIA_CADASTRADA") {
      if (!Number.isInteger(id_familia) || id_familia <= 0) {
        return res.status(400).json({
          mensagem: "Selecione uma família cadastrada.",
        });
      }

      const [familias] = await db.query(
        `SELECT id_familia
         FROM FAMILIA
         WHERE id_familia = ?
           AND situacao = 'ATIVA'`,
        [id_familia],
      );

      if (familias.length === 0) {
        return res.status(400).json({
          mensagem: "A família informada não existe ou está inativa.",
        });
      }

      familia = id_familia;
    } else if (destino_saida === "PESSOA_NAO_CADASTRADA") {
      if (
        typeof identificacao_destinatario !== "string" ||
        identificacao_destinatario.trim() === ""
      ) {
        return res.status(400).json({
          mensagem: "Informe a identificação do destinatário.",
        });
      }

      identificacao = identificacao_destinatario.trim();
    } else if (id_familia !== undefined && id_familia !== null) {
      return res.status(400).json({
        mensagem: "Outra destinação não deve possuir família vinculada.",
      });
    }

    const [resultado] = await db.query(
      `INSERT INTO MOVIMENTACAO_ESTOQUE (
        id_item_doacao,
        id_voluntario,
        id_familia,
        tipo_movimentacao,
        quantidade,
        destino_saida,
        finalidade_saida,
        identificacao_destinatario,
        observacao_saida
      ) VALUES (?, ?, ?, 'SAIDA', ?, ?, ?, ?, ?)`,
      [
        id_item_doacao,
        id_voluntario,
        familia,
        quantidadeNumerica,
        destino_saida,
        finalidade_saida,
        identificacao,
        observacao_saida?.trim() || null,
      ],
    );

    return res.status(201).json({
      mensagem: "Saída de estoque registrada com sucesso.",
      id_movimentacao: resultado.insertId,
    });
  } catch (erro) {
    console.error("Erro ao registrar saída de estoque:", erro);

    if (erro.sqlState === "45000" || erro.code === "ER_SIGNAL_EXCEPTION") {
      return res.status(400).json({
        mensagem: erro.sqlMessage || "Não foi possível registrar a saída.",
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao registrar saída de estoque.",
    });
  }
});

export default router;
