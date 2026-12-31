import connection from "../config/database.js"
import { RowDataPacket } from "mysql2"

export async function vagasOcupadas(){
    const [result] = await connection.query<RowDataPacket[]>(
`
select vagas_ocupadas.numero,CadastroCliente.tempo,CadastroCliente.entrada 
            FROM vagas_ocupadas INNER JOIN CadastroCliente 
            ON vagas_ocupadas.cliente_id = CadastroCliente.id`
    )

    return result
}