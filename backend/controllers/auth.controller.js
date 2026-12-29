import { autenticar } from "../services/auth.service.js";

export async function login(req, res) {
    try {
        const { email, senha } = req.body;

 console.log("E-mail recebido:", email);

        if (!email || !senha) {
            return res.status(400).json({ erro: "Email e senha são obrigatórios" });
        }
       


        const token = await autenticar(email, senha);

        if (!token) {
            return res.status(401).json({ erro: "Email ou senha inválidos" });
        }

        res.json({ mensagem: "Login realizado com sucesso", status: true, token });
    } catch (erro) {
         console.error("Erro no login:", erro);
         
        console.log("ERRO REAL no login:", erro.message);
        res.status(500).json({ erro: "Erro ao realizar login" });
    }
}
