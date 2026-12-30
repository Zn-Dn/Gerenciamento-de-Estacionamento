

import connection from "../config/database.js";
import {
    associarClienteAVaga,
    buscarInformacoesDaVaga,
    buscarMotoristaPorNome,
    inserirCliente,
    listarNumerosOcupados,
    removerClientePorNome,
    removerVagasDoCliente
} from "../repositories/clientes.repository.js";
import { TOTAL_VAGAS } from "../config/estacionamento.js";


interface Dados{
        nome:string,
        cpf:string,
        telefone:string,
        duracao:number,
        placa:string,
        modelo:string,
        cor:string
    }
   
export async function cadastrarCliente(dados:Dados) {
 
    const { nome, cpf, telefone, duracao, placa, modelo, cor } = dados;
    const tx = await connection.getConnection();

    try {
        await tx.beginTransaction();

        const resultado = await inserirCliente(tx, {
            nome,
            cpf,
            telefone,
            duracao,
            placa,
            modelo,
            cor,
            entrada: new Date()
        });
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

export async function removerMotorista(nome:string) {
    const tx = await connection.getConnection();

    try {
        await tx.beginTransaction();
        await removerVagasDoCliente(tx, nome);
        const resultado = await removerClientePorNome(tx,nome);
        await tx.commit();

        return resultado;
    } catch (erro) {
        await tx.rollback();
        throw erro;
    } finally {
        tx.release();
    }
}

export async function obterInformacoesDaVaga(numero:number) {
    return buscarInformacoesDaVaga(numero);
}

export async function encontrarMotorista(nomeDoCliente:string) {
    return buscarMotoristaPorNome(nomeDoCliente);
}
