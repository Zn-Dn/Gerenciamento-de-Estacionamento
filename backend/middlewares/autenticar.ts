import {buscarToken} from "../repositories/inserirTokenNaBlacklist.js"
import { Request,Response,NextFunction } from "express";
import "dotenv/config"
import JWT from "jsonwebtoken"
import {AppError} from "../errors/AppError.js"


export async function verificarToken(req:Request,res:Response,next:NextFunction){

const [tipo, token] = req.headers.authorization?.split(" ") ?? [];

if (tipo !== "Bearer" || !token) {
  return res.status(401).json({ mensagem: "Token não informado ou inválido" });

}


try{

   const JWT_SECRET = process.env.JWT_SECRET

    if(!JWT_SECRET){
        throw new Error("JWT_SECRET nao definido")
    }


JWT.verify(token,JWT_SECRET)


const tokenRevogado = await buscarToken(token);


if (tokenRevogado) {
    throw new AppError("Token revogado",401)
    
}
}
catch(erro){
    return next(erro)
}
 
return next();
}