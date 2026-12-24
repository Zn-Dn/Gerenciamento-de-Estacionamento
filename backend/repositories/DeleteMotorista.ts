import connection from "../database/connection.js"


export async function EncontraMotorista(nome: string){
    const [result] = await connection.query(
`
delete from vagas_ocupadas where cliente_id in 
(select id from cadastrocliente where nome = ?)`,
[nome]
    )

    return result
}