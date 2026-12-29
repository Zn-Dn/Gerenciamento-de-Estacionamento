import type {
  CadastroPayload,
  CadastroResposta,
  Cliente,
  DadosClienteResposta,
  LoginPayload,
  LoginResposta,
  MotoristaBuscado,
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

  const dados = (await resposta.json()) as VagasOcupadasResposta;

  return Array.isArray(dados.ocupadas) ? dados.ocupadas : [];
}

export async function buscarDadosClientePorVaga(numero: number): Promise<Cliente> {
  const resposta = await fetch(`/dadosCliente/${numero}`);

  if (!resposta.ok) {
    throw criarErroHttp(resposta.status, "Erro ao buscar cliente da vaga.");
  }

  const dados = (await resposta.json()) as DadosClienteResposta;

  return dados.informacoes;
}

export async function buscarMotoristaPorNome(nome: string): Promise<MotoristaBuscado> {
  const resposta = await fetch(`/encontraMotorista?nomeDoCliente=${encodeURIComponent(nome)}`
);

  if (!resposta.ok) {
    throw criarErroHttp(resposta.status, "Erro ao buscar motorista.");
  }

  return (await resposta.json()) as MotoristaBuscado;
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