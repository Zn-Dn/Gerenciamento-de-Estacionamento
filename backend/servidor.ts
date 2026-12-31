import express, { Request, Response } from "express";
import bcrypt from "bcrypt";
import  connection  from "./config/database.js";

const app = express();

app.use(express.json());

app.post("/cadastro/adm", async (req: Request, res: Response) => {
    const {nome,email,senha} = req.body

    if (!nome || !email || !senha) {
        return res.status(400).json({ mensagem: "Preencha todos os campos." });
    }

    try {
        const senhaHash = await bcrypt.hash(senha, 10);

        await connection.query(
            "INSERT INTO cadastra_funcionario (nome, email, senha) VALUES (?, ?, ?)",
            [nome, email, senhaHash]
        );

        return res.status(201).json({ mensagem: "Administrador cadastrado." });
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: "Erro ao cadastrar administrador." });
    }
});

app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000");
});