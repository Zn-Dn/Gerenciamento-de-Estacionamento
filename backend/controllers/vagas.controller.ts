import { Request,Response,NextFunction } from "express";
import { AppError } from "../errors/AppError.js";

import {
    liberarVaga,
    numeroDeVagaValido,
    obterVagasOcupadas
} from "../services/vagas.service.js";
 
export async function vagasOcupadas(req:Request, res:Response,next:NextFunction) {
    try {
        const linhas = await obterVagasOcupadas();


        res.status(200).json({ status: true, ocupadas: linhas });
    } catch (erro:unknown) {
        console.log("ERRO REAL ao listar vagas:", erro);
     return  next(erro)
    }
}

export async function deletarVaga(req:Request, res:Response,next:NextFunction) {
    try {
        const numero = Number(req.params.numero);

        if (!numeroDeVagaValido(numero)) {
            throw new AppError("Número de vaga inválido", 400);
            
        }

        const apagou = await liberarVaga(numero);

        if (!apagou) {
             throw new AppError("Essa vaga não está ocupada", 404);
           
        }

        res.json({ status: true, mensagem: "Vaga liberada" });
    } catch (erro:unknown) {
        console.log("ERRO REAL ao liberar vaga:", erro);
      return next(erro)
    }
}
