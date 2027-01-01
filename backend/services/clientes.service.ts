import connection from "../config/database.js";
import { adicionarHistorico } from "../repositories/historico.repository.js";
import {
  associarClienteAVaga,
  buscarInformacoesDaVaga,
  buscarMotoristaPorNome,
  inserirCliente,
  listarNumerosOcupados,
  removerClientePorNome,
  removerVagasDoCliente,
} from "../repositories/clientes.repository.js";
import { atualizarHistorico } from "../repositories/historico.repository.js";
import { TOTAL_VAGAS } from "../config/estacionamento.js";

interface Dados {
  nome: string;
  cpf: string;
  telefone: string;
  duracao: number;
  placa: string;
  modelo: string;
  cor: string;
  preco: number;
  saida_prevista: Date;
}

export async function cadastrarCliente(dados: Dados) {
  const {
    nome,
    cpf,
    telefone,
    duracao,
    placa,
    modelo,
    cor,
    preco,
    saida_prevista,
  } = dados;
  const tx = await connection.getConnection();

  try {
    await tx.beginTransaction();
    const entrada = new Date();
    const resultado = await inserirCliente(tx, {
      nome,
      cpf,
      telefone,
      duracao,
      placa,
      modelo,
      cor,
      preco,
      saida_prevista,
      entrada,
    });

    await adicionarHistorico(tx, nome, placa, entrada, preco, saida_prevista);

    const clienteId = resultado.insertId;
    const ocupada = await listarNumerosOcupados();

    const ocupadas = ocupada.map((linha) => linha.numero);
    const livres = [];

    for (let n = 1; n <= TOTAL_VAGAS; n++) {
      if (!ocupadas.includes(n)) livres.push(n);
    }

    if (livres.length === 0) {
      throw new Error("LOTADO");
    }

    const vaga = livres[Math.floor(Math.random() * livres.length)];
    await associarClienteAVaga(tx, vaga, clienteId);
    await tx.commit();

    return vaga;
  } catch (erro) {
    await tx.rollback();
    throw erro;
  } finally {
    tx.release();
  }
}

export async function removerMotorista(nome: string) {
  const tx = await connection.getConnection();

  try {
    await tx.beginTransaction();
    await removerVagasDoCliente(tx, nome);
    await atualizarHistorico(tx, nome, new Date(), 0);
    const resultado = await removerClientePorNome(tx, nome);
    await tx.commit();

    return resultado;
  } catch (erro) {
    await tx.rollback();
    throw erro;
  } finally {
    tx.release();
  }
}

export async function obterInformacoesDaVaga(numero: number) {
  console.log(numero);
  return buscarInformacoesDaVaga(numero);
}

export async function encontrarMotorista(nomeDoCliente: string) {
  console.log(nomeDoCliente);
  return buscarMotoristaPorNome(nomeDoCliente);
}
