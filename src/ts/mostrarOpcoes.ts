import { removerMotorista } from "./removermotorista.js";
import { EntrarEmContanto } from "./entraEmContanto.js";

export function criarOpcoes(clienteId: number, telefone: string): HTMLElement {
  const opcoes = document.createElement("div");
  opcoes.classList.add("opcoesmenu");

  const contato = document.createElement("button");
  contato.classList.add("contantoCliente");
  contato.textContent = "Entrar em contato";

  contato.addEventListener("click", () => {
    EntrarEmContanto(telefone);
  });

  const deleta = document.createElement("button");
  deleta.classList.add("deletamostorista");
  deleta.textContent = "Excluir";

  deleta.addEventListener("click", async () => {
    if (!confirm("Deseja realmente excluir este motorista?")) return;

    try {
      await removerMotorista(clienteId);
      location.reload();
    } catch (erro) {
      console.log("Erro ao excluir motorista:", erro);
    }
  });

  opcoes.append(contato, deleta);
  return opcoes;
}