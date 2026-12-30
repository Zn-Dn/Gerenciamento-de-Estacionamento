import type { RowDataPacket } from "mysql2";

import {
    listarAvisosPendentes,
    marcarAvisoEnviado
} from "../repositories/avisos.repository.js";

const LIMITE_AVISO = 5 * 60 * 1000;

async function enviarMensagem(telefone:string, texto:string) {
    console.log(`ENVIANDO para ${telefone}: ${texto}`);
}

export async function verificarAvisos() {
    try {
        const agora = Date.now();
        const clientes = await listarAvisosPendentes();

        for (const cliente of clientes) {
            const resto = cliente.entrada + cliente.tempo - agora;

            if (resto < LIMITE_AVISO) {
                const telefone = "55" + cliente.telefone.replace(/\D/g, "");
                const texto = `Olá, ${cliente.nome}! Seu tempo no estacionamento está quase acabando. Se precisar de mais tempo, procure o atendente.`;

                await enviarMensagem(telefone, texto);
                await marcarAvisoEnviado(cliente.id);
            }
        }
    } catch (erro:unknown) {
        console.log("ERRO REAL ao verificar avisos:", erro);
    }
}
