import { Suspense } from "react";
import { TelaVideos } from "@/components/aluno/tela-videos";

export default function Pagina() {
  return (
    <Suspense>
      <TelaVideos />
    </Suspense>
  );
}
