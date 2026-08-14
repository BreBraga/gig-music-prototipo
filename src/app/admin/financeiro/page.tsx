import { Suspense } from "react";
import { TelaFinanceiro } from "@/components/financeiro/tela-financeiro";

export default function Financeiro() {
  return (
    <Suspense>
      <TelaFinanceiro />
    </Suspense>
  );
}
