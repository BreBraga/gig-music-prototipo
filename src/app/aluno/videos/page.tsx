import { Suspense } from "react";
import { TelaVideos } from "@/components/aluno/tela-videos";
import { EsqueletoDeTela } from "@/components/ui/esqueleto";

export default function Pagina() {
  return (
    <Suspense fallback={<EsqueletoDeTela cartoes={0} linhas={5} />}>
      <TelaVideos />
    </Suspense>
  );
}
