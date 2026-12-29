import {
    liberarVaga,
    numeroDeVagaValido,
    obterVagasOcupadas
} from "../services/vagas.service.js";
 
export async function vagasOcupadas(req, res) {
    try {
        const linhas = await obterVagasOcupadas();


        res.status(200).json({ status: true, ocupadas: linhas });
    } catch (erro) {
        console.log("ERRO REAL ao listar vagas:", erro.message);
        res.status(500).json({ erro: "Erro ao listar vagas" });
    }
}

export function deletarVaga(req, res) {
    try {
        const numero = Number(req.params.numero);

        if (!numeroDeVagaValido(numero)) {
            return res.status(400).json({ erro: "Número de vaga inválido" });
        }

        const apagou = liberarVaga(numero);

        if (!apagou) {
            return res.status(404).json({ erro: "Essa vaga não está ocupada" });
        }

        res.json({ status: true, mensagem: "Vaga liberada" });
    } catch (erro) {
        console.log("ERRO REAL ao liberar vaga:", erro.message);
        res.status(500).json({ erro: "Erro ao liberar vaga" });
    }
}
