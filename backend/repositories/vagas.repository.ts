import connection from "../config/database.js";
import type { PoolConnection, RowDataPacket,ResultSetHeader } from "mysql2/promise";

export async function listarVagasOcupadas() {
    const [linha] = await connection.query<RowDataPacket[]>(`SELECT vagas_ocupadas.id AS numero,
               vagas_ocupadas.cliente_id,
               cadastrocliente.duracao AS tempo,
               cadastrocliente.entrada
        FROM vagas_ocupadas
        INNER JOIN cadastrocliente
        ON vagas_ocupadas.cliente_id = cadastrocliente.id`)
        return linha
}

export async function buscarClienteDaVaga(tx: PoolConnection, numero: number) {
    const [linhas] = await tx.query<RowDataPacket[]>(
        "SELECT cliente_id FROM vagas_ocupadas WHERE id = ?",
        [numero]
    );

    return linhas[0];
}

export function removerVaga(tx: PoolConnection, ocupacaoId: number) {
    return tx.query<ResultSetHeader>(
        "DELETE FROM vagas_ocupadas WHERE id = ?",
        [ocupacaoId]
    );
}

export function removerClientePorId(tx: PoolConnection, clienteId: number) {
    return tx.query<ResultSetHeader>(
        "DELETE FROM CadastroCliente WHERE id = ?",
        [clienteId]
    );
}