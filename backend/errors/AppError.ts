export class AppError extends Error{
statuscode:number
    constructor(mensagem:string,statuscode:number = 500){
super(mensagem)

this.statuscode = statuscode
    }
}