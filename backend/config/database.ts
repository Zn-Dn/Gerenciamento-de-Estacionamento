import "dotenv/config";
import mysql from "mysql2/promise";

function obterVariavel(nome: string): string {
    const valor = process.env[nome];

    if (!valor?.trim()) {
        throw new Error(`${nome} não configurado`);
    }

    return valor;
}

const host = obterVariavel("DB_HOST");
const user = obterVariavel("DB_USER");
const database = obterVariavel("DB_NAME");

// A senha pode ser vazia em ambiente local, mas precisa estar declarada
const password = process.env.DB_PASSWORD;
if (password === undefined) {
    throw new Error("DB_PASSWORD não configurado");
}

const port = Number(process.env.DB_PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("DB_PORT deve ser um inteiro entre 1 e 65535");
}

const pool = mysql.createPool({
    host,
    port,
    user,
    password,
    database,
        allowPublicKeyRetrieval: true,
    ssl: process.env.DB_SSL === "true"
        ? { minVersion: "TLSv1.2", rejectUnauthorized: true }
        : undefined
});

export default pool;