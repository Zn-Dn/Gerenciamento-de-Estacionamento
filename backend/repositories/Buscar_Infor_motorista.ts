import connection from "../database/connection.js"


export async function InforMotorista(){
    const [result] = await connection.query(
`
select
CadastroCliente.nome,
CadastroCliente.telefone,
CadastroCliente.tempo,
CadastroCliente.placa,
CadastroCliente.modelo,
CadastroCliente.entrada  FROM vagas_ocupadas 
INNER JOIN CadastroCliente 
ON vagas_ocupadas.cliente_id = CadastroCliente.id
WHERE vagas_ocupadas.numero = ?
            `
    )

    return result
}