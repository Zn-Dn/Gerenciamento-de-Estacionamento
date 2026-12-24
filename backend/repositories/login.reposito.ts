
import connection from "../database/connection.js"


export async function loginFuncionario(email: string, senha: string){
    const [result] = await connection.query(
`
select email,senha from cadastro_funcionario where email = ? and senha = ?`,
[email,senha]
    )

    return result
}