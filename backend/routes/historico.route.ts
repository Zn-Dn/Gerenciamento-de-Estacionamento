import Router from "express";
import { getHistorico } from "../controllers/historico.controller.js";
import {verificarToken} from "../middlewares/autenticar.js"
const router = Router();

router.get("/historico", verificarToken, getHistorico);

export default router;