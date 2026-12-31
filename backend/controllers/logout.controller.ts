
import { Request, Response, NextFunction } from "express";
import { inseriToken } from "../repositories/inserirTokenNaBlacklist.js";

export async function logoutUser(req: Request,res: Response,next: NextFunction
) {
  try {
    const token = req.headers.authorization!.split(" ")[1]!;

    await inseriToken(token);

    return res.status(200).json({ mensagem: "Logout realizado" });
  } catch (erro) {
    return next(erro);
  }
}