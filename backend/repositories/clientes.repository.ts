import connection from "../config/database.js";

import type {
  PoolConnection,
  ResultSetHeader,
  RowDataPacket,
} from "mysql2/promise";
export async function inserirCliente(
  tx: PoolConnection,
  {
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
  }: {
    nome: string;
    cpf: string;
    telefone: string;
    duracao: number;
    placa: string;
    modelo: string;
    cor: string;
    preco: number;
    saida_prevista: Date;
    entrada: Date;
  },
): Promise<ResultSetHeader> {
  const [result] = await tx.execute<ResultSetHeader>(
    `INSERT INTO cadastrocliente(nome, cpf, telefone, duracao, placa, modelo, cor,preco, entrada, saida_prevista)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [nome, cpf, telefone, duracao, placa, modelo, cor, preco, entrada, saida_prevista   ],
  );

  return result;
}

export async function listarNumerosOcupados() {
  const [rows] = await connection.query<RowDataPacket[]>(
    "SELECT id AS numero FROM vagas_ocupadas",
  );
  return rows;
}

export async function associarClienteAVaga(
  tx: PoolConnection,
  numero: number,
  clienteId: number,
) {
  const [result] = await tx.query<ResultSetHeader>(
    "INSERT INTO vagas_ocupadas (id, cliente_id) VALUES (?, ?)",
    [numero, clienteId],
  );

  return result;
}

export async function removerVagasDoCliente(tx: PoolConnection, nome: string) {
  const [result] = await tx.query<ResultSetHeader>(
    `DELETE FROM vagas_ocupadas
         WHERE cliente_id IN (SELECT id FROM cadastrocliente WHERE nome = ?)`,
    [nome],
  );
  return result;
}

export async function removerClientePorNome(
  tx: PoolConnection,
  nome: string,
): Promise<ResultSetHeader> {
  const [result] = await tx.query<ResultSetHeader>(
    "DELETE FROM cadastrocliente WHERE nome = ?",
    [nome],
  );
  return result;
}

export async function buscarInformacoesDaVaga(numero: number) {
  const [rows] = await connection.query<RowDataPacket[]>(
    `SELECT
            cadastrocliente.nome,
            cadastrocliente.telefone,
            cadastrocliente.duracao AS tempo,
            cadastrocliente.placa,
            cadastrocliente.modelo,
            cadastrocliente.entrada
         FROM vagas_ocupadas
         INNER JOIN cadastrocliente
            ON vagas_ocupadas.cliente_id = cadastrocliente.id
         WHERE vagas_ocupadas.id = ?`,
    [numero],
  );

  return rows[0] ?? null;
}

export async function buscarMotoristaPorNome(nome: string) {
  const [rows] = await connection.query<RowDataPacket[]>(
    `SELECT nome, telefone, placa, duracao AS tempo, entrada
         FROM cadastrocliente
         WHERE lower(nome) =  lower(?)`,
    [nome],
  );

  return rows[0] ?? null;
}
