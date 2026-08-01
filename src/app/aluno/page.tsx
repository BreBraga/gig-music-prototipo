import { redirect } from "next/navigation";

/*
  Entrar no papel de aluno é abrir o aplicativo: a primeira tela é o login,
  como o aluno veria. De lá o botão "Entrar" leva à trilha.
*/
export default function PortalDoAluno() {
  redirect("/aluno/login");
}
