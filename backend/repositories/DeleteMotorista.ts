import { ResultSetHeader } from "mysql2"

import connection from "../config/database.js"


export async function EncontraMotorista(nome: string){
    const [result] = await connection.query<ResultSetHeader>(
`
delete from vagas_ocupadas where cliente_id in 
(select id from cadastrocliente where nome = ?)`,
[nome]
    )

    return result
}