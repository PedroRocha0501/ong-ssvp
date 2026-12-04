import express from "express";
import { db } from "../db.js";

const router = express.Router();

const TIPOS_ASSISTENCIA = [
  "DOACAO_ALIMENTOS",
  "DOACAO_ROUPAS",
  "PRODUTOS_HIGIENE",
  "ORIENTACAO_SOCIAL",
  "OUTROS",
];

// Listar assistências
router.get("/", async (req, res) => {
  try {
    const [assistencias] = await db.query(
      `SELECT
        a.id_assistencia,
        a.data_atendimento,
        a.tipo_assistencia,
        a.identificacao_destinatario,
        a.descricao,
        a.id_familia,
        f.nome_responsavel,
        a.id_voluntario,
        v.nome AS nome_voluntario
       FROM ASSISTENCIA a
       LEFT JOIN FAMILIA f
         ON a.id_familia = f.id_familia
       INNER JOIN VOLUNTARIO v
         ON a.id_voluntario = v.id_voluntario
       ORDER BY a.data_atendimento DESC`,
    );

    return res.status(200).json(assistencias);
  } catch (erro) {
    console.error("Erro ao listar assistências:", erro.message);

    return res.status(500).json({
      mensagem: "Não foi possível consultar as assistências.",
    });
  }
});

// Consultar assistência por ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        mensagem: "Informe um ID válido.",
      });
    }

    const [assistencias] = await db.query(
      `SELECT
        a.id_assistencia,
        a.data_atendimento,
        a.tipo_assistencia,
        a.identificacao_destinatario,
        a.descricao,
        a.id_familia,
        f.nome_responsavel,
        a.id_voluntario,
        v.nome AS nome_voluntario
       FROM ASSISTENCIA a
       LEFT JOIN FAMILIA f
         ON a.id_familia = f.id_familia
       INNER JOIN VOLUNTARIO v
         ON a.id_voluntario = v.id_voluntario
       WHERE a.id_assistencia = ?`,
      [id],
    );

    if (assistencias.length === 0) {
      return res.status(404).json({
        mensagem: "Assistência não encontrada.",
      });
    }

    return res.status(200).json(assistencias[0]);
  } catch (erro) {
    console.error("Erro ao consultar assistência:", erro.message);

    return res.status(500).json({
      mensagem: "Não foi possível consultar a assistência.",
    });
  }
});

// Cadastrar assistência
router.post("/", async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        mensagem: "Informe os dados da assistência em formato válido.",
      });
    }

    const { id_familia, id_voluntario, tipo_assistencia, identificacao_destinatario, descricao } =
      req.body;

    const familiaInformada = id_familia !== undefined && id_familia !== null && id_familia !== "";

    const destinatario =
      typeof identificacao_destinatario === "string" ? identificacao_destinatario.trim() : "";

    if (!Number.isSafeInteger(Number(id_voluntario)) || Number(id_voluntario) <= 0) {
      return res.status(400).json({
        mensagem: "Informe um voluntário válido.",
      });
    }

    if (!TIPOS_ASSISTENCIA.includes(tipo_assistencia)) {
      return res.status(400).json({
        mensagem: "Informe um tipo de assistência válido.",
      });
    }

    if (
      familiaInformada &&
      (!Number.isSafeInteger(Number(id_familia)) || Number(id_familia) <= 0)
    ) {
      return res.status(400).json({
        mensagem: "Informe uma família válida.",
      });
    }

    if (!familiaInformada && !destinatario) {
      return res.status(400).json({
        mensagem: "Informe uma família cadastrada ou identifique o destinatário.",
      });
    }

    if (destinatario.length > 150) {
      return res.status(400).json({
        mensagem: "A identificação do destinatário deve ter até 150 caracteres.",
      });
    }

    if (descricao !== undefined && descricao !== null && typeof descricao !== "string") {
      return res.status(400).json({
        mensagem: "Informe uma descrição válida.",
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

    if (familiaInformada) {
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
    }

    const [resultado] = await db.query(
      `INSERT INTO ASSISTENCIA (
        id_familia,
        id_voluntario,
        tipo_assistencia,
        identificacao_destinatario,
        descricao
      ) VALUES (?, ?, ?, ?, ?)`,
      [
        familiaInformada ? id_familia : null,
        id_voluntario,
        tipo_assistencia,
        familiaInformada ? null : destinatario,
        descricao?.trim() || null,
      ],
    );

    return res.status(201).json({
      mensagem: "Assistência cadastrada com sucesso.",
      id_assistencia: resultado.insertId,
    });
  } catch (erro) {
    console.error("Erro ao cadastrar assistência:", erro.message);

    return res.status(500).json({
      mensagem: "Não foi possível cadastrar a assistência.",
    });
  }
});

export default router;
