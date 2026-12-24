import connection from "../database/connection.js"


export async function cadastra_fucionario(email: string){
  const [existente] = await connection.query(
    "SELECT email,senha FROM cadastro_fucionario WHERE email = ?",
    [email]
);



return existente;
}