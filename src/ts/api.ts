import type {
  CadastroPayload,
  CadastroResposta,
  CadastrarFuncionarioPayload,
  Cliente,
  ClienteResposta,
  DadosClienteResposta,
  DadosTemporaisResposta,
  RegistroHistorico,
  LoginPayload,
  LoginResposta,
  MotoristaBuscado,
  MotoristaBuscadoResposta,
  VagaOcupada,
  VagasOcupadasResposta,
} from "./types.js";

const CHAVE_TOKEN = "token";
const PAGINA_LOGIN = "/login.html";

export type ErroHttp = Error & {
  status?: number;
};

export function criarErroHttp(status: number, mensagem: string): ErroHttp {
  const erro = new Error(mensagem) as ErroHttp;
  erro.status = status;
  return erro;
}

export function ehErroHttp(erro: unknown): erro is ErroHttp {
  return (
    erro instanceof Error &&
    "status" in erro &&
    typeof (erro as { status?: unknown }).status === "number"
  );
}

export class ErroRespostaDados extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "ErroRespostaDados";
  }
}

export function salvarToken(token: string): void {
  localStorage.setItem(CHAVE_TOKEN, token);
}

export function obterToken(): string | null {
  return localStorage.getItem(CHAVE_TOKEN);
}

export function removerToken(): void {
  localStorage.removeItem(CHAVE_TOKEN);
}

async function criarErroDaResposta(resposta: Response, mensagemPadrao: string): Promise<ErroHttp> {
  const dados = await resposta.json().catch(() => null);
  const mensagem = (dados as { erro?: string } | null)?.erro ?? mensagemPadrao;
  return criarErroHttp(resposta.status, mensagem);
}

async function fetchAutenticado(
  url: string,
  opcoes: RequestInit = {},
  redirecionarAoExpirar = true,
): Promise<Response> {
  console.log("URL:", url);

  const headers = new Headers(opcoes.headers);
  const token = obterToken();
console.log("Tem token?", Boolean(token));
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const resposta = await fetch(url, { ...opcoes, headers });

  if (resposta.status === 401) {
    removerToken();
    if (redirecionarAoExpirar) {
      window.location.assign(PAGINA_LOGIN);
    }
  }

  return resposta;
}

function ehRespostaComToken(dados: unknown): dados is { token: string } {
  return (
    typeof dados === "object" &&
    dados !== null &&
    "token" in dados &&
    typeof dados.token === "string"
  );
}

function ehDadosTemporais(dados: unknown): dados is DadosTemporaisResposta {
  if (typeof dados !== "object" || dados === null) {
    return false;
  }

  if (!("entrada" in dados) || !("tempo" in dados)) {
    return false;
  }

  return (
    (typeof dados.entrada === "string" || typeof dados.entrada === "number") &&
    (typeof dados.tempo === "string" || typeof dados.tempo === "number")
  );
}

function normalizarDadosTemporais(
  dados: DadosTemporaisResposta,
): Pick<Cliente, "entrada" | "tempo"> {
  const entradaMs =
    typeof dados.entrada === "number"
      ? dados.entrada
      : new Date(dados.entrada).getTime();
  const tempoMs =
    typeof dados.tempo === "number" ? dados.tempo : Number(dados.tempo);
  const saidaMs = entradaMs + tempoMs;

  if (
    !Number.isFinite(entradaMs) ||
    !Number.isFinite(new Date(entradaMs).getTime()) ||
    !Number.isFinite(tempoMs) ||
    tempoMs <= 0 ||
    !Number.isFinite(saidaMs) ||
    !Number.isFinite(new Date(saidaMs).getTime())
  ) {
    throw new ErroRespostaDados("A resposta contém data ou duração inválida.");
  }

  return { entrada: entradaMs, tempo: tempoMs };
}

function normalizarIdPositivo(valor: unknown, mensagem: string): number {
  const id = typeof valor === "number" ? valor : Number(valor);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new ErroRespostaDados(mensagem);
  }
  return id;
}

