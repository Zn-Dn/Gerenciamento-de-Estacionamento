import mysql from "mysql2/promise"
import {validarEnv} from "../config/env.js"


const env = validarEnv()
const connection = mysql.createPool({
    
host:env.DB_HOST,
port:env.DB_PORT,
user:env.DB_USER,
password:env.DB_PASSWORD,
database:env.DB_NAME,
allowPublicKeyRetrieval: true
})
console.log("Pool carregado de:", import.meta.url);
export default connection