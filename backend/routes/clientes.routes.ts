import {verificarToken} from "../middlewares/autenticar.js"

import { Router } from "express";
import {
    cadastrar,
    dadosCliente,
    deletarMotorista,
    encontrarMotorista
} from "../controllers/clientes.controller.js";

const router = Router();

router.post("/Cadastro",verificarToken,cadastrar);
router.get("/encontraMotorista",verificarToken,encontrarMotorista);
router.delete("/deletamotorista/:nomedomotorista",verificarToken,deletarMotorista);
router.get("/dadosCliente/:numero",verificarToken,dadosCliente);

export default router;



