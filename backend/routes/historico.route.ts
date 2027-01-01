import Router from "express";
import { getHistorico } from "../controllers/historico.controller.js";
const router = Router();

router.get("/historico", getHistorico);

export default router;