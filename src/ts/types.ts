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
  entrada: number;
  tempo: number;
}

export interface CadastroPayload {
  nome: string;
  cpf: string;
  telefone: string;
  tempo: number;
  placa: string;
  modelo: string;
  cor: string;
}

export interface CadastroResposta {
  erro?: string;
}

export interface VagasOcupadasResposta {
  ocupadas: VagaOcupada[];
}

export interface DadosClienteResposta {
  informacoes: Cliente;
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
  nome: string;
  telefone: string;
  entrada: number;
  placa: string;
  modelo: string;
  tempo: number;
}
