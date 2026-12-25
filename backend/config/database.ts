import "dotenv/config";
import mysql from "mysql2/promise";

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;

if (!DB_HOST?.trim()) throw new Error("DB_HOST não configurado");
if (!DB_USER?.trim()) throw new Error("DB_USER não configurado");
if (!DB_NAME?.trim()) throw new Error("DB_NAME não configurado");
if (DB_PASSWORD === undefined) throw new Error("DB_PASSWORD não configurado");

const port = Number(DB_PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("DB_PORT deve ser um inteiro entre 1 e 65535");
}

const connection = mysql.createPool({
    host: DB_HOST,
    port,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    allowPublicKeyRetrieval: true
});

export default connection;
