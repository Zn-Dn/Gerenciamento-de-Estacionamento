import connection from "../database/sqlite.js";
import {
    buscarClienteDaVaga,
    listarVagasOcupadas,
    removerClientePorId,
    removerVaga
} from "../repositories/vagas.repository.js";
import { TOTAL_VAGAS } from "../config/estacionamento.js";

const liberaVaga = connection.transaction((numero) => {
    const vaga = buscarClienteDaVaga(numero);

    if (!vaga) {
        return 0;
    }

    removerVaga(numero);
    removerClientePorId(vaga.cliente_id);

    return 1;
});

export function obterVagasOcupadas() {
    return listarVagasOcupadas();
}

export function liberarVaga(numero) {
    return liberaVaga(numero);
}

export function numeroDeVagaValido(numero) {
    return Number.isInteger(numero) && numero >= 1 && numero <= TOTAL_VAGAS;
}
