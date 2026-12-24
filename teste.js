import { marcarAvisoEnviado } from "./backend/repositories/avisos.repository.js";

async function testa() {
  try {
    const avisos = await marcarAvisoEnviado(1);
    console.log(avisos);
  } catch (erro) {
    console.error(erro);
  }
}

testa();