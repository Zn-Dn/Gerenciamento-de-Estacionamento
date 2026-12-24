import connection from "../database/connection.js"


export async function vagasOcupadas(){
    const [result] = await connection.query(
`
select vagas_ocupadas.numero,CadastroCliente.tempo,CadastroCliente.entrada 
            FROM vagas_ocupadas INNER JOIN CadastroCliente 
            ON vagas_ocupadas.cliente_id = CadastroCliente.id`
    )

    return result
}