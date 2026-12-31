
import {AppError} from '../errors/AppError.js'
import { Request,Response,NextFunction } from 'express'
export function estruturaError(err:Error,req:Request,res:Response,next:NextFunction){
if (err instanceof AppError) {
    return res.status(err.statuscode).json({
        mensagem: err.message
    });
}

res.status(500).json({
    erro:"Error interno no servidor"
})
}