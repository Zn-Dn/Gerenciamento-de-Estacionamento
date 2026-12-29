
import connection from "../config/database.js"
import type { RowDataPacket } from "mysql2";

interface FuncionarioLogin extends RowDataPacket {
    id: number;
    email: string;
    senha: string;
}

export async function loginFuncionario(email: string): Promise<FuncionarioLogin | null> {
    const [linhas] = await connection.query<FuncionarioLogin[]>(
        "select id,senha,email from cadastra_funcionario where email = ?",
        [email]
    )

    return linhas[0] ?? null;
}