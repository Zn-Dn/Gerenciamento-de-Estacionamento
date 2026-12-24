import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export async function autenticar(email, senha) {
    const usuario = buscarUsuario(email);
    const senhaCorreta = await bcrypt.compare(
        senha, usuario ? usuario.senha : HASH_FALSO
    );

    if (!usuario || !senhaCorreta) {
        return null;
    }

    const token = jwt.sign(
        { id: usuario.id, email: usuario.email },
        process.env.JWT_SECRET,
        { expiresIn: "8h" }
    );

    return token;
}
