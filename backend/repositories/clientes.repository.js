import connection from "../config/database.js";

export async function inserirCliente(tx, { nome, cpf, telefone, tempo, placa, modelo, cor, entrada }) {
    const [result] = await tx.execute(
        `INSERT INTO cadastrocliente(nome, cpf, telefone, duracao, placa, modelo, cor, entrada)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [nome, cpf, telefone, tempo, placa, modelo, cor, entrada]
    );

    return result;
}

export async function listarNumerosOcupados(tx) {
    const [rows] = await tx.execute("SELECT id AS numero FROM vagas_ocupadas");
    return rows;
}

export async function associarClienteAVaga(tx, numero, clienteId) {
    const [result] = await tx.execute(
        "INSERT INTO vagas_ocupadas (id, cliente_id) VALUES (?, ?)",
        [numero, clienteId]
    );

    return result;
}

export async function removerVagasDoCliente(tx, nome) {
    const [result] = await tx.execute(
        `DELETE FROM vagas_ocupadas
         WHERE cliente_id IN (SELECT id FROM cadastrocliente WHERE nome = ?)`,
        [nome]
    );

    return result;
}

export async function removerClientePorNome(tx, nome) {
    const [result] = await tx.execute(
        "DELETE FROM cadastrocliente WHERE nome = ?",
        [nome]
    );

    return result;
}

export async function buscarInformacoesDaVaga(numero) {
    const [rows] = await connection.execute(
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
        [numero]
    );

    return rows[0] ?? null;
}

export async function buscarMotoristaPorNome(nome) {
    const [rows] = await connection.execute(
        `SELECT nome, telefone, placa, duracao AS tempo, entrada
         FROM cadastrocliente
         WHERE nome = ?`,
        [nome]
    );

    return rows[0] ?? null;
}
