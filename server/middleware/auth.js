import jwt from "jsonwebtoken";

export function autenticarToken(req, res, next) {
  const cabecalho = req.headers.authorization;

  if (!cabecalho || !cabecalho.startsWith("Bearer ")) {
    return res.status(401).json({
      mensagem: "Acesso não autorizado. Informe um token JWT.",
    });
  }

  const token = cabecalho.split(" ")[1];

  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET não configurada.");

    return res.status(500).json({
      mensagem: "Erro na configuração da autenticação.",
    });
  }

  try {
    const dados = jwt.verify(token, process.env.JWT_SECRET);

    req.voluntario = dados;

    return next();
  } catch (erro) {
    return res.status(401).json({
      mensagem: "Token inválido ou expirado.",
    });
  }
}
