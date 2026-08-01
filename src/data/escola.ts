import type { Professor, Sala, Turma } from "@/lib/tipos";

/*
  O protótipo é ancorado numa data fixa.

  Nada aqui usa Math.random nem new Date(): a tela precisa ser idêntica em
  toda demo e em toda captura de portfólio. Trocar HOJE recalcula o sistema
  inteiro de forma coerente.
*/
export const HOJE = "2026-08-12";
export const COMPETENCIA = "2026-08";

export const salas: Sala[] = [
  { id: "sala-a", nome: "Sala A" },
  { id: "sala-b", nome: "Sala B" },
  { id: "estudio", nome: "Estúdio" },
];

export const professores: Professor[] = [
  {
    id: "prof-rafael",
    nome: "Rafael Nogueira",
    instrumentos: ["Violão", "Guitarra", "Baixo"],
    desde: "2023-02-06",
  },
  {
    id: "prof-juliana",
    nome: "Juliana Prado",
    instrumentos: ["Piano", "Teclado", "Canto"],
    desde: "2022-08-15",
  },
  {
    id: "prof-marcos",
    nome: "Marcos Aurélio Lima",
    instrumentos: ["Bateria", "Guitarra"],
    desde: "2024-03-04",
  },
];

export const turmas: Turma[] = [
  // segunda
  { id: "t01", nome: "Violão · Iniciante", instrumento: "Violão", professorId: "prof-rafael", salaId: "sala-a", dia: "seg", inicio: "14:00", fim: "15:00" },
  { id: "t02", nome: "Piano · Iniciante", instrumento: "Piano", professorId: "prof-juliana", salaId: "sala-b", dia: "seg", inicio: "15:00", fim: "16:00" },
  { id: "t03", nome: "Bateria · Iniciante", instrumento: "Bateria", professorId: "prof-marcos", salaId: "estudio", dia: "seg", inicio: "16:00", fim: "17:00" },
  // terça
  { id: "t04", nome: "Guitarra · Intermediário", instrumento: "Guitarra", professorId: "prof-rafael", salaId: "sala-a", dia: "ter", inicio: "14:00", fim: "15:00" },
  { id: "t05", nome: "Canto · Iniciante", instrumento: "Canto", professorId: "prof-juliana", salaId: "sala-b", dia: "ter", inicio: "15:00", fim: "16:00" },
  // quarta
  { id: "t06", nome: "Violão · Intermediário", instrumento: "Violão", professorId: "prof-rafael", salaId: "sala-a", dia: "qua", inicio: "14:00", fim: "15:00" },
  { id: "t07", nome: "Piano · Intermediário", instrumento: "Piano", professorId: "prof-juliana", salaId: "sala-b", dia: "qua", inicio: "15:00", fim: "16:00" },
  { id: "t08", nome: "Bateria · Intermediário", instrumento: "Bateria", professorId: "prof-marcos", salaId: "estudio", dia: "qua", inicio: "16:00", fim: "17:00" },
  { id: "t09", nome: "Baixo · Iniciante", instrumento: "Baixo", professorId: "prof-rafael", salaId: "sala-a", dia: "qua", inicio: "17:00", fim: "18:00" },
  { id: "t10", nome: "Teclado · Iniciante", instrumento: "Teclado", professorId: "prof-juliana", salaId: "sala-b", dia: "qua", inicio: "18:00", fim: "19:00" },
  // quinta
  { id: "t11", nome: "Guitarra · Iniciante", instrumento: "Guitarra", professorId: "prof-marcos", salaId: "estudio", dia: "qui", inicio: "14:00", fim: "15:00" },
  { id: "t12", nome: "Canto · Intermediário", instrumento: "Canto", professorId: "prof-juliana", salaId: "sala-b", dia: "qui", inicio: "15:00", fim: "16:00" },
  // sexta
  { id: "t13", nome: "Guitarra · Avançado", instrumento: "Guitarra", professorId: "prof-rafael", salaId: "sala-a", dia: "sex", inicio: "14:00", fim: "15:00" },
  { id: "t14", nome: "Bateria · Avançado", instrumento: "Bateria", professorId: "prof-marcos", salaId: "estudio", dia: "sex", inicio: "16:00", fim: "17:00" },
  // sábado
  { id: "t15", nome: "Piano · Avançado", instrumento: "Piano", professorId: "prof-juliana", salaId: "sala-b", dia: "sáb", inicio: "10:00", fim: "11:00" },
];

export const professorPorId = new Map(professores.map((p) => [p.id, p]));
export const turmaPorId = new Map(turmas.map((t) => [t.id, t]));
export const salaPorId = new Map(salas.map((s) => [s.id, s]));
