

export function paraMilissegundos(numero: number, unidade: "minutos" | "horas"): number {
  if (unidade === "horas") {
    return numero * 60 * 60 * 1000;
  }

  return numero * 60 * 1000;
}

export function calcularHoraSaidaEmMs(entradaMs: number, tempoMs: number): number {
  if (!Number.isFinite(entradaMs) || !Number.isFinite(tempoMs) || tempoMs <= 0) {
    throw new RangeError("Data de entrada ou duração inválida.");
  }

  const saidaMs = entradaMs + tempoMs;
  if (!Number.isFinite(saidaMs) || !Number.isFinite(new Date(saidaMs).getTime())) {
    throw new RangeError("Horário de saída inválido.");
  }

  return saidaMs;
}

export function formatarHora(dataMs: number): string {
  if (!Number.isFinite(dataMs) || !Number.isFinite(new Date(dataMs).getTime())) {
    return "Horário indisponível";
  }

  return new Date(dataMs).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function calcularTempoRestante(agoraMs: number, fimMs: number): number {
  if (!Number.isFinite(agoraMs) || !Number.isFinite(fimMs)) {
    return Number.NaN;
  }

  return fimMs - agoraMs;
}

export function formatarContador(restanteMs: number): string {
  if (!Number.isFinite(restanteMs)) {
    return "Tempo indisponível";
  }

  if (restanteMs <= 0) {
    return "tempo esgotado";
  }

  const totalSegundos = Math.floor(restanteMs / 1000);
  const minutos = Math.floor(totalSegundos / 60);
  const segundos = totalSegundos % 60;

  return `${minutos}:${String(segundos).padStart(2, "0")}`;
}

export function formatarTempo(tempoEmMs: number): string {
  const horas = Math.floor(tempoEmMs / 3600000);
  const minutos = Math.floor((tempoEmMs % 3600000) / 60000);

  if (horas === 0) {
    return `${minutos} min`;
  }

  if (minutos === 0) {
    return `${horas}h`;
  }

  return `${horas}h ${minutos}min`;
}

export function formatarTelefone(telefone: string): string {
  const numeros = telefone.replace(/\D/g, "");

  if (numeros.length < 11) {
    return "Valor não corresponde";
  }

  return numeros.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
}

export function calcularValor(tempoEmMs: number, valorHora: number): number {
  const horas = tempoEmMs / 3600000;
  return Number((horas * valorHora).toFixed(2));
}

export function formatarMoeda(valor: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

export function calcularExcedenteMs(restanteMs: number): number {
  if (restanteMs >= 0) {
    return 0;
  }

  return Math.abs(restanteMs);
}