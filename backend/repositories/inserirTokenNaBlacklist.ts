import connection from "../config/database.js";
import type { PoolConnection, RowDataPacket,ResultSetHeader } from "mysql2/promise";



export async function  inseriToken(token:string){
    const [result] = await connection.query<ResultSetHeader>(
        `insert into tokenUsando(token) values(?)
        `,[token]

    )
}

export async function buscarToken(token: string): Promise<boolean> {
  const [linhas] = await connection.query<RowDataPacket[]>(
    `SELECT EXISTS(SELECT 1 FROM tokenUsando WHERE token = ?) AS revogado`,
    [token]
  );

  return Boolean(linhas[0]?.revogado);
}