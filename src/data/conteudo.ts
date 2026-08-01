import type { Aviso, Instrumento, Material, Trilha, Video } from "@/lib/tipos";

/*
  Biblioteca de aulas online.

  Os vídeos ficam no YouTube como links não listados, incorporados na
  plataforma — a decisão está registrada na proposta, junto com o ponto de
  atenção: "não listado" esconde o vídeo das buscas, mas quem tiver o link
  assiste. A tela precisa dizer isso, e não esconder.
*/

export const trilhas: Trilha[] = [
  { id: "tr-piano-2", nome: "Piano · Harmonia funcional", instrumento: "Piano", nivel: "Intermediário" },
  { id: "tr-piano-1", nome: "Piano · Primeiros acordes", instrumento: "Piano", nivel: "Iniciante" },
  { id: "tr-violao-1", nome: "Violão · Ritmos brasileiros", instrumento: "Violão", nivel: "Iniciante" },
  { id: "tr-violao-2", nome: "Violão · Dedilhado e arpejos", instrumento: "Violão", nivel: "Intermediário" },
  { id: "tr-guitarra-2", nome: "Guitarra · Escalas e improviso", instrumento: "Guitarra", nivel: "Intermediário" },
  { id: "tr-bateria-1", nome: "Bateria · Independência", instrumento: "Bateria", nivel: "Iniciante" },
  { id: "tr-canto-1", nome: "Canto · Respiração e apoio", instrumento: "Canto", nivel: "Iniciante" },
  { id: "tr-teoria", nome: "Teoria musical aplicada", instrumento: "Piano", nivel: "Intermediário" },
];

export const videos: Video[] = [
  // piano intermediário
  { id: "v01", titulo: "Campo harmônico maior", trilhaId: "tr-piano-2", duracao: 14, assistido: true, publicadoEm: "2026-03-04" },
  { id: "v02", titulo: "Cifras: leitura e execução", trilhaId: "tr-piano-2", duracao: 11, assistido: true, publicadoEm: "2026-03-18" },
  { id: "v03", titulo: "Inversões de acordes", trilhaId: "tr-piano-2", duracao: 18, assistido: true, publicadoEm: "2026-04-02" },
  { id: "v04", titulo: "Cadências: II–V–I na prática", trilhaId: "tr-piano-2", duracao: 22, assistido: false, publicadoEm: "2026-05-11" },
  { id: "v05", titulo: "Acompanhamento em levada de samba", trilhaId: "tr-piano-2", duracao: 16, assistido: false, publicadoEm: "2026-06-20" },
  // piano iniciante
  { id: "v06", titulo: "Postura e posição das mãos", trilhaId: "tr-piano-1", duracao: 9, assistido: false, publicadoEm: "2026-02-10" },
  { id: "v07", titulo: "Os primeiros cinco dedos", trilhaId: "tr-piano-1", duracao: 12, assistido: false, publicadoEm: "2026-02-24" },
  { id: "v08", titulo: "Acordes maiores e menores", trilhaId: "tr-piano-1", duracao: 15, assistido: false, publicadoEm: "2026-03-09" },
  // violão iniciante
  { id: "v09", titulo: "Afinação sem afinador", trilhaId: "tr-violao-1", duracao: 8, assistido: false, publicadoEm: "2026-01-20" },
  { id: "v10", titulo: "Batida de samba em dois tempos", trilhaId: "tr-violao-1", duracao: 17, assistido: false, publicadoEm: "2026-02-14" },
  { id: "v11", titulo: "Bossa nova: a levada de João", trilhaId: "tr-violao-1", duracao: 21, assistido: false, publicadoEm: "2026-04-28" },
  { id: "v12", titulo: "Troca de acordes sem parar a mão", trilhaId: "tr-violao-1", duracao: 13, assistido: false, publicadoEm: "2026-05-30" },
  // violão intermediário
  { id: "v13", titulo: "Arpejo em quatro dedos", trilhaId: "tr-violao-2", duracao: 19, assistido: false, publicadoEm: "2026-03-22" },
  { id: "v14", titulo: "Pestana sem dor", trilhaId: "tr-violao-2", duracao: 14, assistido: false, publicadoEm: "2026-06-05" },
  // guitarra
  { id: "v15", titulo: "Escala pentatônica nas cinco posições", trilhaId: "tr-guitarra-2", duracao: 24, assistido: false, publicadoEm: "2026-02-28" },
  { id: "v16", titulo: "Bend, vibrato e slide", trilhaId: "tr-guitarra-2", duracao: 16, assistido: false, publicadoEm: "2026-04-15" },
  { id: "v17", titulo: "Improviso sobre blues em Lá", trilhaId: "tr-guitarra-2", duracao: 27, assistido: false, publicadoEm: "2026-07-01" },
  // bateria
  { id: "v18", titulo: "Coordenação: mão direita e bumbo", trilhaId: "tr-bateria-1", duracao: 15, assistido: false, publicadoEm: "2026-01-15" },
  { id: "v19", titulo: "Groove básico de rock", trilhaId: "tr-bateria-1", duracao: 11, assistido: false, publicadoEm: "2026-03-01" },
  { id: "v20", titulo: "Viradas de quatro tempos", trilhaId: "tr-bateria-1", duracao: 18, assistido: false, publicadoEm: "2026-05-19" },
  // canto
  { id: "v21", titulo: "Respiração diafragmática", trilhaId: "tr-canto-1", duracao: 12, assistido: false, publicadoEm: "2026-02-05" },
  { id: "v22", titulo: "Aquecimento vocal em cinco minutos", trilhaId: "tr-canto-1", duracao: 6, assistido: false, publicadoEm: "2026-03-12" },
  // teoria
  { id: "v23", titulo: "Escalas maiores nas 12 tonalidades", trilhaId: "tr-teoria", duracao: 25, assistido: true, publicadoEm: "2026-04-08" },
  { id: "v24", titulo: "Leitura rítmica — figuras e pausas", trilhaId: "tr-teoria", duracao: 13, assistido: false, publicadoEm: "2026-05-06" },
  { id: "v25", titulo: "Intervalos: reconhecimento auditivo", trilhaId: "tr-teoria", duracao: 19, assistido: false, publicadoEm: "2026-06-17" },
];

