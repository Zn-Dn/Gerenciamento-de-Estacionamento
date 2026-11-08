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
    const saida = document.createElement("p");
    saida.textContent = `Saida: ${horarioSaida}`;
    const telefone = document.createElement("p");
    telefone.textContent = `Telefone: ${resultado.telefone}`;
    const modelo = document.createElement("p");
    modelo.textContent = `Modelo: ${resultado.modelo}`;
    const placa = document.createElement("p");
    placa.textContent = `Placa: ${resultado.placa}`;
    const valor = document.createElement("p");
    valor.textContent = `Valor: ${formatarMoeda(calcularValor(resultado.tempo, VALOR_HORA))}`;
    const divmenu = document.createElement("div");
    divmenu.classList.add("divMenu");
    const fechar = document.createElement("button");
    fechar.textContent = "X";
    fechar.classList.add("fechar");
    const opcoes = document.createElement("i");
    opcoes.classList.add("fa-solid", "fa-ellipsis-vertical");
    let menu = null; // ← MUDOU: guarda o menu aberto
    opcoes.addEventListener("click", () => {
        if (menu) {
            menu.remove();
            menu = null;
            return;
        }
        menu = criarOpcoes(numero);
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
    form.append(titulo, saida, telefone, modelo, placa, valor);
    document.querySelector("main").appendChild(card);
    if (restanteMs < 0) {
        const excedenteMs = calcularExcedenteMs(restanteMs);
        const adicional = document.createElement("p");
        adicional.textContent = `Adicional: ${formatarMoeda(calcularValor(excedenteMs, VALOR_HORA))}`;
        form.append(adicional);
    }
    return card;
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
    window.location.href = "/cadastro.html";
});
buscar?.addEventListener("click", () => {
    window.location.href = "/motorista.html";
});
