/*
  As interfaces que o backend vai implementar na semana 1.
  Se algo aqui estiver errado, é mais barato descobrir agora.
*/

export type Instrumento =
  | "Violão"
  | "Guitarra"
  | "Baixo"
  | "Piano"
  | "Teclado"
  | "Bateria"
  | "Canto";

export type Nivel = "Iniciante" | "Intermediário" | "Avançado";

export type StatusCobranca = "pago" | "aguardando" | "vencido";

export type MetodoPagamento = "Pix" | "Cartão" | "Boleto";

export type StatusPresenca = "presente" | "falta" | "reposicao" | "pendente";

export type DiaSemana = "seg" | "ter" | "qua" | "qui" | "sex" | "sáb";

export interface Sala {
  id: string;
  nome: string;
}

export interface Professor {
  id: string;
  nome: string;
  instrumentos: Instrumento[];
  desde: string;
}

export interface Responsavel {
  nome: string;
  telefone: string;
  parentesco: string;
}

export type MotivoDesconto =
  | "Irmão matriculado"
  | "Indicação"
  | "Bolsa parcial"
  | "Segundo instrumento"
  | "Negociado";

export interface Desconto {
  /** Em reais ou em pontos percentuais, conforme `tipo`. */
  valor: number;
  tipo: "reais" | "percentual";
  motivo: MotivoDesconto;
}

export interface Aluno {
  id: string;
  nome: string;
  instrumento: Instrumento;
  nivel: Nivel;
  professorId: string;
  turmaId: string;
  /** Já com o desconto aplicado. É este valor que vira cobrança. */
  mensalidade: number;
  /** O valor de tabela do nível, antes do desconto. */
  mensalidadeCheia: number;
  desconto?: Desconto;
  desde: string;
  /** Menores de idade têm responsável; a cobrança vai para ele. */
  responsavel?: Responsavel;
  telefone?: string;
}

export interface Turma {
  id: string;
  nome: string;
  instrumento: Instrumento;
  professorId: string;
  salaId: string;
  dia: DiaSemana;
  inicio: string;
  fim: string;
}

export interface Cobranca {
  id: string;
  alunoId: string;
  /** Mês de referência, no formato AAAA-MM. */
  competencia: string;
  valor: number;
  vencimento: string;
  status: StatusCobranca;
  pagoEm?: string;
  metodo?: MetodoPagamento;
}

export interface Presenca {
  alunoId: string;
  status: StatusPresenca;
}

export interface Aula {
  id: string;
  turmaId: string;
  data: string;
  inicio: string;
  fim: string;
  presencas: Presenca[];
}

export interface Trilha {
  id: string;
  nome: string;
  instrumento: Instrumento;
  nivel: Nivel;
}

export interface Video {
  id: string;
  titulo: string;
  trilhaId: string;
  /** Duração em minutos. */
  duracao: number;
  assistido: boolean;
  publicadoEm: string;
}

export interface Material {
  id: string;
  titulo: string;
  trilhaId: string;
  paginas: number;
}

export interface Aviso {
  id: string;
  titulo: string;
  corpo: string;
  data: string;
}
