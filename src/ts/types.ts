export interface Cliente {
  nome: string;
  telefone: string;
  entrada: number;
  placa: string;
  modelo: string;
  tempo: number;
}

export interface VagaOcupada {
  numero: number;
  cliente_id: number;
  entrada: number;
  tempo: number;
}

export interface DadosTemporaisResposta {
  entrada: string | number;
  tempo: string | number;
}

export interface VagaOcupadaResposta extends DadosTemporaisResposta {
  numero: number | string;
  cliente_id: number | string;
}

export interface CadastroPayload {
  nome: string;
  cpf: string;
  telefone: string;
  tempo: number;
  preco: number;
  placa: string;
  modelo: string;
  cor: string;
}

export interface CadastroResposta {
  erro?: string;
}

export interface VagasOcupadasResposta {
  ocupadas: VagaOcupadaResposta[];
}

export interface ClienteResposta
  extends Omit<Cliente, "entrada" | "tempo">,
    DadosTemporaisResposta {}

export interface DadosClienteResposta {
  informacoes: ClienteResposta;
}

export interface LoginPayload {
  email: string;
  senha: string;
}

export interface LoginResposta {
  status: boolean;
  erro?: string;
  token?: string;
  mensagem?: string;
}

export interface MotoristaBuscado {
  id: number;
  nome: string;
  telefone: string;
  entrada: number;
  placa: string;
  tempo: number;
}

export interface MotoristaBuscadoResposta
  extends Omit<MotoristaBuscado, "entrada" | "tempo">,
    DadosTemporaisResposta {}

export interface CadastrarFuncionarioPayload {
  nome: string;
  email: string;
  senhafunc: string;
  emailAdm: string;
  senhaAdm: string;
}

export interface RegistroHistorico {
  nome: string;
  placa: string;
  data_entrada: string;
  saida_prevista: string | null;
  data_saida_real: string | null;
  preco: string | number | null;
  adicional: string | number | null;
}
