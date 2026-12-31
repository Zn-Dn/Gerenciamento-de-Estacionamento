import { RowDataPacket,ResultSetHeader} from "mysql2";
import connection from "../config/database.js";



export async function verificarAdm(email:string){
const [result] = await connection.query<RowDataPacket[]>(`
    select senha,role from cadastra_funcionario where email = ?
    
    `,[email]

)

return result
}

export  async function  cadastraFuncionario(nome:string,email:string,senha:string) {
   const [result]  = await connection.query<ResultSetHeader>(`
    insert into cadastra_funcionario(nome,email,senha) values(?,?,?)
    
    `,[nome,email,senha])

return result
}