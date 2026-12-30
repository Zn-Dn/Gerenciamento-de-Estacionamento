import connection from "../config/database.js";
import {
    buscarClienteDaVaga,
    listarVagasOcupadas,
    removerClientePorId,
    removerVaga
} from "../repositories/vagas.repository.js";
import { TOTAL_VAGAS } from "../config/estacionamento.js";
export async function liberarVaga(numero:number) {
    const tx = await connection.getConnection();

    try {
        await tx.beginTransaction();

        const vaga = await buscarClienteDaVaga(tx, numero);

        if (!vaga) {
            await tx.rollback();
            return 0;
        }

        await removerVaga(tx, numero);
        await removerClientePorId(tx, vaga.cliente_id);

        await tx.commit();
        
        return 1;
    } catch (erro) {
        await tx.rollback();
        throw erro;
    } finally {
        tx.release();
    }
}

export function obterVagasOcupadas() {
    return listarVagasOcupadas();
}

export function numeroDeVagaValido(numero:number) {
    return Number.isInteger(numero) && numero >= 1 && numero <= TOTAL_VAGAS;
}