function ehRespostaMotorista(dados: unknown): dados is MotoristaBuscadoResposta {
  return (
    ehDadosTemporais(dados) &&
    "id" in dados &&
    "nome" in dados &&
    "telefone" in dados &&
    "placa" in dados &&
    (typeof dados.id === "number" || typeof dados.id === "string") &&
    typeof dados.nome === "string" &&
    typeof dados.telefone === "string" &&
    typeof dados.placa === "string"
  );
}

function normalizarMotoristaBuscado(dados: unknown): MotoristaBuscado {
  if (!ehRespostaMotorista(dados)) {
    throw new ErroRespostaDados("A resposta do motorista tem um formato inválido.");
  }

  return {
    id: normalizarIdPositivo(
      dados.id,
      "A resposta do motorista contém um ID inválido.",
    ),
    nome: dados.nome,
    telefone: dados.telefone,
    placa: dados.placa,
    ...normalizarDadosTemporais(dados),
  };
}

function ehRespostaCliente(dados: unknown): dados is ClienteResposta {
  return (
    ehDadosTemporais(dados) &&
    "nome" in dados &&
    "telefone" in dados &&
    "placa" in dados &&
    "modelo" in dados &&
    typeof dados.nome === "string" &&
    typeof dados.telefone === "string" &&
    typeof dados.placa === "string" &&
    typeof dados.modelo === "string"
  );
}

function normalizarCliente(dados: unknown): Cliente {
  if (!ehRespostaCliente(dados)) {
    throw new ErroRespostaDados("A resposta do cliente tem um formato inválido.");
  }

  return {
    nome: dados.nome,
    telefone: dados.telefone,
    placa: dados.placa,
    modelo: dados.modelo,
    ...normalizarDadosTemporais(dados),
  };
}

function normalizarVagaOcupada(dados: unknown): VagaOcupada {
  if (
    !ehDadosTemporais(dados) ||
    !("numero" in dados) ||
    !("cliente_id" in dados) ||
    (typeof dados.cliente_id !== "number" &&
      typeof dados.cliente_id !== "string")
  ) {
    throw new ErroRespostaDados("A resposta da vaga tem um formato inválido.");
  }

  const numero = typeof dados.numero === "number" ? dados.numero : Number(dados.numero);
  if (!Number.isInteger(numero) || numero < 1) {
    throw new ErroRespostaDados("A resposta da vaga contém um número inválido.");
  }

  return {
    numero,
    cliente_id: normalizarIdPositivo(
      dados.cliente_id,
      "A resposta da vaga contém um ID de cliente inválido.",
    ),
    ...normalizarDadosTemporais(dados),
  };
}

function ehRespostaVagasOcupadas(dados: unknown): dados is VagasOcupadasResposta {
  return (
    typeof dados === "object" &&
    dados !== null &&
    "ocupadas" in dados &&
    Array.isArray(dados.ocupadas)
  );
}

function ehRespostaDadosCliente(dados: unknown): dados is DadosClienteResposta {
  return (
    typeof dados === "object" &&
    dados !== null &&
    "informacoes" in dados &&
    ehRespostaCliente(dados.informacoes)
  );
}

function ehRegistroHistorico(dados: unknown): dados is RegistroHistorico {
  if (typeof dados !== "object" || dados === null) {
    return false;
  }

  return (
    "nome" in dados &&
    typeof dados.nome === "string" &&
    "placa" in dados &&
    typeof dados.placa === "string" &&
    "data_entrada" in dados &&
    typeof dados.data_entrada === "string" &&
    "saida_prevista" in dados &&
    (typeof dados.saida_prevista === "string" || dados.saida_prevista === null) &&
    "data_saida_real" in dados &&
    (typeof dados.data_saida_real === "string" || dados.data_saida_real === null) &&
    "preco" in dados &&
    (typeof dados.preco === "string" ||
      typeof dados.preco === "number" ||
      dados.preco === null) &&
    "adicional" in dados &&
    (typeof dados.adicional === "string" ||
      typeof dados.adicional === "number" ||
      dados.adicional === null)
  );
}

