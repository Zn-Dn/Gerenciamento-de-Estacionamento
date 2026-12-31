import {verificarToken} from "../middlewares/autenticar.js"
import Router from "express"
import {AdicionarFuncionario} from "../controllers/cadastrarFuncionario.controller.js"
const route = Router()

route.post("/cadastro/funcionario",verificarToken,AdicionarFuncionario)

export default route




