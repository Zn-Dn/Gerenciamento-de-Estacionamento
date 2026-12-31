import {verificarToken} from "../middlewares/autenticar.js"
import { Router } from "express";
import {enviarMensagem_controller} from "../controllers/entrarContato.controller.js"
const route = Router()

route.get("/contato",verificarToken,enviarMensagem_controller)

export default route