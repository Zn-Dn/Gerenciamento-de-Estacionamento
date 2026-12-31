import type { Request, Response,NextFunction } from "express";
import { autenticar } from "../services/auth.service.js";
import {AppError} from "../errors/AppError.js"
interface LoginBody {
  email?: unknown;
  senha?: unknown;
}



export async function login(req: Request, res: Response,next:NextFunction): Promise<void> {
  try {
    const { email, senha } = (req.body ?? {}) as LoginBody;

    if (typeof email !== "string" || typeof senha !== "string" || !email || !senha) {
      throw new AppError("Email e senha são obrigatórios",400)
      
    }

    const token = await autenticar(email, senha);

    if (!token) {
      throw new AppError("Email ou senha inválidos",401)
      
    }

    res.status(200).json({ status: true, mensagem: "Login realizado com sucesso", token });
  } catch (erro: unknown) {
    console.error("Erro no login:", erro);
   return next(erro)
  }
}