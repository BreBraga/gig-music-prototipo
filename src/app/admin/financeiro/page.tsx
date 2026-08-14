import { Suspense } from "react";
import { TelaFinanceiro } from "@/components/financeiro/tela-financeiro";
import { EsqueletoDeTela } from "@/components/ui/esqueleto";

export default function Financeiro() {
  return (
    <Suspense fallback={<EsqueletoDeTela metricas={4} cartoes={2} linhas={8} />}>
      <TelaFinanceiro />
    </Suspense>
  );
}
