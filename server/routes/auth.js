import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db.js";

const router = express.Router();

// Login de voluntários
router.post("/login", async (req, res) => {
  try {
    const { email, senha } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof senha !== "string" ||
      email.trim() === "" ||
      senha === ""
    ) {
      return res.status(400).json({
        mensagem: "Informe o e-mail e a senha.",
      });
    }

    const [voluntarios] = await db.query(
      `SELECT
        id_voluntario,
        nome,
        email,
        senha_hash,
        situacao
       FROM VOLUNTARIO
       WHERE email = ?`,
      [email.trim().toLowerCase()],
    );

    if (voluntarios.length === 0) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos.",
      });
    }

    const voluntario = voluntarios[0];

    const senhaValida = await bcrypt.compare(senha, voluntario.senha_hash);

    if (!senhaValida) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos.",
      });
    }

    if (voluntario.situacao !== "ATIVO") {
      return res.status(403).json({
        mensagem: "Este voluntário está inativo.",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET não configurada.");

      return res.status(500).json({
        mensagem: "Erro na configuração da autenticação.",
      });
    }

    const token = jwt.sign(
      {
        id_voluntario: voluntario.id_voluntario,
        nome: voluntario.nome,
        email: voluntario.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );

    return res.status(200).json({
      mensagem: "Login realizado com sucesso.",
      token,
      voluntario: {
        id_voluntario: voluntario.id_voluntario,
        nome: voluntario.nome,
        email: voluntario.email,
      },
    });
  } catch (erro) {
    console.error("Erro ao realizar login:", erro.message);

    return res.status(500).json({
      mensagem: "Não foi possível realizar o login.",
    });
  }
});

export default router;
