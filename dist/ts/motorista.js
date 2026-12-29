let adicionalIniciado = false;
let inicioAdicionalMs = null;
import { buscarMotoristaPorNome, deletarMotorista, ehErroHttp, ErroRespostaDados, } from "./api.js";
import { calcularHoraSaidaEmMs, calcularTempoRestante, formatarContador, formatarHora, formatarTelefone, formatarTempo, } from "./utils.js";
const InputPesquisa = document.querySelector("#pesquisa input");
const Nome = document.querySelector("#nome");
const Telefone = document.querySelector("#telefone");
const Placa = document.querySelector("#placa");
const Tempo = document.querySelector("#tempo");
const valorAdicional = document.querySelector("#valor_adicional");
const TempoAdicional = document.querySelector("#tempo_adicional");
const entrada = document.querySelector("#entrada");
const sainda = document.querySelector("#sainda");
const buttonBuscar = document.querySelector("#busca");
const contador = document.querySelector("#contador");
const informacoes = document.querySelector("#informacoes");
let intervalo;
async function enviarReqDeBusca() {
    clearInterval(intervalo);
    const nomeDigitado = InputPesquisa?.value.trim() ?? "";
    limparResultado();
    if (!nomeDigitado) {
        console.log("Digite um nome para pesquisar.");
        return;
    }
    let dados;
    try {
        dados = await buscarMotoristaPorNome(nomeDigitado);
    }
    catch (erro) {
        if (erro instanceof TypeError) {
            console.error("Erro ao buscar motorista:", erro);
            if (contador) {
                contador.textContent = "Erro na busca";
            }
            return null;
        }
        if (ehErroHttp(erro)) {
            if (erro.status === 404) {
                console.log("Motorista nao encontrado.");
            }
            else {
                console.log("Erro no servidor:", erro.status);
            }
            if (Nome)
                Nome.textContent = "";
            if (Telefone)
                Telefone.textContent = "";
            if (Placa)
                Placa.textContent = "";
            if (Tempo)
                Tempo.textContent = "";
            if (contador)
                contador.textContent = "";
            if (entrada)
                entrada.textContent = "";
            if (sainda)
                sainda.textContent = "";
            return null;
        }
        if (erro instanceof ErroRespostaDados) {
            console.error("Resposta inválida ao buscar motorista:", erro);
            if (contador) {
                contador.textContent = "Data ou duração inválida";
            }
            return null;
        }
        console.error("Erro ao buscar motorista:", erro);
        if (contador) {
            contador.textContent = "Erro na busca";
        }
        return null;
    }
    let saidaEmMs;
    try {
        saidaEmMs = calcularHoraSaidaEmMs(dados.entrada, dados.tempo);
    }
    catch (erro) {
        console.error("Data de entrada ou duração inválida:", erro);
        if (contador) {
            contador.textContent = "Data ou duração inválida";
        }
        return null;
    }
    const horaEntrada = formatarHora(dados.entrada);
    const horaSaida = formatarHora(saidaEmMs);
    const telefone = formatarTelefone(String(dados.telefone));
    if (Nome)
        Nome.textContent = dados.nome;
    if (Telefone)
        Telefone.textContent = telefone;
    if (Placa)
        Placa.textContent = dados.placa;
    if (Tempo)
        Tempo.textContent = formatarTempo(dados.tempo);
    if (entrada) {
        entrada.textContent = horaEntrada;
    }
    if (sainda) {
        sainda.textContent = horaSaida;
    }
    function atualizarContador() {
        const restante = calcularTempoRestante(Date.now(), saidaEmMs);
        if (contador) {
            contador.textContent = formatarContador(restante);
        }
        if (restante <= 0) {
            clearInterval(intervalo);
        }
    }
    atualizarContador();
    clearInterval(intervalo);
    intervalo = window.setInterval(atualizarContador, 1000);
    return dados;
}
let motoristaAtual = null;
const buttonDelete = document.createElement("button");
buttonDelete.textContent = "Deleta";
buttonDelete.addEventListener("click", deletaMotorista);
function criaDelete(nome) {
    informacoes?.appendChild(buttonDelete);
    motoristaAtual = nome;
}
function limparResultado() {
    clearInterval(intervalo);
    [Nome, contador, Telefone, entrada, sainda, Tempo, Placa].forEach((el) => {
        if (el)
            el.textContent = "";
    });
    motoristaAtual = null;
    buttonDelete.remove();
}
function limpar() {
    limparResultado();
    if (InputPesquisa) {
        InputPesquisa.value = "";
    }
}
async function deletaMotorista() {
    const nome = motoristaAtual;
    if (!nome) {
        return;
    }
    buttonDelete.disabled = true;
    try {
        await deletarMotorista(nome);
        limpar();
    }
    catch (erro) {
        console.log(erro, "erro ao deletar usuario");
    }
    finally {
        buttonDelete.disabled = false;
    }
}
buttonBuscar?.addEventListener("click", async () => {
    const dados = await enviarReqDeBusca();
    if (dados?.nome) {
        criaDelete(dados.nome);
    }
});
document.querySelector("#button-left")?.addEventListener("click", () => {
    window.location.href = "/html/cadastro.html";
});
