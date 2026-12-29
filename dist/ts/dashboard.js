import { buscarDadosClientePorVaga, listarVagasOcupadas } from "./api.js";
import { VALOR_HORA } from "./constants.js";
import { calcularHoraSaidaEmMs, calcularTempoRestante, calcularValor, formatarHora, formatarMoeda, calcularExcedenteMs, } from "./utils.js";
import { criarOpcoes } from "./mostrarOpcoes.js";
const elementoVagasDisponiveis = document.querySelector(".vagas-disponiveis strong");
const elementoVagasOcupadas = document.querySelector(".vagas-ocupadas strong");
const elementoVagasTotais = document.querySelector(".vagas-totais strong");
const buttonCadastra = document.querySelector(".cadastra");
const buscar = document.querySelector("#buscar");
const Focus = document.querySelector(".focus");
const Cards = document.querySelector(".cards");
const Opcoes = document.querySelector(".opcoes");
const mostra = document.createElement("button");
mostra.innerHTML = `<i class="fa-solid fa-arrows-to-dot"></i>`;
mostra.classList.add("mostra");
document.body.appendChild(mostra);
mostra.addEventListener("click", () => {
    mostra.style.display = "none";
    Cards?.classList.remove("escondido");
    Opcoes?.classList.remove("escondido");
});
Focus?.addEventListener("click", () => {
    mostra.style.display = "flex";
    Cards?.classList.add("escondido");
    Opcoes?.classList.add("escondido");
});
const vagasTotais = 60;
const vagasOcupadas = 0;
const vagasDisponiveis = vagasTotais - vagasOcupadas;
elementoVagasDisponiveis.textContent = String(vagasDisponiveis);
elementoVagasOcupadas.textContent = String(vagasOcupadas);
elementoVagasTotais.textContent = String(vagasTotais);
let cardAberto = false;
async function criarcardsposicao() {
    const posicaoVagas = document.querySelector(".posicao-carros");
    if (!posicaoVagas)
        return [];
    try {
        const listaOcupadas = await listarVagasOcupadas();
        const ocupadas = new Set(listaOcupadas.map((valor) => Number(valor.numero)));
        elementoVagasOcupadas.textContent = String(ocupadas.size);
        elementoVagasDisponiveis.textContent = String(vagasTotais - ocupadas.size);
        posicaoVagas.innerHTML = "";
        const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        for (let i = 1; i <= vagasTotais; i++) {
            const grupo = Math.floor((i - 1) / 10);
            const letra = letras[grupo];
            const cardPosicao = document.createElement("div");
            cardPosicao.classList.add("cardCarro");
            cardPosicao.innerText = `${letra}${i}`;
            cardPosicao.dataset.numero = String(i);
            if (ocupadas.has(i)) {
                cardPosicao.style.backgroundColor = "#22C55E";
            }
            cardPosicao.addEventListener("click", () => {
                const numero = Number(cardPosicao.dataset.numero);
                if (cardAberto) {
                    return;
                }
                cardAberto = true;
                mostraInfor(numero);
            });
            posicaoVagas.appendChild(cardPosicao);
        }
        return listaOcupadas;
    }
    catch (erro) {
        console.log("Erro na requisicao:", erro);
        posicaoVagas.innerHTML = "";
        return [];
    }
}
async function mostraInfor(numero) {
    if (!numero) {
        cardAberto = false;
        return;
    }
    try {
        const dadosDoBack = await buscarDadosClientePorVaga(numero);
        mostraInforTela(dadosDoBack, numero); // ← MUDOU: passa o número
    }
    catch (erro) {
        console.log("Erro na requisicao:", erro);
        cardAberto = false;
    }
}
function mostraInforTela(resultado, numero) {
    const saidaMs = calcularHoraSaidaEmMs(resultado.entrada, resultado.tempo);
    const horarioSaida = formatarHora(saidaMs);
    const restanteMs = calcularTempoRestante(Date.now(), saidaMs);
    const card = document.createElement("div");
    const aoArrastar = (event) => {
        iniciarArraste(event, card);
    };
    card.addEventListener("mousedown", iniciar);
    document.addEventListener("mousemove", aoArrastar);
    document.addEventListener("mouseup", pararArraste);
    card.classList.add("card-cliente");
    const form = document.createElement("form");
    form.classList.add("formulario");
    const titulo = document.createElement("h3");
    titulo.classList.add("titulo");
    titulo.textContent = resultado.nome;
    const divmenu = document.createElement("div");
    divmenu.classList.add("divMenu");
    const fechar = document.createElement("button");
    fechar.type = "button";
    fechar.classList.add("fechar");
    fechar.setAttribute("aria-label", "Fechar informações do cliente");
    const iconeFechar = document.createElement("i");
    iconeFechar.classList.add("fa-solid", "fa-xmark");
    fechar.appendChild(iconeFechar);
    const opcoes = document.createElement("button");
    opcoes.type = "button";
    opcoes.classList.add("botao-opcoes");
    opcoes.setAttribute("aria-label", "Abrir opções do cliente");
    const iconeOpcoes = document.createElement("i");
    iconeOpcoes.classList.add("fa-solid", "fa-ellipsis-vertical");
    opcoes.appendChild(iconeOpcoes);
    let menu = null;
    opcoes.addEventListener("click", () => {
        if (menu) {
            menu.remove();
            menu = null;
            return;
        }
        menu = criarOpcoes(numero, resultado.telefone);
        card.append(menu);
    });
    fechar.addEventListener("click", () => {
        document.removeEventListener("mousemove", aoArrastar);
        document.removeEventListener("mouseup", pararArraste);
        card.remove();
        cardAberto = false;
    });
    divmenu.append(fechar, opcoes);
    card.append(divmenu, form);
    divmenu.prepend(titulo);
    form.append(criarCampoInformacao("Saída", horarioSaida, "fa-clock"), criarCampoInformacao("Telefone", resultado.telefone, "fa-phone"), criarCampoInformacao("Modelo", resultado.modelo, "fa-car"), criarCampoInformacao("Placa", resultado.placa, "fa-id-card"), criarCampoInformacao("Valor", formatarMoeda(calcularValor(resultado.tempo, VALOR_HORA)), "fa-money-bill-wave"));
    document.querySelector("main").appendChild(card);
    if (restanteMs < 0) {
        const excedenteMs = calcularExcedenteMs(restanteMs);
        form.append(criarCampoInformacao("Adicional", formatarMoeda(calcularValor(excedenteMs, VALOR_HORA)), "fa-circle-exclamation", "campo-adicional"));
    }
    return card;
}
function criarCampoInformacao(rotulo, valor, icone, classeExtra = "") {
    const campo = document.createElement("div");
    campo.classList.add("campo-informacao");
    if (classeExtra) {
        campo.classList.add(classeExtra);
    }
    const label = document.createElement("span");
    label.classList.add("campo-rotulo");
    const iconeElemento = document.createElement("i");
    iconeElemento.classList.add("fa-solid", icone);
    iconeElemento.setAttribute("aria-hidden", "true");
    label.append(iconeElemento, document.createTextNode(rotulo));
    const valorElemento = document.createElement("span");
    valorElemento.classList.add("campo-valor");
    valorElemento.textContent = valor;
    campo.append(label, valorElemento);
    return campo;
}
let estadoDeAcao = false;
function iniciar() {
    estadoDeAcao = true;
}
function iniciarArraste(event, card) {
    if (estadoDeAcao) {
        const mouseX = event.clientX;
        const mouseY = event.clientY;
        const valorcardX = card.offsetLeft + card.offsetWidth / 2;
        const valorcardY = card.offsetTop + card.offsetHeight / 2;
        const distanciaX = mouseX - valorcardX;
        const distanciaY = mouseY - valorcardY;
        card.style.transform = `translate(${distanciaX}px, ${distanciaY}px)`;
    }
}
function pararArraste() {
    estadoDeAcao = false;
}
async function Formata() {
    const time = await criarcardsposicao();
    const LIMITE_PISCAR = 3 * 60 * 1000;
    function verificar() {
        for (let contador = 0; contador < time.length; contador++) {
            const saida = calcularHoraSaidaEmMs(time[contador].entrada, time[contador].tempo);
            const resto = calcularTempoRestante(Date.now(), saida);
            const cardvagaalert = document.querySelector(`.cardCarro[data-numero="${time[contador].numero}"]`);
            if (!cardvagaalert)
                continue;
            if (resto <= 0) {
                cardvagaalert.classList.remove("piscando");
                cardvagaalert.style.backgroundColor = "red";
            }
            else if (resto < LIMITE_PISCAR) {
                cardvagaalert.classList.add("piscando");
            }
        }
    }
    verificar();
    setInterval(verificar, 1000);
}
Formata();
buttonCadastra?.addEventListener("click", () => {
    window.location.href = "/html/cadastro.html";
});
buscar?.addEventListener("click", () => {
    window.location.href = "/html/motorista.html";
});
