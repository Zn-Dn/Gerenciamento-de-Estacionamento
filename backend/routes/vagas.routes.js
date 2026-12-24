import { Router } from "express";
import {
    deletarVaga,
    vagasOcupadas
} from "../controllers/vagas.controller.js";

const router = Router();

router.get("/vagas/ocupadas", vagasOcupadas);
router.delete("/vagas/:numero", deletarVaga);

export default router;
