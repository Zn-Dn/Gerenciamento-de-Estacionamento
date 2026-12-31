import { Request,Response,NextFunction } from 'express' 

import {buscarNumeroMototrista} from '../repositories/buscarTelefone.repository.js'

export async function enviarMensagem_controller(req:Request,res:Response,next:NextFunction){
      const {id} = req.body 
      try{
     if(!id){
  res.status(400).json({
    mensagem:"nao foi possivel encontra esse motorista"
})
}


    const numeroTeleforn = await buscarNumeroMototrista(id)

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