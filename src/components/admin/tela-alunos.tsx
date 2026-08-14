"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Botao,
  Cabecalho,
  Cartao,
  COR_DA_COBRANCA,
  SeloCobranca,
} from "@/components/ui/primitivos";
import { Anel, Barras, type FatiaDoAnel, type ItemDeBarra } from "@/components/ui/graficos";
import { BarraDeFiltro } from "@/components/ui/barra-de-filtro";
import { alunos as alunosBase, valorDoDesconto } from "@/data/alunos";
import { cobrancaPorAluno } from "@/data/financeiro";
import {
  professorPorId,
  professores,
  turmaPorId,
  turmas,
} from "@/data/escola";
import type { Aluno, Desconto, MotivoDesconto, Nivel } from "@/lib/tipos";
import { useFiltro } from "@/lib/use-filtro";
import {
  dataCurta,
  dinheiro,
  iniciais,
  mascaraTelefone,
  primeiroNome,
} from "@/lib/formato";

/*
  Gestão de alunos.

  A matrícula é a primeira das três rotinas que a proposta demonstra: hoje
  são sete passos manuais, aqui é um. Você aloca turma e professor; a
  cobrança sai sozinha.
*/

type Situacao = "todos" | "pago" | "aguardando" | "vencido";

const SITUACOES: { valor: Situacao; rotulo: string }[] = [
  { valor: "todos", rotulo: "Toda situação" },
  { valor: "pago", rotulo: "Pagos" },
  { valor: "aguardando", rotulo: "Aguardando" },
  { valor: "vencido", rotulo: "Vencidos" },
];

