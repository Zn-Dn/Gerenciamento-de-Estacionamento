import {verificarToken} from "../middlewares/autenticar.js"
import { Router } from "express";
import {
    deletarVaga,
    vagasOcupadas
} from "../controllers/vagas.controller.js";

const router = Router();

router.get("/vagas/ocupadas",verificarToken,vagasOcupadas);
router.delete("/vagas/:numero",verificarToken,deletarVaga);

export default router;
