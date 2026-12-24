import connection from "../database/connection.js"


export async function Avisos(){
    const [result] = await connection.query(
`
 SELECT CadastroCliente.id, CadastroCliente.nome, CadastroCliente.telefone,
                   CadastroCliente.entrada, CadastroCliente.tempo
            FROM vagas_ocupadas
            INNER JOIN CadastroCliente ON vagas_ocupadas.cliente_id = CadastroCliente.id
            WHERE CadastroCliente.avisado = 0`
            
    )

    return result
}



export async function atualisar_Status_Aviso(id:number){
    const [result] = await connection.query(
`
UPDATE CadastroCliente SET avisado = 1 WHERE id = ?`,[id]
    )

    return result
}