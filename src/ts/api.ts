import type {
  CadastroPayload,
  CadastroResposta,
  Cliente,
  ClienteResposta,
  DadosClienteResposta,
  DadosTemporaisResposta,
  LoginPayload,
  LoginResposta,
  MotoristaBuscado,
  MotoristaBuscadoResposta,
  VagaOcupada,
  VagasOcupadasResposta,
} from "./types.js";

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

function ehRespostaMotorista(dados: unknown): dados is MotoristaBuscadoResposta {
  return (
    ehDadosTemporais(dados) &&
    "nome" in dados &&
    "telefone" in dados &&
    "placa" in dados &&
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
  if (!ehDadosTemporais(dados) || !("numero" in dados)) {
    throw new ErroRespostaDados("A resposta da vaga tem um formato inválido.");
  }

  const numero = typeof dados.numero === "number" ? dados.numero : Number(dados.numero);
  if (!Number.isInteger(numero) || numero < 1) {
    throw new ErroRespostaDados("A resposta da vaga contém um número inválido.");
  }

  return {
    numero,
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

export async function login(payload: LoginPayload): Promise<LoginResposta> {
  const resposta = await fetch("/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw criarErroHttp(
      resposta.status,
      (dados as { erro?: string }).erro ?? "Erro ao tentar entrar."
    );
  }
console.log("login.js carregado na api");
  return dados as LoginResposta;
}

export async function cadastrarCliente(payload: CadastroPayload): Promise<CadastroResposta> {
  const resposta = await fetch("/Cadastro", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw criarErroHttp(
      resposta.status,
      (dados as { erro?: string }).erro ?? "Não foi possível realizar o cadastro"
    );
  }

  return dados as CadastroResposta;
}

export async function listarVagasOcupadas(): Promise<VagaOcupada[]> {
  const resposta = await fetch("/vagas/ocupadas");

  if (!resposta.ok) {
    throw criarErroHttp(resposta.status, "Erro ao buscar vagas.");
  }

  const dados: unknown = await resposta.json();
  if (!ehRespostaVagasOcupadas(dados)) {
    throw new ErroRespostaDados("A resposta das vagas ocupadas tem um formato inválido.");
  }

  return dados.ocupadas.map(normalizarVagaOcupada);
}

export async function buscarDadosClientePorVaga(numero: number): Promise<Cliente> {
  const resposta = await fetch(`/dadosCliente/${numero}`);

  if (!resposta.ok) {
    throw criarErroHttp(resposta.status, "Erro ao buscar cliente da vaga.");
  }

  const dados: unknown = await resposta.json();
  if (!ehRespostaDadosCliente(dados)) {
    throw new ErroRespostaDados("A resposta do cliente da vaga tem um formato inválido.");
  }

  return normalizarCliente(dados.informacoes);
}

export async function buscarMotoristaPorNome(nome: string): Promise<MotoristaBuscado> {
  const resposta = await fetch(`/encontraMotorista?nomeDoCliente=${encodeURIComponent(nome)}`
);

  if (!resposta.ok) {
    throw criarErroHttp(resposta.status, "Erro ao buscar motorista.");
  }

  const dados: unknown = await resposta.json();
  return normalizarMotoristaBuscado(dados);
}

export async function deletarMotorista(nome: string): Promise<void> {
  const resposta = await fetch(`/deletamotorista/${encodeURIComponent(nome)}`, {
    method: "DELETE",
  });

  if (!resposta.ok) {
    throw criarErroHttp(resposta.status, "Erro ao deletar motorista.");
  }
}

export async function avisarCliente(numero: number): Promise<{ link: string }> {
  const resposta = await fetch(`/avisar/${numero}`, {
    method: "POST",
  });

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw criarErroHttp(
      resposta.status,
      (dados as { erro?: string }).erro ?? "Erro ao avisar cliente."
    );
  }

  return dados as { link: string };
}



export async function deletarMotoristaPorVaga(numero: number): Promise<void> {
  const resposta = await fetch(`/vagas/${numero}`, { method: "DELETE" });

  if (!resposta.ok) {
    throw criarErroHttp(resposta.status, "Erro ao liberar a vaga.");
  }
}