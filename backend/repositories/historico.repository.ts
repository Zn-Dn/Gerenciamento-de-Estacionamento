import { ResultSetHeader, PoolConnection , RowDataPacket } from "mysql2/promise"
import connection from "../config/database.js"
export async function adicionarHistorico(
    tx: PoolConnection,
    nome: string,
    placa: string,
    data_entrada: Date,
    preco: number,
    saida_prevista?: Date
) {
    const [result] = await tx.query<ResultSetHeader>(
        `insert into historico (nome, placa, data_entrada, preco, saida_prevista)
         values (?, ?, ?, ?, ?)`,
        [nome, placa, data_entrada, preco, saida_prevista ?? null]
    )
    return result
}

export async function atualizarHistorico(
    tx: PoolConnection,
    placa: string,
    saidaReal: Date,
    adicional: number
) {
    const [result] = await tx.query<ResultSetHeader>(
        `update historico
         set data_saida_real = ?, adicional = ?
         where placa = ? and data_saida_real is null`,
        [saidaReal, adicional, placa]
    )
    return result
}


export async function obterHistorico() {
    const [rows] = await connection.query<RowDataPacket[]>(
        `select * from historico`
    )
    return rows
}   