export const materiais: Material[] = [
  { id: "m01", titulo: "Caderno de cifras — nível 1", trilhaId: "tr-violao-1", paginas: 24 },
  { id: "m02", titulo: "Tabela de acordes maiores e menores", trilhaId: "tr-piano-1", paginas: 4 },
  { id: "m03", titulo: "Exercícios de leitura rítmica", trilhaId: "tr-teoria", paginas: 12 },
  { id: "m04", titulo: "Diagramas da pentatônica", trilhaId: "tr-guitarra-2", paginas: 6 },
  { id: "m05", titulo: "Rudimentos essenciais", trilhaId: "tr-bateria-1", paginas: 18 },
];

export const avisos: Aviso[] = [
  {
    id: "av01",
    titulo: "Sarau de encerramento do semestre",
    corpo:
      "Dia 12 de dezembro, às 19h, no Estúdio. Cada turma apresenta uma peça. As inscrições abrem em novembro.",
    data: "2026-08-10",
  },
  {
    id: "av02",
    titulo: "Estúdio fechado para manutenção",
    corpo:
      "Na sexta, 14/08, o Estúdio fica indisponível. As aulas de bateria do dia foram remarcadas para sábado.",
    data: "2026-08-07",
  },
  {
    id: "av03",
    titulo: "Nova trilha de teoria musical",
    corpo:
      "A trilha de teoria aplicada está publicada na biblioteca, com três vídeos. Vale assistir antes da próxima aula.",
    data: "2026-08-03",
  },
];

export function videosDaTrilha(trilhaId: string) {
  return videos.filter((v) => v.trilhaId === trilhaId);
}

export function materiaisDaTrilha(trilhaId: string) {
  return materiais.filter((m) => m.trilhaId === trilhaId);
}

/** A trilha que atende um aluno, pelo instrumento e nível dele. */
export function trilhaDoAluno(instrumento: Instrumento, nivel: string) {
  return (
    trilhas.find((t) => t.instrumento === instrumento && t.nivel === nivel) ??
    trilhas.find((t) => t.instrumento === instrumento) ??
    trilhas[0]
  );
}
