import { Suspense } from "react";
import { TelaAgenda } from "@/components/admin/tela-agenda";
import { EsqueletoDeTela } from "@/components/ui/esqueleto";

export default function Agenda() {
  return (
    <Suspense fallback={<EsqueletoDeTela cartoes={1} linhas={9} />}>
      <TelaAgenda />
    </Suspense>
  );
}
