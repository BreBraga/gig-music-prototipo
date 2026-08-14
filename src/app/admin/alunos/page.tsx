import { Suspense } from "react";
import { TelaAlunos } from "@/components/admin/tela-alunos";

export default function Alunos() {
  return (
    <Suspense>
      <TelaAlunos />
    </Suspense>
  );
}
