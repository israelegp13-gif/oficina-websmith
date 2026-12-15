import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/auth/AuthPage";

export const Route = createFileRoute("/entrar")({
  head: () => ({ meta: [{ title: "Entrar | WebSmith" }] }),
  component: () => <AuthPage mode="login" />,
});
