import connection from "../config/database.js";

import {
  associarClienteAVaga,
  buscarInformacoesDaVaga,
  buscarMotoristaPorNome,
  inserirCliente,
  listarNumerosOcupados,
  removerClientePorId,
  removerVagasDoCliente,
} from "../repositories/clientes.repository.js";
import {
  adicionarHistorico,
  atualizarHistorico,
} from "../repositories/historico.repository.js";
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
    preco

  } = dados;
  const tx = await connection.getConnection();
console.log(dados);
  try {
    await tx.beginTransaction();
  const entrada = new Date();
const saida_prevista = new Date(entrada.getTime() + duracao);

    const resultado = await inserirCliente(tx, {
      nome,
      cpf,
      telefone,
      duracao,
      placa,
      modelo,
      cor,
      preco,
      entrada
    });



    const clienteId = resultado.insertId;
    const ocupada = await listarNumerosOcupados(tx);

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
    await adicionarHistorico(
      tx,
      clienteId,
      nome,
      placa,
      entrada,
      preco,
      saida_prevista,
    );
    await tx.commit();

    return vaga;
  } catch (erro) {

    await tx.rollback();
    throw erro;
  } finally {
    tx.release();
  }
}

export async function removerMotorista(clienteId: number) {
  const tx = await connection.getConnection();

  try {
    await tx.beginTransaction();
    await removerVagasDoCliente(tx, clienteId);
    const resultado = await removerClientePorId(tx, clienteId);
    if (resultado.affectedRows === 0) {
      await tx.rollback();
      return resultado;
    }

    await atualizarHistorico(tx, clienteId, new Date(), 0);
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
