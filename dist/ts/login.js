import { ehErroHttp, login } from "./api.js";
const senha = document.querySelector("#senha");
const email = document.querySelector("#email");
const entra = document.querySelector(".entrar");
if (!senha || !email || !entra) {
    throw new Error("Elemento de login não encontrado no HTML: senha, email ou entrar.");
}
const estruturaEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
entra.addEventListener("click", async () => {
    if (!senha.value.trim() || !email.value.trim()) {
        alert("Preencha email e senha.");
        return;
    }
    if (!estruturaEmail.test(email.value.trim())) {
        alert("Email em formato inválido.");
        return;
    }
    entra.disabled = true;
    try {
        const respostaLogin = await login({
            email: email.value.trim(),
            senha: senha.value,
        });
        if (!respostaLogin.status) {
            alert(respostaLogin.erro ?? "Email ou senha incorretos.");
            return;
        }
        window.location.href = "/dashboard.html";
    }
    catch (erro) {
        if (erro instanceof TypeError) {
            console.log("Erro ao se conectar ao servidor", erro);
            alert("Não foi possível conectar ao servidor.");
            return;
        }
        if (ehErroHttp(erro)) {
            if (erro.status === 401) {
                alert("Email ou senha incorretos.");
            }
            else {
                alert(erro.message);
            }
            return;
        }
        console.log("Erro inesperado ao entrar", erro);
        alert("Não foi possível concluir a operação.");
    }
    finally {
        entra.disabled = false;
    }
});
