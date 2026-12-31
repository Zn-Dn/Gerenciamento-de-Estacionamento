import { Request,Response,NextFunction } from "express";
import {verificarAdm,cadastraFuncionario} from "../repositories/cadastraPeloAdm.js"
import byt from "bcrypt"
import { AppError } from "../errors/AppError.js";
interface infor {
    nome:string,
    email:string,
    senhafunc:string,
    emailAdm:string,
    senhaAdm:string
}
export async function AdicionarFuncionario(req:Request,res:Response,next:NextFunction){
const {nome,email,senhafunc,emailAdm,senhaAdm} = (req.body ?? {} ) as infor

try{


const resultAdm = await verificarAdm(emailAdm);
const admin = resultAdm[0];


if (!admin || !(await byt.compare(senhaAdm, admin.senha))) {
    throw new AppError("Credenciais inválidas",401)
  
}

if (admin.role !== "admin") {
    throw new AppError("Você não tem autorização",403)
    
}

await byt.compare(senhaAdm, admin.senha);



const senhaHasFuncionario = await byt.hash(senhafunc,10)


if(!senhaHasFuncionario){
    throw new Error("Error na senha")
}


const result = await cadastraFuncionario(nome,email,senhaHasFuncionario)

if(result.affectedRows === 0){
    throw new AppError("nao foi possivel cadastrar o fucionario",404)
  
    
}

res.status(200).json({
    mensagem:"funcionario cadastrando com sucesso"
})
}
catch (error: unknown) {
    console.error(error);
    return next(error)
}
}