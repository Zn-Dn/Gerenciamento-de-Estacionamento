import { buscarDadosClientePorVaga, buscarHistorico, cadastrarFuncionario, ehErroHttp, listarVagasOcupadas, } from "./api.js";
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
                if (cardAberto || !ocupadas.has(numero)) {
                    return;
                }
                const vagaOcupada = listaOcupadas.find((vaga) => Number(vaga.numero) === numero);
                if (!vagaOcupada) {
                    return;
                }
                cardAberto = true;
                mostraInfor(numero, vagaOcupada.cliente_id);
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
async function mostraInfor(numero, clienteId) {
    if (!numero) {
        cardAberto = false;
        return;
    }
    try {
        const dadosDoBack = await buscarDadosClientePorVaga(numero);
        mostraInforTela(dadosDoBack, numero, clienteId);
    }
    catch (erro) {
        console.log("Erro na requisicao:", erro);
        cardAberto = false;
    }
}
function mostraInforTela(resultado, numero, clienteId) {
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
        menu = criarOpcoes(clienteId, resultado.telefone);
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
const botaoUsuario = document.querySelector(".botao-usuario");
const menuUsuario = document.querySelector("#menu-usuario");
function fecharMenuUsuario() {
    if (!menuUsuario || !botaoUsuario)
        return;
    menuUsuario.hidden = true;
    botaoUsuario.setAttribute("aria-expanded", "false");
}
function fecharModalUsuario() {
    document.querySelector(".modal-dashboard")?.remove();
}
function criarBotaoFecharModal() {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "fechar-modal-dashboard";
    botao.setAttribute("aria-label", "Fechar janela");
    const icone = document.createElement("i");
    icone.classList.add("fa-solid", "fa-xmark");
    icone.setAttribute("aria-hidden", "true");
    botao.appendChild(icone);
    botao.addEventListener("click", fecharModalUsuario);
    return botao;
}
function criarModalUsuario(tituloTexto) {
    const fundo = document.createElement("div");
    fundo.className = "modal-dashboard";
    fundo.addEventListener("click", (evento) => {
        if (evento.target === fundo)
            fecharModalUsuario();
    });
    const conteudo = document.createElement("section");
    conteudo.className = "conteudo-modal-dashboard";
    conteudo.setAttribute("role", "dialog");
    conteudo.setAttribute("aria-modal", "true");
    conteudo.setAttribute("aria-labelledby", "titulo-modal-dashboard");
    const cabecalho = document.createElement("header");
    cabecalho.className = "cabecalho-modal-dashboard";
    const titulo = document.createElement("h2");
    titulo.id = "titulo-modal-dashboard";
    titulo.textContent = tituloTexto;
    cabecalho.append(titulo, criarBotaoFecharModal());
    conteudo.appendChild(cabecalho);
    fundo.appendChild(conteudo);
    document.body.appendChild(fundo);
    conteudo.querySelector(".fechar-modal-dashboard")?.focus();
    return { fundo, conteudo };
}
function criarCampoFormulario(rotuloTexto, tipo, nome, autocomplete) {
    const rotulo = document.createElement("label");
    rotulo.className = "campo-formulario-dashboard";
    const texto = document.createElement("span");
    texto.textContent = rotuloTexto;
    const campo = document.createElement("input");
    campo.type = tipo;
    campo.name = nome;
    campo.setAttribute("autocomplete", autocomplete);
    campo.required = true;
    rotulo.append(texto, campo);
    return { rotulo, campo };
}
function definirMensagem(elemento, mensagem, estado) {
    elemento.textContent = mensagem;
    elemento.className = "mensagem-modal-dashboard";
    if (estado)
        elemento.classList.add(`mensagem-${estado}`);
}
function abrirCadastroFuncionario() {
    const { conteudo } = criarModalUsuario("Adicionar funcionário");
    const formulario = document.createElement("form");
    formulario.className = "formulario-funcionario-dashboard";
    const nome = criarCampoFormulario("Nome", "text", "nome", "name");
    const email = criarCampoFormulario("E-mail do funcionário", "email", "email", "email");
    const senhaFuncionario = criarCampoFormulario("Senha do funcionário", "password", "senhafunc", "new-password");
    const emailAdm = criarCampoFormulario("E-mail do administrador", "email", "emailAdm", "username");
    const senhaAdm = criarCampoFormulario("Senha do administrador", "password", "senhaAdm", "current-password");
    const mensagem = document.createElement("p");
    mensagem.className = "mensagem-modal-dashboard";
    mensagem.setAttribute("role", "status");
    mensagem.setAttribute("aria-live", "polite");
    const enviar = document.createElement("button");
    enviar.type = "submit";
    enviar.className = "botao-modal-dashboard";
    enviar.textContent = "Adicionar funcionário";
    formulario.append(nome.rotulo, email.rotulo, senhaFuncionario.rotulo, emailAdm.rotulo, senhaAdm.rotulo, mensagem, enviar);
    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        if (enviar.disabled)
            return;
        const payload = {
            nome: nome.campo.value.trim(),
            email: email.campo.value.trim(),
            senhafunc: senhaFuncionario.campo.value,
            emailAdm: emailAdm.campo.value.trim(),
            senhaAdm: senhaAdm.campo.value,
        };
        senhaFuncionario.campo.value = "";
        senhaAdm.campo.value = "";
        enviar.disabled = true;
        definirMensagem(mensagem, "Enviando cadastro...", "carregando");
        try {
            await cadastrarFuncionario(payload);
            definirMensagem(mensagem, "Funcionário cadastrado com sucesso.", "sucesso");
        }
        catch (erro) {
            definirMensagem(mensagem, ehErroHttp(erro)
                ? erro.message
                : "Não foi possível cadastrar o funcionário. Tente novamente.", "erro");
        }
        finally {
            senhaFuncionario.campo.value = "";
            senhaAdm.campo.value = "";
            enviar.disabled = false;
        }
    });
    conteudo.appendChild(formulario);
}
function formatarDataHistorico(valor) {
    if (valor === null)
        return "—";
    let dataNormalizada = valor;
    if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
        dataNormalizada = `${valor}T00:00:00`;
    }
    else if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(valor)) {
        dataNormalizada = valor.replace(" ", "T");
    }
    const data = new Date(dataNormalizada);
    if (!Number.isFinite(data.getTime()))
        return "Data inválida";
    return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(data);
}
function formatarValorHistorico(valor) {
    if (valor === null || valor === "")
        return "—";
    const numero = Number(valor);
    return Number.isFinite(numero) ? formatarMoeda(numero) : "Valor inválido";
}
function criarTabelaHistorico(registros) {
    const tabela = document.createElement("table");
    tabela.className = "tabela-historico-dashboard";
    const cabecalho = document.createElement("thead");
    const linhaCabecalho = document.createElement("tr");
    for (const texto of [
        "Nome",
        "Placa",
        "Data de entrada",
        "Saída prevista",
        "Saída real",
        "Preço",
        "Adicional",
    ]) {
        const celula = document.createElement("th");
        celula.scope = "col";
        celula.textContent = texto;
        linhaCabecalho.appendChild(celula);
    }
    cabecalho.appendChild(linhaCabecalho);
    const corpo = document.createElement("tbody");
    for (const registro of registros) {
        const linha = document.createElement("tr");
        const valores = [
            registro.nome,
            registro.placa,
            formatarDataHistorico(registro.data_entrada),
            formatarDataHistorico(registro.saida_prevista),
            formatarDataHistorico(registro.data_saida_real),
            formatarValorHistorico(registro.preco),
            formatarValorHistorico(registro.adicional),
        ];
        for (const valor of valores) {
            const celula = document.createElement("td");
            celula.textContent = valor;
            linha.appendChild(celula);
        }
        corpo.appendChild(linha);
    }
    tabela.append(cabecalho, corpo);
    return tabela;
}
async function carregarHistorico(area) {
    const mensagem = document.createElement("p");
    mensagem.className = "mensagem-modal-dashboard mensagem-carregando";
    mensagem.setAttribute("role", "status");
    mensagem.textContent = "Carregando histórico...";
    area.appendChild(mensagem);
    try {
        const registros = await buscarHistorico();
        mensagem.remove();
        if (registros.length === 0) {
            const vazio = document.createElement("p");
            vazio.className = "mensagem-modal-dashboard";
            vazio.textContent = "Ainda não há registros no histórico.";
            area.appendChild(vazio);
            return;
        }
        const tabelaContainer = document.createElement("div");
        tabelaContainer.className = "tabela-historico-container";
        tabelaContainer.appendChild(criarTabelaHistorico(registros));
        area.appendChild(tabelaContainer);
    }
    catch (erro) {
        if (ehErroHttp(erro) && erro.status === 401) {
            definirMensagem(mensagem, "Sua sessão expirou. Entre novamente para continuar.", "erro");
            const linkLogin = document.createElement("a");
            linkLogin.className = "link-login-dashboard";
            linkLogin.href = "/";
            linkLogin.textContent = "Ir para o login";
            area.appendChild(linkLogin);
            return;
        }
        definirMensagem(mensagem, ehErroHttp(erro) ? erro.message : "Não foi possível carregar o histórico.", "erro");
    }
}
function abrirHistorico() {
    const { conteudo } = criarModalUsuario("Histórico");
    const area = document.createElement("div");
    area.className = "area-historico-dashboard";
    conteudo.appendChild(area);
    void carregarHistorico(area);
}
botaoUsuario?.addEventListener("click", () => {
    if (!menuUsuario)
        return;
    menuUsuario.hidden = !menuUsuario.hidden;
    botaoUsuario.setAttribute("aria-expanded", String(!menuUsuario.hidden));
});
menuUsuario?.addEventListener("click", (evento) => {
    const alvo = evento.target;
    if (!(alvo instanceof Element))
        return;
    const opcao = alvo.closest("[data-acao-usuario]");
    const acao = opcao?.dataset.acaoUsuario;
    fecharMenuUsuario();
    if (acao === "funcionario")
        abrirCadastroFuncionario();
    if (acao === "historico")
        abrirHistorico();
});
document.addEventListener("click", (evento) => {
    if (!menuUsuario || menuUsuario.hidden)
        return;
    const alvo = evento.target;
    if (alvo instanceof Node &&
        !menuUsuario.contains(alvo) &&
        !botaoUsuario?.contains(alvo)) {
        fecharMenuUsuario();
    }
});
document.addEventListener("keydown", (evento) => {
    if (evento.key !== "Escape")
        return;
    fecharMenuUsuario();
    fecharModalUsuario();
});
