import connection from "../config/database.js"


export async function cadastra_fucionario(email: string){
  const [existente] = await connection.query(
    "SELECT email,senha FROM cadastra_fucionario WHERE email = ?",
    [email]
);



return existente;
}