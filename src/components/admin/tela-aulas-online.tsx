"use client";

import { useMemo, useState } from "react";
import { Botao, Cabecalho, Cartao, FaixaDeMetricas, Metrica } from "@/components/ui/primitivos";
import { Barras, type ItemDeBarra } from "@/components/ui/graficos";
import {
  materiaisDaTrilha,
  trilhas,
  videos as videosBase,
} from "@/data/conteudo";
import { alunos } from "@/data/alunos";
import type { Video } from "@/lib/tipos";
import { dataCurta } from "@/lib/formato";

/*
  Aulas online — a biblioteca de gravadas.

  Os vídeos moram no YouTube como links não listados. A proposta registra o
  ponto de atenção disso, e a tela repete: quem tiver o link assiste, mesmo
  sem ser aluno. Esconder esse aviso da interface seria vender uma segurança
  que não existe.
*/

export function TelaAulasOnline() {
  const [novos, setNovos] = useState<Video[]>([]);
  const [publicando, setPublicando] = useState(false);
  const [aberta, setAberta] = useState<string | null>(trilhas[0].id);

  const videos = useMemo(() => [...novos, ...videosBase], [novos]);

  const totalMinutos = videos.reduce((t, v) => t + v.duracao, 0);
  const horas = Math.floor(totalMinutos / 60);

  /* Quanto de conteúdo cada trilha já tem, contra a mais recheada.
     Mostra de relance qual instrumento está descoberto — que é a
     pergunta real de quem administra a biblioteca. */
  const porTrilha: ItemDeBarra[] = (() => {
    const minutosDe = (id: string) =>
      videos.filter((v) => v.trilhaId === id).reduce((t, v) => t + v.duracao, 0);
    const maior = Math.max(1, ...trilhas.map((t) => minutosDe(t.id)));
    return trilhas.map((t) => ({
      rotulo: t.nome.split(" · ")[1] ?? t.nome,
      fracao: minutosDe(t.id) / maior,
      cor: "var(--amber)",
      valor: `${minutosDe(t.id)} min`,
    }));
  })();

  return (
    <>
      <Cabecalho
        etiqueta="Aulas online"
        titulo="Biblioteca de vídeos e materiais"
        acao={
          <Botao variante="principal" onClick={() => setPublicando((p) => !p)}>
            {publicando ? "Fechar" : "Publicar vídeo"}
          </Botao>
        }
      />

      <FaixaDeMetricas>
        <Metrica valor={String(videos.length)} rotulo="vídeos publicados" icone="video" />
        <Metrica valor={String(trilhas.length)} rotulo="trilhas" icone="trilha" />
        <Metrica valor={`${horas}h${totalMinutos % 60}`} rotulo="de conteúdo" icone="relogio" />
        <Metrica valor={String(alunos.length)} rotulo="alunos com acesso" icone="alunos" cor="var(--amber)" />
      </FaixaDeMetricas>

      {publicando && (
        <div className="mb-6">
          <FormularioDePublicacao
            proximoIndice={videos.length}
            onPublicar={(v) => {
              setNovos((n) => [v, ...n]);
              setPublicando(false);
              setAberta(v.trilhaId);
            }}
          />
        </div>
      )}

      <div className="mb-6">
        <Cartao titulo="Conteúdo por trilha">
          <div className="px-4 py-4">
            <Barras itens={porTrilha} />
          </div>
        </Cartao>
      </div>

      <div className="mb-6">
        <AvisoDoYouTube />
      </div>

      <div className="flex flex-col gap-4">
        {trilhas.map((trilha) => {
          const daTrilha = videos.filter((v) => v.trilhaId === trilha.id);
          const materiais = materiaisDaTrilha(trilha.id);
          const expandida = aberta === trilha.id;
          const minutos = daTrilha.reduce((t, v) => t + v.duracao, 0);
          const quantos = alunos.filter(
            (a) =>
              a.instrumento === trilha.instrumento && a.nivel === trilha.nivel,
          ).length;

          return (
            <Cartao key={trilha.id}>
              <button
                type="button"
                onClick={() => setAberta(expandida ? null : trilha.id)}
                aria-expanded={expandida}
                className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-2"
              >
                <span className="min-w-0">
                  <span className="block text-[0.9375rem] font-medium text-ink">
                    {trilha.nome}
                  </span>
                  <span className="etiqueta mt-0.5 block">
                    {daTrilha.length} vídeos · {minutos} min ·{" "}
                    {materiais.length} materiais · {quantos} alunos
                  </span>
                </span>
                <span className="etiqueta shrink-0 text-amber">
                  {expandida ? "recolher" : "abrir"}
                </span>
              </button>

              {expandida && (
                <>
                  <ul className="divide-y divide-line-soft border-t border-line">
                    {daTrilha.map((v, i) => (
                      <li
                        key={v.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"
                      >
                        <span className="flex min-w-0 items-baseline gap-3">
                          <span className="tabular shrink-0 font-[family-name:var(--font-mono)] text-[0.6875rem] text-ink-3">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="truncate text-[0.875rem] text-ink">
                            {v.titulo}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-4">
                          <span className="etiqueta">
                            publicado {dataCurta(v.publicadoEm)}
                          </span>
                          <span className="tabular font-[family-name:var(--font-mono)] text-[0.75rem] text-ink-2">
                            {v.duracao} min
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>

                  {materiais.length > 0 && (
                    <div className="border-t border-line px-4 py-3">
                      <p className="etiqueta mb-2">Materiais em PDF</p>
                      <div className="flex flex-wrap gap-2">
                        {materiais.map((m) => (
                          <span
                            key={m.id}
                            className="rounded-selo border border-line bg-surface-2 px-2 py-1 text-[0.75rem] text-ink-2"
                          >
                            {m.titulo}
                            <span className="tabular ml-1.5 font-[family-name:var(--font-mono)] text-ink-3">
                              {m.paginas}p
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </Cartao>
          );
        })}
      </div>
    </>
  );
}

function AvisoDoYouTube() {
  return (
    <div
      className="rounded-cartao border border-line-soft bg-surface px-4 py-3 shadow-cartao"
      style={{ borderLeft: "3px solid var(--ink-3)" }}
    >
      <p className="etiqueta mb-1.5">Como os vídeos são hospedados</p>
      <p className="max-w-[70ch] text-[0.875rem] leading-relaxed text-ink-2">
        Os vídeos ficam no YouTube como links não listados, incorporados aqui
        dentro. Isso mantém o custo de hospedagem em zero.{" "}
        <strong className="font-medium text-ink">O ponto de atenção:</strong>{" "}
        &ldquo;não listado&rdquo; esconde o vídeo das buscas, mas qualquer
        pessoa com o link assiste — inclusive um ex-aluno, ou alguém que receba
        o link encaminhado. Se o conteúdo em vídeo for um ativo central do
        negócio, existe hospedagem protegida a um custo mensal adicional.
      </p>
    </div>
  );
}

function FormularioDePublicacao({
  proximoIndice,
  onPublicar,
}: {
  proximoIndice: number;
  onPublicar: (v: Video) => void;
}) {
  const [titulo, setTitulo] = useState("");
  const [trilhaId, setTrilhaId] = useState(trilhas[0].id);
  const [link, setLink] = useState("");
  const [duracao, setDuracao] = useState("12");

  const linkValido = /youtu\.?be/.test(link);
  const valido = titulo.trim().length > 2 && linkValido;

  return (
    <Cartao titulo="Publicar vídeo">
      <div className="grid gap-4 px-4 py-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="etiqueta">Título da aula</span>
          <input
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex.: Cadências II–V–I na prática"
            autoFocus
            className={estiloCampo}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="etiqueta">Trilha</span>
          <select
            value={trilhaId}
            onChange={(e) => setTrilhaId(e.target.value)}
            className={estiloCampo}
          >
            {trilhas.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nome}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="etiqueta">Duração (min)</span>
          <input
            value={duracao}
            onChange={(e) => setDuracao(e.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            className={`tabular font-[family-name:var(--font-mono)] ${estiloCampo}`}
          />
        </label>

        <label className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-4">
          <span className="etiqueta">Link não listado do YouTube</span>
          <input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://youtu.be/..."
            className={estiloCampo}
          />
          {link && !linkValido && (
            <span className="text-[0.75rem] text-vencido">
              O link precisa ser do YouTube.
            </span>
          )}
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft px-4 py-3">
        <p className="text-[0.8125rem] text-ink-3">
          Ao publicar, o vídeo aparece na trilha de todos os alunos daquele
          instrumento e nível.
        </p>
        <Botao
          variante="principal"
          disabled={!valido}
          onClick={() =>
            onPublicar({
              id: `novo-v${proximoIndice}`,
              titulo: titulo.trim(),
              trilhaId,
              duracao: Number(duracao) || 1,
              assistido: false,
              publicadoEm: "2026-08-12",
            })
          }
        >
          Publicar na trilha
        </Botao>
      </div>
    </Cartao>
  );
}

const estiloCampo =
  "rounded-controle border border-line bg-surface-2 px-2.5 py-1.5 text-[0.875rem] text-ink placeholder:text-ink-3";
