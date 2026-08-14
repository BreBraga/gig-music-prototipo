import { Suspense } from "react";
import { TelaAlunos } from "@/components/admin/tela-alunos";
import { EsqueletoDeTela } from "@/components/ui/esqueleto";

export default function Alunos() {
  return (
    <Suspense fallback={<EsqueletoDeTela cartoes={2} linhas={7} />}>
      <TelaAlunos />
    </Suspense>
  );
}
