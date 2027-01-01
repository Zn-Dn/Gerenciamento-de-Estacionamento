import { Request,Response,NextFunction } from 'express' 

import {buscarNumeroMototrista} from '../repositories/buscarTelefone.repository.js'

export async function enviarMensagem_controller(req:Request,res:Response,next:NextFunction){
       
      try{
    const {id} = req.body

     if (typeof id !== "string" || !/^\d+$/.test(id) || Number(id) <= 0) {
    return res.status(400).json({
      mensagem: "Informe um ID válido.",
    });
  }


     const numeroTeleforn = await buscarNumeroMototrista(Number(id));

res.status(200).json({
    mensagem:"telefone Encontrando",
    telefone:numeroTeleforn
})
    
    }
    catch(erro){
console.error(erro)

return next(erro)

    }

    
}