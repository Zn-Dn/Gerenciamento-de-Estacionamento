import type { Request, Response } from "express";
import { autenticar } from "../services/auth.service.js";

interface LoginBody {
  email?: unknown;
  senha?: unknown;
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, senha } = (req.body ?? {}) as LoginBody;

    if (typeof email !== "string" || typeof senha !== "string" || !email || !senha) {
      res.status(400).json({ erro: "Email e senha são obrigatórios" });
      return;
    }

    const token = await autenticar(email, senha);

    if (!token) {
      res.status(401).json({ erro: "Email ou senha inválidos" });
      return;
    }

    res.json({ status: true, mensagem: "Login realizado com sucesso", token });
  } catch (erro: unknown) {
    console.error("Erro no login:", erro);
    res.status(500).json({ erro: "Erro ao realizar login" });
  }
}