
import connection from "../config/database.js"


export async function EncontraMotorista(nome: string){
    const [result] = await connection.query(
`
select nome.telefone,placa,tempo,entrada from cadastrocliente where nome = ?`,
[nome]
    )

    return result
}