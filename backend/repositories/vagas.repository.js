import connection from "../database/sqlite.js";

export function listarVagasOcupadas() {
    return connection.prepare(`SELECT vagas_ocupadas.numero,CadastroCliente.tempo,CadastroCliente.entrada 
            FROM vagas_ocupadas INNER JOIN CadastroCliente 
            ON vagas_ocupadas.cliente_id = CadastroCliente.id`).all();
}

export function buscarClienteDaVaga(numero) {
    return connection.prepare("SELECT cliente_id FROM vagas_ocupadas WHERE numero = ?")
        .get(numero);
}

export function removerVaga(numero) {
    return connection.prepare("DELETE FROM vagas_ocupadas WHERE numero = ?").run(numero);
}

export function removerClientePorId(id) {
    return connection.prepare("DELETE FROM CadastroCliente WHERE id = ?").run(id);
}
