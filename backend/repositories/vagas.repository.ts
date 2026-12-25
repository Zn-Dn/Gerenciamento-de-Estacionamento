import connection from "../config/database.js";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";

export function listarVagasOcupadas() {
    return connection.query(`SELECT vagas_ocupadas.numero, CadastroCliente.tempo, CadastroCliente.entrada
        FROM vagas_ocupadas INNER JOIN CadastroCliente
        ON vagas_ocupadas.cliente_id = CadastroCliente.id`);
}

export async function buscarClienteDaVaga(tx: PoolConnection, numero: number) {
    const [linhas] = await tx.query<RowDataPacket[]>(
        "SELECT cliente_id FROM vagas_ocupadas WHERE numero = ?",
        [numero]
    );

    return linhas[0];
}

export function removerVaga(tx: PoolConnection, numero: number) {
    return tx.query(
        "DELETE FROM vagas_ocupadas WHERE numero = ?",
        [numero]
    );
}

export function removerClientePorId(tx: PoolConnection, id: number) {
    return tx.query(
        "DELETE FROM CadastroCliente WHERE id = ?",
        [id]
    );
}