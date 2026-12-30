import connection from "../config/database.js"


export async function buscarNumeroMototrista(id:number){
    const [result] = await connection.query(`
        select id,telefone from cadastrocliente where id = ?
        `,
  [id]  )

  return result
}