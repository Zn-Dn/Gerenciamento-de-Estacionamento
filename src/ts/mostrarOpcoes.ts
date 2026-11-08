import { removerMotorista } from "../removermotorista.js";

export function criarOpcoes(numero: number): HTMLElement {
  const opcoes = document.createElement("div");
  opcoes.classList.add("opcoesmenu")

  const contato = document.createElement("button");
  contato.classList.add("contantoCliente")
  contato.textContent = "Entrar em contato";

  const deleta = document.createElement("button");
  deleta.classList.add("deletamostorista")
  deleta.textContent = "Excluir";

  deleta.addEventListener("click", () => {
    removerMotorista(numero);

    if (deleta) {
    location.reload();
  }
  });

  opcoes.append(contato, deleta);
  return opcoes;
}