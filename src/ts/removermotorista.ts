import { deletarMotorista } from "./api.js";

export async function removerMotorista(clienteId: number): Promise<boolean> {
  try {
    await deletarMotorista(clienteId);
    return true;
  } catch (erro) {
    console.log("erro ao excluir", erro);
    return false;
  }
}