import jwt from "jsonwebtoken";
import {loginFuncionario} from "../repositories/login.repository.js"
import byt from "bcrypt"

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

const senhaCorreta = await byt.compare(senha, usuario.senha);

if (!senhaCorreta) {
    return null;
}

    const token = jwt.sign(
        { id: usuario.id, email: usuario.email },
        secret,
        { expiresIn: "1h" }
    );

    return token;
}
