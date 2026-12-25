import { Router } from "express";
import {
    cadastrar,
    dadosCliente,
    deletarMotorista,
    encontrarMotorista
} from "../controllers/clientes.controller.js";

const router = Router();

router.post("/Cadastro", cadastrar);
router.get("/encontraMotorista", encontrarMotorista);
router.delete("/deletamotorista/:nomedomotorista", deletarMotorista);
router.get("/dadosCliente/:numero", dadosCliente);

export default router;



// Lucas Ferreira