import jwt from "jsonwebtoken";
import {loginFuncionario} from "../repositories/login.repository.js"

export async function autenticar(email:string, senha:string) {
const secret = process.env.JWT_SECRET

if(!secret){
    throw new Error("JWT_SECRET nao configurada")
}
    const usuario = await loginFuncionario(email);

    if (!usuario) {
    console.log("E-mail não encontrado");
    return null;
}

if (usuario.senha !== senha) {
    console.log("Senha diferente");
    return null;
} 

    const token = jwt.sign(
        { id: usuario.id, email: usuario.email },
        secret,
        { expiresIn: "1h" }
    );

    return token;
}
