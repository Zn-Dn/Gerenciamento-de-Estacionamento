import { Request, Response } from "express";
import { obterHistorico } from "../repositories/historico.repository.js";
export async function getHistorico(req:Request, res:Response) {


 try{
 const historico = await obterHistorico();

  res.status(200).json(historico);
}
catch (error) {
    return res.status(500).json({mensagem:"Erro ao buscar histórico"});
}
}