export function TelaAlunos() {
  const [novos, setNovos] = useState<Aluno[]>([]);
  const { valor, definir } = useFiltro();
  const busca = valor("q", "");
  const instrumento = valor("instrumento");
  const situacaoNaUrl = valor("situacao");
  const situacao: Situacao = SITUACOES.some((s) => s.valor === situacaoNaUrl)
    ? (situacaoNaUrl as Situacao)
    : "todos";
  const [matriculando, setMatriculando] = useState(false);
  const [selecionado, setSelecionado] = useState<string | null>(null);

  const todos = useMemo(() => [...novos, ...alunosBase], [novos]);

  const instrumentos = useMemo(
    () => [...new Set(alunosBase.map((a) => a.instrumento))].sort(),
    [],
  );

  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return todos.filter((a) => {
      if (termo && !a.nome.toLowerCase().includes(termo)) return false;
      if (instrumento !== "todos" && a.instrumento !== instrumento) return false;
      if (situacao !== "todos") {
        const c = cobrancaPorAluno.get(a.id);
        if ((c?.status ?? "aguardando") !== situacao) return false;
      }
      return true;
    });
  }, [todos, busca, instrumento, situacao]);

  /* A frase dizia "situação financeira de cada um — sem planilha
     paralela". O anel diz a mesma coisa sobre a base inteira, e a barra
     mostra a distribuição por instrumento que a planilha nunca deu. */
  const situacaoDaBase = useMemo(() => {
    const conta = { pago: 0, aguardando: 0, vencido: 0 };
    for (const a of todos) {
      const status = cobrancaPorAluno.get(a.id)?.status ?? "aguardando";
      conta[status] += 1;
    }
    return conta;
  }, [todos]);

  const fatias: FatiaDoAnel[] = [
    { chave: "pago", fracao: situacaoDaBase.pago / todos.length, cor: COR_DA_COBRANCA.pago },
    { chave: "aguardando", fracao: situacaoDaBase.aguardando / todos.length, cor: COR_DA_COBRANCA.aguardando },
    { chave: "vencido", fracao: situacaoDaBase.vencido / todos.length, cor: COR_DA_COBRANCA.vencido },
  ];

  const porInstrumento = useMemo(() => {
    const conta = new Map<string, number>();
    for (const a of todos) conta.set(a.instrumento, (conta.get(a.instrumento) ?? 0) + 1);
    const maior = Math.max(1, ...conta.values());
    return [...conta.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([nome, quantos]): ItemDeBarra => ({
        rotulo: nome,
        fracao: quantos / maior,
        cor: "var(--amber)",
        valor: String(quantos),
      }));
  }, [todos]);

  const aberto = selecionado ? todos.find((a) => a.id === selecionado) : null;

  return (
    <>
      <Cabecalho
        etiqueta="Alunos"
        titulo={`${todos.length} alunos matriculados`}
        acao={
          <Botao
            variante="principal"
            onClick={() => setMatriculando(true)}
          >
            Matricular aluno
          </Botao>
        }
      />

      {matriculando && (
        <div className="mb-6">
          <FormularioDeMatricula
            proximoIndice={todos.length}
            onCancelar={() => setMatriculando(false)}
            onMatricular={(aluno) => {
              setNovos((n) => [aluno, ...n]);
              setMatriculando(false);
              setSelecionado(aluno.id);
            }}
          />
        </div>
      )}

      <div className="mb-6 grid gap-4 lg:grid-cols-[auto_1fr]">
        {/* O cartão estica para acompanhar o vizinho, que é mais alto.
            `flex-1` no miolo faz o conteúdo ocupar essa altura e ficar
            centrado, em vez de encostar no topo e deixar um vazio. */}
        <Cartao titulo="Situação da base" className="flex flex-col">
          <div className="flex flex-1 items-center justify-center gap-5 px-4 py-5">
            <Anel
              fatias={fatias}
              centro={String(situacaoDaBase.vencido)}
              rodape="vencidos"
              cor="var(--vencido)"
              tamanho={104}
            />
            {/* Grade de duas colunas: os números caem todos na mesma
                vertical, em vez de correrem atrás de rótulos de larguras
                diferentes. */}
            <dl className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 text-[0.8125rem]">
              <Linha cor={COR_DA_COBRANCA.pago} rotulo="pagos" valor={situacaoDaBase.pago} />
              <Linha cor={COR_DA_COBRANCA.aguardando} rotulo="aguardando" valor={situacaoDaBase.aguardando} />
              <Linha cor={COR_DA_COBRANCA.vencido} rotulo="vencidos" valor={situacaoDaBase.vencido} />
            </dl>
          </div>
        </Cartao>

        <Cartao titulo="Alunos por instrumento">
          <div className="px-4 py-4">
            <Barras itens={porInstrumento} />
          </div>
        </Cartao>
      </div>

      <Cartao
        titulo={`${lista.length} na lista`}
        acessorio={
          <BarraDeFiltro
            busca={{
              valor: busca,
              onMudar: (v) => definir("q", v, ""),
              rotulo: "Buscar aluno por nome",
              dica: "Buscar por nome",
            }}
            opcoes={[
              {
                chave: "instrumento",
                rotulo: "Filtrar por instrumento",
                valor: instrumento,
                onMudar: (v) => definir("instrumento", v),
                itens: [
                  { valor: "todos", rotulo: "Todo instrumento" },
                  ...instrumentos.map((i) => ({ valor: i, rotulo: i })),
                ],
              },
              {
                chave: "situacao",
                rotulo: "Filtrar por situação financeira",
                valor: situacao,
                onMudar: (v) => definir("situacao", v),
                itens: SITUACOES,
              },
            ]}
          />
        }
      >
        {lista.length === 0 ? (
          <p className="px-4 py-10 text-center text-[0.875rem] text-ink-3">
            Nenhum aluno com esses filtros.
          </p>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[52rem] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line">
                    {[
                      "Aluno",
                      "Instrumento",
                      "Turma",
                      "Professor",
                      "Mensalidade",
                      "Situação",
                      "Desde",
                    ].map((h) => (
                      <th key={h} className="etiqueta px-4 py-2.5 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lista.map((a) => {
                    const turma = turmaPorId.get(a.turmaId);
                    const professor = professorPorId.get(a.professorId);
                    const cobranca = cobrancaPorAluno.get(a.id);
                    const ativo = selecionado === a.id;

                    return (
                      <tr
                        key={a.id}
                        onClick={() => setSelecionado(ativo ? null : a.id)}
                        className={`cursor-pointer border-b border-line-soft transition-colors last:border-b-0 hover:bg-surface-2 ${
                          ativo ? "bg-surface-2" : ""
                        }`}
                      >
                        <td className="px-4 py-2.5">
                          <span className="flex items-center gap-2.5">
                            <span
                              aria-hidden
                              className="tabular flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-3 font-[family-name:var(--font-display)] text-[0.625rem] font-semibold text-ink-3"
                            >
                              {iniciais(a.nome)}
                            </span>
                            <span className="text-[0.875rem] text-ink">
                              {a.nome}
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-[0.8125rem] text-ink-2">
                          {a.instrumento}
                          <span className="text-ink-3"> · {a.nivel}</span>
                        </td>
                        <td className="tabular px-4 py-2.5 font-[family-name:var(--font-mono)] text-[0.8125rem] text-ink-3">
                          {turma ? `${turma.dia} ${turma.inicio}` : "—"}
                        </td>
                        <td className="px-4 py-2.5 text-[0.8125rem] text-ink-2">
                          {professor ? (
                            <Link
                              href={`/admin/professores#${professor.id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="hover:text-amber hover:underline"
                            >
                              {primeiroNome(professor.nome)}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="tabular px-4 py-2.5 font-[family-name:var(--font-mono)] text-[0.8125rem] text-ink">
                          {dinheiro(a.mensalidade)}
                          {a.desconto && (
                            <span
                              className="ml-1.5 text-[0.6875rem] text-amber"
                              title={`${a.desconto.motivo} — de ${dinheiro(a.mensalidadeCheia)}`}
                            >
                              −
                              {a.desconto.tipo === "percentual"
                                ? `${a.desconto.valor}%`
                                : dinheiro(a.desconto.valor)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5">
                          {cobranca ? (
                            <SeloCobranca status={cobranca.status} />
                          ) : (
                            <span className="etiqueta text-amber">
                              cobrança emitida
                            </span>
                          )}
                        </td>
                        <td className="tabular px-4 py-2.5 font-[family-name:var(--font-mono)] text-[0.8125rem] text-ink-3">
                          {dataCurta(a.desde)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-line-soft md:hidden">
              {lista.map((a) => {
                const cobranca = cobrancaPorAluno.get(a.id);
                const professor = professorPorId.get(a.professorId);
                return (
                  <li
                    key={a.id}
                    className="relative transition-colors hover:bg-surface-2"
                  >
                    {/* Mesmo truque do painel: um botão cobre o cartão
                        inteiro para abrir a ficha, e o nome do professor
                        reabre passagem por cima dele para virar link — não
                        dá para aninhar um <a> dentro de um <button>. */}
                    <button
                      type="button"
                      onClick={() =>
                        setSelecionado(selecionado === a.id ? null : a.id)
                      }
                      aria-label={`Ver detalhes de ${a.nome}`}
                      className="absolute inset-0"
                    />
                    <div className="pointer-events-none flex flex-col gap-2 px-4 py-3 text-left">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="truncate text-[0.875rem] text-ink">
                          {a.nome}
                        </span>
                        <span className="tabular shrink-0 font-[family-name:var(--font-mono)] text-[0.875rem] text-ink">
                          {dinheiro(a.mensalidade)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="etiqueta">
                          {a.instrumento} ·{" "}
                          {professor ? (
                            <Link
                              href={`/admin/professores#${professor.id}`}
                              className="pointer-events-auto relative hover:text-amber hover:underline"
                            >
                              {primeiroNome(professor.nome)}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </span>
                        {cobranca && <SeloCobranca status={cobranca.status} />}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Cartao>

      {aberto && (
        <div className="mt-6">
          <FichaDoAluno aluno={aberto} onFechar={() => setSelecionado(null)} />
        </div>
      )}
    </>
  );
}

/* ---------- ficha ---------- */

function FichaDoAluno({
  aluno,
  onFechar,
}: {
  aluno: Aluno;
  onFechar: () => void;
}) {
  const turma = turmaPorId.get(aluno.turmaId);
  const professor = professorPorId.get(aluno.professorId);
  const cobranca = cobrancaPorAluno.get(aluno.id);

  const abatimento = valorDoDesconto(aluno.mensalidadeCheia, aluno.desconto);

  const campos: { rotulo: string; valor: string; largo?: boolean }[] = [
    { rotulo: "Instrumento", valor: `${aluno.instrumento} · ${aluno.nivel}` },
    {
      rotulo: "Turma",
      valor: turma ? `${turma.nome} · ${turma.dia} ${turma.inicio}` : "—",
    },
    { rotulo: "Professor", valor: professor?.nome ?? "—" },
    {
      rotulo: "Mensalidade",
      valor: abatimento
        ? `${dinheiro(aluno.mensalidade)} — de ${dinheiro(aluno.mensalidadeCheia)}`
        : dinheiro(aluno.mensalidade),
    },
    {
      rotulo: "Condição comercial",
      valor: aluno.desconto
        ? `${aluno.desconto.motivo} · −${
            aluno.desconto.tipo === "percentual"
              ? `${aluno.desconto.valor}%`
              : dinheiro(aluno.desconto.valor)
          }`
        : "Valor de tabela",
    },
    { rotulo: "Matriculado em", valor: dataCurta(aluno.desde) },
    {
      rotulo: "Telefone do aluno",
      valor:
        aluno.telefone ??
        (aluno.responsavel ? "pelo responsável" : "não informado"),
    },
  ];

  if (aluno.responsavel) {
    campos.push({
      rotulo: `Responsável · ${aluno.responsavel.parentesco}`,
      valor: `${aluno.responsavel.nome} · ${aluno.responsavel.telefone}`,
      largo: true,
    });
  }

  return (
    <Cartao
      titulo={aluno.nome}
      acessorio={
        <div className="flex items-center gap-3">
          {cobranca && <SeloCobranca status={cobranca.status} />}
          <button
            type="button"
            onClick={onFechar}
            className="text-[0.75rem] font-medium text-ink-3 underline underline-offset-2 hover:text-ink-2"
          >
            fechar
          </button>
        </div>
      }
    >
      <dl className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
        {campos.map((c) => (
          <div
            key={c.rotulo}
            className={`bg-surface px-4 py-3 ${
              c.largo ? "sm:col-span-2 lg:col-span-3" : ""
            }`}
          >
            <dt className="etiqueta">{c.rotulo}</dt>
            <dd className="mt-1 text-[0.875rem] text-ink">{c.valor}</dd>
          </div>
        ))}
      </dl>
      {aluno.responsavel && (
        <p className="border-t border-line-soft px-4 py-2.5 text-[0.8125rem] text-ink-3">
          A cobrança vai para o responsável, não para o aluno.
        </p>
      )}
    </Cartao>
  );
}

/* ---------- matrícula ---------- */

const MENSALIDADE_BASE: Record<Nivel, number> = {
  Iniciante: 280,
  Intermediário: 320,
  Avançado: 380,
};

const MOTIVOS: MotivoDesconto[] = [
  "Irmão matriculado",
  "Indicação",
  "Bolsa parcial",
  "Segundo instrumento",
  "Negociado",
];

const PARENTESCOS = ["mãe", "pai", "avó", "avô", "responsável legal"];

function nivelDaTurma(nome: string): Nivel {
  if (nome.includes("Avançado")) return "Avançado";
  if (nome.includes("Intermediário")) return "Intermediário";
  return "Iniciante";
}

function FormularioDeMatricula({
  proximoIndice,
  onMatricular,
  onCancelar,
}: {
  proximoIndice: number;
  onMatricular: (aluno: Aluno) => void;
  onCancelar: () => void;
}) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [professorId, setProfessorId] = useState(professores[0].id);
  const [turmaId, setTurmaId] = useState(
    turmas.find((t) => t.professorId === professores[0].id)!.id,
  );

  const [comDesconto, setComDesconto] = useState(false);
  const [tipoDesconto, setTipoDesconto] = useState<Desconto["tipo"]>("reais");
  const [valorDesconto, setValorDesconto] = useState("40");
  const [motivo, setMotivo] = useState<MotivoDesconto>(MOTIVOS[0]);

  const [comResponsavel, setComResponsavel] = useState(false);
  const [nomeResp, setNomeResp] = useState("");
  const [parentesco, setParentesco] = useState(PARENTESCOS[0]);
  const [telefoneResp, setTelefoneResp] = useState("");

  /* A turma manda no instrumento e no nível; o professor manda nas turmas
     que aparecem. Escolher um professor que não dá aquela aula seria um
     conflito que o sistema teria de resolver depois — melhor não deixar
     acontecer. */
  const turmasDoProfessor = useMemo(
    () => turmas.filter((t) => t.professorId === professorId),
    [professorId],
  );

  const turma = turmaPorId.get(turmaId)!;
  const professor = professorPorId.get(professorId)!;
  const nivel = nivelDaTurma(turma.nome);
  const cheia = MENSALIDADE_BASE[nivel];

  const desconto: Desconto | undefined = comDesconto
    ? {
        valor: Number(valorDesconto) || 0,
        tipo: tipoDesconto,
        motivo,
      }
    : undefined;

  const abatimento = valorDoDesconto(cheia, desconto);
  const mensalidade = cheia - abatimento;

  const descontoExagerado = comDesconto && abatimento >= cheia;
  const respIncompleto = comResponsavel && nomeResp.trim().length < 3;
  const valido =
    nome.trim().length > 2 && !descontoExagerado && !respIncompleto;

  function trocarProfessor(id: string) {
    setProfessorId(id);
    const primeira = turmas.find((t) => t.professorId === id);
    if (primeira && turmaPorId.get(turmaId)?.professorId !== id) {
      setTurmaId(primeira.id);
    }
  }

  function matricular() {
    if (!valido) return;
    onMatricular({
      id: `novo-${proximoIndice}`,
      nome: nome.trim(),
      instrumento: turma.instrumento,
      nivel,
      professorId: turma.professorId,
      turmaId: turma.id,
      mensalidade,
      mensalidadeCheia: cheia,
      desconto,
      desde: "2026-08-12",
      telefone: telefone.trim() || undefined,
      responsavel: comResponsavel
        ? {
            nome: nomeResp.trim(),
            parentesco,
            telefone: telefoneResp.trim() || "não informado",
          }
        : undefined,
    });
  }

  return (
    <Cartao titulo="Matricular aluno">
      {/* ---- quem ---- */}
      <div className="grid gap-4 px-4 py-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1.5">
          <span className="etiqueta">Nome do aluno</span>
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nome completo"
            autoFocus
            className={campo}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="etiqueta">Telefone do aluno</span>
          <input
            value={telefone}
            onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
            placeholder="(21) 90000-0000"
            inputMode="tel"
            className={`tabular font-[family-name:var(--font-mono)] ${campo}`}
          />
          <span className="text-[0.75rem] text-ink-3">
            {comResponsavel
              ? "Opcional. Os avisos de cobrança vão para o responsável."
              : "Recebe os avisos de aula e as cobranças."}
          </span>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="etiqueta">Professor</span>
          <select
            value={professorId}
            onChange={(e) => trocarProfessor(e.target.value)}
            className={campo}
          >
            {professores.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="etiqueta">Turma</span>
          <select
            value={turmaId}
            onChange={(e) => setTurmaId(e.target.value)}
            className={campo}
          >
            {turmasDoProfessor.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nome} · {t.dia} {t.inicio}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* ---- responsável ---- */}
      <div className="border-t border-line-soft px-4 py-3">
        <Interruptor
          ligado={comResponsavel}
          onAlternar={() => setComResponsavel((v) => !v)}
          rotulo="O aluno é menor de idade"
          apoio="A cobrança passa a ir para o responsável, não para o aluno."
        />

        {comResponsavel && (
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            <label className="flex flex-col gap-1.5">
              <span className="etiqueta">Nome do responsável</span>
              <input
                value={nomeResp}
                onChange={(e) => setNomeResp(e.target.value)}
                placeholder="Nome completo"
                className={campo}
              />
              {respIncompleto && (
                <span className="text-[0.75rem] text-vencido">
                  Sem o nome do responsável a cobrança não tem para quem ir.
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="etiqueta">Parentesco</span>
              <select
                value={parentesco}
                onChange={(e) => setParentesco(e.target.value)}
                className={campo}
              >
                {PARENTESCOS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="etiqueta">Telefone do responsável</span>
              <input
                value={telefoneResp}
                onChange={(e) => setTelefoneResp(mascaraTelefone(e.target.value))}
                placeholder="(21) 90000-0000"
                inputMode="tel"
                className={`tabular font-[family-name:var(--font-mono)] ${campo}`}
              />
            </label>
          </div>
        )}
      </div>

      {/* ---- desconto ---- */}
      <div className="border-t border-line-soft px-4 py-3">
        <Interruptor
          ligado={comDesconto}
          onAlternar={() => setComDesconto((v) => !v)}
          rotulo="Aplicar desconto"
          apoio="Fica registrado no contrato do aluno, com o motivo."
        />

        {comDesconto && (
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <span className="etiqueta">Desconto</span>
              <div className="flex">
                <input
                  value={valorDesconto}
                  onChange={(e) =>
                    setValorDesconto(e.target.value.replace(/\D/g, ""))
                  }
                  inputMode="numeric"
                  aria-label="Valor do desconto"
                  className={`tabular min-w-0 flex-1 rounded-r-none border-r-0 font-[family-name:var(--font-mono)] ${campo}`}
                />
                <div className="flex shrink-0 overflow-hidden rounded-r-sm border border-line">
                  {(["reais", "percentual"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTipoDesconto(t)}
                      aria-pressed={tipoDesconto === t}
                      className="px-2.5 text-[0.8125rem] font-medium transition-colors"
                      style={{
                        backgroundColor:
                          tipoDesconto === t ? "var(--amber)" : "transparent",
                        color:
                          tipoDesconto === t ? "var(--contraste)" : "var(--ink-3)",
                      }}
                    >
                      {t === "reais" ? "R$" : "%"}
                    </button>
                  ))}
                </div>
              </div>
              {descontoExagerado && (
                <span className="text-[0.75rem] text-vencido">
                  O desconto não pode zerar a mensalidade.
                </span>
              )}
            </div>

            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="etiqueta">Motivo</span>
              <select
                value={motivo}
                onChange={(e) => setMotivo(e.target.value as MotivoDesconto)}
                className={campo}
              >
                {MOTIVOS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
      </div>

      {/* ---- o que sai disso ---- */}
      <div className="border-t border-line px-4 py-3">
        <p className="etiqueta mb-2.5">O contrato que vai ser gerado</p>
        <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
          <Resumo rotulo="Professor" valor={professor.nome} />
          <Resumo
            rotulo="Instrumento"
            valor={`${turma.instrumento} · ${nivel}`}
          />
          <Resumo
            rotulo="Aula"
            valor={`${turma.dia} · ${turma.inicio} às ${turma.fim}`}
            mono
          />
          <Resumo
            rotulo="Cobrança vai para"
            valor={
              comResponsavel
                ? nomeResp.trim() || "o responsável"
                : nome.trim() || "o aluno"
            }
          />

          <div className="ml-auto text-right">
            {abatimento > 0 && (
              <p className="tabular font-[family-name:var(--font-mono)] text-[0.8125rem] text-ink-3 line-through">
                {dinheiro(cheia)}
              </p>
            )}
            <p
              className="tabular font-[family-name:var(--font-display)] text-[1.75rem] font-semibold leading-none"
              style={{
                color: abatimento > 0 ? "var(--amber)" : "var(--ink)",
              }}
            >
              {dinheiro(mensalidade)}
            </p>
            <p className="etiqueta mt-1.5">
              {abatimento > 0
                ? `por mês · −${dinheiro(abatimento)} · ${motivo.toLowerCase()}`
                : "por mês"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft px-4 py-3">
        <p className="max-w-[54ch] text-[0.8125rem] text-ink-3">
          Ao matricular, a cobrança é emitida e enviada — e o acesso do aluno
          libera quando o pagamento cair.
        </p>
        <div className="flex gap-2">
          <Botao onClick={onCancelar}>Cancelar</Botao>
          <Botao variante="principal" onClick={matricular} disabled={!valido}>
            Matricular e cobrar
          </Botao>
        </div>
      </div>
    </Cartao>
  );
}

function Resumo({
  rotulo,
  valor,
  mono,
}: {
  rotulo: string;
  valor: string;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="etiqueta">{rotulo}</p>
      <p
        className={`mt-1 truncate text-[0.875rem] text-ink ${
          mono ? "tabular font-[family-name:var(--font-mono)]" : ""
        }`}
      >
        {valor}
      </p>
    </div>
  );
}

function Interruptor({
  ligado,
  onAlternar,
  rotulo,
  apoio,
}: {
  ligado: boolean;
  onAlternar: () => void;
  rotulo: string;
  apoio: string;
}) {
  return (
    <button
      type="button"
      onClick={onAlternar}
      aria-pressed={ligado}
      className="flex items-start gap-2.5 text-left"
    >
      <span
        aria-hidden
        className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-[2px] border transition-colors"
        style={{
          borderColor: ligado ? "var(--amber)" : "var(--line)",
          backgroundColor: ligado ? "var(--amber)" : "transparent",
        }}
      >
        {ligado && (
          <span className="text-[0.625rem] font-bold text-contraste">✓</span>
        )}
      </span>
      <span className="min-w-0">
        <span className="block text-[0.875rem] font-medium text-ink">
          {rotulo}
        </span>
        <span className="block text-[0.8125rem] text-ink-3">{apoio}</span>
      </span>
    </button>
  );
}

const campo =
  "rounded-controle border border-line bg-surface-2 px-2.5 py-1.5 text-[0.875rem] text-ink placeholder:text-ink-3";

function Linha({
  cor,
  rotulo,
  valor,
}: {
  cor: string;
  rotulo: string;
  valor: number;
}) {
  /* `dt` e `dd` soltos, sem `div` em volta: assim caem direto como
     células da grade do `dl` e alinham entre si. Um `div` dentro de
     `dl` também só pode conter `dt`/`dd`, e o ponto colorido não é
     nenhum dos dois. */
  return (
    <>
      <dt className="flex items-center gap-2 text-ink-3">
        <span
          aria-hidden
          className="block size-2 shrink-0 rounded-full"
          style={{ backgroundColor: cor }}
        />
        {rotulo}
      </dt>
      <dd className="tabular text-right font-[family-name:var(--font-mono)] text-ink">
        {valor}
      </dd>
    </>
  );
}
