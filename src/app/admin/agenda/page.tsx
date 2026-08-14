import { Suspense } from "react";
import { TelaAgenda } from "@/components/admin/tela-agenda";

export default function Agenda() {
  return (
    <Suspense>
      <TelaAgenda />
    </Suspense>
  );
}
