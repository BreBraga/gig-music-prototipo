const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const brlCurto = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

export function dinheiro(valor: number) {
  return brl.format(valor);
}

/** Para totais grandes, onde os centavos só atrapalham a varredura. */
export function dinheiroCurto(valor: number) {
  return brlCurto.format(valor);
}

const DIAS = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
];

const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/** Converte AAAA-MM-DD em Date sem cair no fuso do navegador. */
function parse(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(a, m - 1, d);
}

export function dataLonga(iso: string) {
  const d = parse(iso);
  return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
}

export function dataCurta(iso: string) {
  const d = parse(iso);
  return `${String(d.getDate()).padStart(2, "0")}/${String(
    d.getMonth() + 1,
  ).padStart(2, "0")}`;
}

/** "2026-07" vira "julho de 2026". */
export function competenciaLonga(competencia: string) {
  const [a, m] = competencia.split("-").map(Number);
  return `${MESES[m - 1]} de ${a}`;
}

/** Dias entre duas datas ISO. Negativo quando a primeira já passou. */
export function diasEntre(de: string, ate: string) {
  const ms = parse(ate).getTime() - parse(de).getTime();
  return Math.round(ms / 86_400_000);
}

/*
  Telefone brasileiro, formatado enquanto se digita.

  Aceita fixo de 8 dígitos e celular de 9. Descarta o que passar de 11
  dígitos em vez de deixar o campo virar uma fila de números.
*/
export function mascaraTelefone(entrada: string) {
  const d = entrada.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  const ddd = `(${d.slice(0, 2)}`;
  if (d.length <= 6) return `${ddd}) ${d.slice(2)}`;
  const corte = d.length > 10 ? 7 : 6;
  return `${ddd}) ${d.slice(2, corte)}-${d.slice(corte)}`;
}

/** Deixa a primeira letra maiúscula, sem mexer no resto da frase. */
export function capitalizar(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function primeiroNome(nome: string) {
  return nome.split(" ")[0];
}

export function iniciais(nome: string) {
  const partes = nome.split(" ").filter(Boolean);
  const primeira = partes[0]?.[0] ?? "";
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primeira + ultima).toUpperCase();
}
