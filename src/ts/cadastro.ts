import { cadastrarCliente, ehErroHttp } from "./api.js";
import { VALOR_HORA } from "./constants.js";
import { calcularValor, formatarMoeda, paraMilissegundos } from "./utils.js";
import type { CadastroPayload } from "./types.js";

function obterElemento<T extends Element>(seletor: string): T {
  const elemento = document.querySelector<T>(seletor);

  if (!elemento) {
    throw new Error(`Elemento não encontrado no HTML: ${seletor}`);
  }

  return elemento;
}

const nomeInput = obterElemento<HTMLInputElement>("#nome");
const cpfInput = obterElemento<HTMLInputElement>("#cpf");
const telefoneInput = obterElemento<HTMLInputElement>("#telefone");
const tempoInput = obterElemento<HTMLInputElement>("#tempo");
const select = obterElemento<HTMLSelectElement>("#escolharTempo select");
const placaInput = obterElemento<HTMLInputElement>("#placa");
const modeloInput = obterElemento<HTMLInputElement>("#modelo");
const corInput = obterElemento<HTMLInputElement>("#cor");
const valorTotalElemento = obterElemento<HTMLElement>("#valor-total");
const button = obterElemento<HTMLButtonElement>("#buttoncadastro");
// -----------
function atualizarValorTotal(): number {
  const numero = Number(tempoInput.value);
  const unidade = select.value;

  if (!Number.isFinite(numero) || numero <= 0 || (unidade !== "minutos" && unidade !== "horas")) {
    valorTotalElemento.textContent = formatarMoeda(0);
    return 0;
  }

  const tempoEmMilissegundos = paraMilissegundos(numero, unidade);
  const valorTotal = calcularValor(tempoEmMilissegundos, VALOR_HORA);
  valorTotalElemento.textContent = formatarMoeda(valorTotal);
  return valorTotal;
}

tempoInput.addEventListener("input", atualizarValorTotal);
select.addEventListener("change", atualizarValorTotal);

button.addEventListener("click", async () => {
  const numero = Number(tempoInput.value);

  if (!Number.isFinite(numero) || numero <= 0) {
    alert("Digite um valor valido");
    return;
  }

  const unidade = select.value;

  if (unidade !== "minutos" && unidade !== "horas") {
    alert("Unidade de tempo inválida.");
    return;
  }

  const tempoEmMilissegundos = paraMilissegundos(numero, unidade);
  const preco = atualizarValorTotal();

  if (!Number.isFinite(preco) || preco <= 0) {
    alert("O preço previsto deve ser maior que zero.");
    return;
  }

  button.disabled = true;

  try {
    const payload: CadastroPayload = {
      nome: nomeInput.value.trim(),
      cpf: cpfInput.value.trim(),
      telefone: telefoneInput.value.trim(),
      tempo: tempoEmMilissegundos,
      preco,
      placa: placaInput.value.trim(),
      modelo: modeloInput.value.trim(),
      cor: corInput.value.trim(),
    };

    const resposta = await cadastrarCliente(payload);

    console.log(resposta);
    mostrarSucesso();

    nomeInput.value = "";
    cpfInput.value = "";
    telefoneInput.value = "";
    tempoInput.value = "";
    placaInput.value = "";
    modeloInput.value = "";
    corInput.value = "";
    atualizarValorTotal();
  } catch (erro) {
    if (erro instanceof TypeError) {
      console.log("Erro ao se conectar ao servidor", erro);
      alert("Não foi possível conectar ao servidor");
      return;
    }

    if (ehErroHttp(erro)) {
      alert(erro.message);
      return;
    }

    console.log("Erro inesperado no cadastro", erro);
    alert("Não foi possível realizar o cadastro");
  } finally {
    button.disabled = false;
  }
});

function mostrarSucesso() {
  const card = document.createElement("div");
  card.classList.add("card-sucesso");
  card.textContent = "✅ Cadastro realizado com sucesso!";
  document.body.appendChild(card);

  setTimeout(() => {
    card.remove();
  }, 2000);
}

document.querySelector("#button-left")?.addEventListener("click", () => {
  window.location.href = "/dashboard.html";
});

document.querySelector("#button-right")?.addEventListener("click", () => {
  window.location.href = "/html/motorista.html";
});

atualizarValorTotal();