export async function login(payload: LoginPayload): Promise<LoginResposta> {
  const resposta = await fetch("/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!resposta.ok) {
    throw await criarErroDaResposta(resposta, "Erro ao tentar entrar.");
  }

  const dados: unknown = await resposta.json();
  if (!ehRespostaComToken(dados)) {
    throw new ErroRespostaDados("A resposta do login não trouxe o token.");
  }

  salvarToken(dados.token);
  return dados as unknown as LoginResposta;
}

export async function cadastrarCliente(payload: CadastroPayload): Promise<CadastroResposta> {
  const resposta = await fetchAutenticado("/Cadastro", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!resposta.ok) {
    throw await criarErroDaResposta(resposta, "Não foi possível realizar o cadastro");
  }

  return (await resposta.json()) as CadastroResposta;
}

export async function listarVagasOcupadas(): Promise<VagaOcupada[]> {
  const resposta = await fetchAutenticado("/vagas/ocupadas");

  if (!resposta.ok) {
    throw await criarErroDaResposta(resposta, "Erro ao buscar vagas.");
  }

  const dados: unknown = await resposta.json();
  if (!ehRespostaVagasOcupadas(dados)) {
    throw new ErroRespostaDados("A resposta das vagas ocupadas tem um formato inválido.");
  }

  return dados.ocupadas.map(normalizarVagaOcupada);
}

export async function buscarDadosClientePorVaga(numero: number): Promise<Cliente> {
  const resposta = await fetchAutenticado(`/dadosCliente/${numero}`);

  if (!resposta.ok) {
    throw await criarErroDaResposta(resposta, "Erro ao buscar cliente da vaga.");
  }

  const dados: unknown = await resposta.json();
  if (!ehRespostaDadosCliente(dados)) {
    throw new ErroRespostaDados("A resposta do cliente da vaga tem um formato inválido.");
  }

  return normalizarCliente(dados.informacoes);
}

export async function buscarMotoristaPorNome(nome: string): Promise<MotoristaBuscado> {
  const resposta = await fetchAutenticado(
    `/encontraMotorista?nomeDoCliente=${encodeURIComponent(nome)}`,
  );

  if (!resposta.ok) {
    throw await criarErroDaResposta(resposta, "Erro ao buscar motorista.");
  }

  const dados: unknown = await resposta.json();
  return normalizarMotoristaBuscado(dados);
}

export async function deletarMotorista(id: number): Promise<void> {
  const resposta = await fetchAutenticado(`/deletamotorista/${id}`, {
    method: "DELETE",
  });

  if (!resposta.ok) {
    throw await criarErroDaResposta(resposta, "Erro ao deletar motorista.");
  }
}

export async function avisarCliente(numero: number): Promise<{ link: string }> {
  const resposta = await fetchAutenticado(`/avisar/${numero}`, {
    method: "POST",
  });

  if (!resposta.ok) {
    throw await criarErroDaResposta(resposta, "Erro ao avisar cliente.");
  }

  return (await resposta.json()) as { link: string };
}

export async function cadastrarFuncionario(
  payload: CadastrarFuncionarioPayload,
): Promise<void> {
  const resposta = await fetchAutenticado(
    "/funcionarios",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
    false,
  );

  if (!resposta.ok) {
    throw await criarErroDaResposta(resposta, "Não foi possível cadastrar o funcionário.");
  }
}

export async function buscarHistorico(): Promise<RegistroHistorico[]> {
  const resposta = await fetchAutenticado("/historico", {}, false);

  if (!resposta.ok) {
    throw await criarErroDaResposta(resposta, "Erro ao buscar histórico.");
  }

  const dados: unknown = await resposta.json();
  if (!Array.isArray(dados) || !dados.every(ehRegistroHistorico)) {
    throw new ErroRespostaDados("A resposta do histórico tem um formato inválido.");
  }

  return dados;
}