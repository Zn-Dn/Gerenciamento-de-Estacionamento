import { Request,Response } from "express";
import {verificarAdm,cadastraFuncionario} from "../repositories/cadastraPeloAdm.js"
import byt from "bcrypt"
interface infor {
    nome:string,
    email:string,
    senhafunc:string,
    emailAdm:string,
    senhaAdm:string
}
export async function AdicionarFuncionario(req:Request,res:Response){
const {nome,email,senhafunc,emailAdm,senhaAdm} = (req.body ?? {} ) as infor

try{


const resultAdm = await verificarAdm(emailAdm);
const admin = resultAdm[0];


if (!admin || !(await byt.compare(senhaAdm, admin.senha))) {
    return res.status(401).json({ mensagem: "Credenciais inválidas" });
}

if (admin.role !== "admin") {
    return res.status(403).json({ mensagem: "Você não tem autorização" });
}

await byt.compare(senhaAdm, admin.senha);



const senhaHasFuncionario = await byt.hash(senhafunc,10)


if(!senhaHasFuncionario){
    throw new Error("Error na senha")
}


const result = await cadastraFuncionario(nome,email,senhaHasFuncionario)

if(result.affectedRows === 0){
  return  res.status(404).json({
        mensagem:"nao foi possivel cadastrar o fucionario"
    })
}

res.status(200).json({
    mensagem:"funcionario cadastrando com sucesso"
})
}
catch (error: unknown) {
    console.error(error);
    return res.status(500).json({
        mensagem: "Erro ao cadastrar funcionário"
    });
}
}