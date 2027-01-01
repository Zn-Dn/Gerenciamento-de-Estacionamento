import {verificarToken} from "../middlewares/autenticar.js"
import { Router } from "express";
import {logoutUser} from "../controllers/logout.controller.js"
const route = Router()

route.post("/logout",verificarToken,logoutUser)

export default route