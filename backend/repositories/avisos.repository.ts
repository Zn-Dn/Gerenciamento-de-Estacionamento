import connection from "../config/database.js";
import type { RowDataPacket } from "mysql2";


export async function listarAvisosPendentes() {
    const [rows] = await connection.query<RowDataPacket[]>(`
        SELECT CadastroCliente.id, CadastroCliente.nome, CadastroCliente.telefone,
               CadastroCliente.entrada, CadastroCliente.duracao
        FROM vagas_ocupadas
        INNER JOIN CadastroCliente ON vagas_ocupadas.cliente_id = CadastroCliente.id
        WHERE CadastroCliente.avisado = 0
    `);

    return rows;
}

export async function marcarAvisoEnviado(id:number) {
    const [result] = await connection.execute(
        "UPDATE CadastroCliente SET avisado = 1 WHERE id = ?",
        [id]
    );

    return result;
}
