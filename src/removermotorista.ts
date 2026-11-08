import { deletarMotoristaPorVaga } from "./ts/api.js";

export async function removerMotorista(numero: number): Promise<boolean> {
  try {
    await deletarMotoristaPorVaga(numero);
    return true;
  } catch (erro) {
    console.log("erro ao excluir", erro);
    return false;
  }
}