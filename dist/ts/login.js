import { ehErroHttp, login } from "./api.js";
const senha = document.querySelector("#senha");
const email = document.querySelector("#email");
const entra = document.querySelector(".entrar");
const formulario = document.querySelector("#form-login");
const mensagem = document.querySelector("#mensagem-login");
if (!senha || !email || !entra || !formulario || !mensagem) {
    throw new Error("Elemento do formulário de login não encontrado no HTML.");
}
const estruturaEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function mostrarMensagem(elemento, texto, tipo) {
    elemento.textContent = texto;
    elemento.dataset.tipo = tipo;
    elemento.hidden = !texto;
}
formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    mostrarMensagem(mensagem, "", "erro");
    if (!senha.value.trim() || !email.value.trim()) {
        mostrarMensagem(mensagem, "Preencha email e senha.", "erro");
        return;
    }
    if (!estruturaEmail.test(email.value.trim())) {
        mostrarMensagem(mensagem, "Email em formato inválido.", "erro");
        return;
    }
    entra.disabled = true;
    let redirecionando = false;
    try {
        const respostaLogin = await login({
            email: email.value.trim(),
            senha: senha.value,
        });
        console.log("login.js carregado na login");
        if (!respostaLogin.status) {
            mostrarMensagem(mensagem, respostaLogin.erro ?? "Email ou senha incorretos.", "erro");
            return;
        }
        mostrarMensagem(mensagem, respostaLogin.mensagem ?? "Login realizado com sucesso.", "sucesso");
        redirecionando = true;
        window.setTimeout(() => {
            window.location.href = "/html/dashboard.html";
        }, 1000);
    }
    catch (erro) {
        if (erro instanceof TypeError) {
            console.log("Erro ao se conectar ao servidor", erro);
            mostrarMensagem(mensagem, "Não foi possível conectar ao servidor.", "erro");
            return;
        }
        if (ehErroHttp(erro)) {
            if (erro.status === 401) {
                mostrarMensagem(mensagem, "Email ou senha incorretos.", "erro");
            }
            else {
                mostrarMensagem(mensagem, erro.message, "erro");
            }
            return;
        }
        console.log("Erro inesperado ao entrar", erro);
        mostrarMensagem(mensagem, "Não foi possível concluir a operação.", "erro");
    }
    finally {
        if (!redirecionando) {
            entra.disabled = false;
        }
    }
});
