import { redirect } from "next/navigation";

/* O professor entra pela agenda da semana. */
export default function PortalDoProfessor() {
  redirect("/professor/agenda");
}
