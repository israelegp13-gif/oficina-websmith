import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";
import { submitLead } from "@/lib/public-site.functions";
import { leadSchema } from "@/lib/site";

type Props = {
  slug: string;
  mode: "live" | "preview" | "demo";
  tone?: "light" | "dark";
  submitLabel?: string;
};

export function LeadForm({ slug, mode, tone = "light", submitLabel = "Enviar mensagem" }: Props) {
  const send = useServerFn(submitLead);
  const [values, setValues] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
    consent: false,
    website: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const dark = tone === "dark";
  const field = `mt-1.5 w-full h-12 rounded-[8px] border px-3.5 text-[15px] ${dark ? "bg-gra border-white/15 text-white placeholder:text-white/40" : "bg-white border-line text-mid"}`;
  const label = `text-[14px] font-medium ${dark ? "text-white/85" : "text-mid"}`;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = leadSchema.safeParse({ ...values, slug, website: values.website || undefined });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const i of parsed.error.issues) {
        const k = String(i.path[0] ?? "");
        if (!errs[k]) errs[k] = i.message;
      }
      setErrors(errs);
      return;
    }
    setErrors({});
    if (mode !== "live") {
      setStatus("done");
      return;
    }
    setStatus("sending");
    try {
      const r = await send({ data: parsed.data });
      if (r.ok) setStatus("done");
      else {
        setServerError(r.error);
        setStatus("error");
      }
    } catch {
      setServerError("Não foi possível enviar agora. Tente novamente em instantes.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div
        role="status"
        className={`rounded-[12px] border p-6 ${dark ? "border-white/15 text-white" : "border-line bg-white"}`}
      >
        <CheckCircle2 className="text-success" aria-hidden="true" />
        <p className="mt-3 text-[18px] font-semibold">Mensagem enviada.</p>
        <p className={`mt-1 text-[14px] ${dark ? "text-white/70" : "text-slate"}`}>
          {mode === "live"
            ? "A oficina recebeu seu contato e vai responder pelo telefone informado."
            : "Isto é uma prévia: nenhuma mensagem foi enviada."}
        </p>
        <button
          type="button"
          className="mt-4 text-[14px] font-semibold text-ora hover:text-ora-dark"
          onClick={() => {
            setStatus("idle");
            setValues({ name: "", phone: "", email: "", message: "", consent: false, website: "" });
          }}
        >
          Enviar outra mensagem
        </button>
      </div>
    );
  }

  const err = (k: string) =>
    errors[k] ? (
      <p id={`${k}-err`} className="mt-1 text-[13px] text-destructive">
        {errors[k]}
      </p>
    ) : null;
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="lead-name" className={label}>
          Nome
        </label>
        <input
          id="lead-name"
          className={field}
          autoComplete="name"
          value={values.name}
          aria-invalid={!!errors["name"]}
          aria-describedby={errors["name"] ? "name-err" : undefined}
          onChange={(e) => setValues({ ...values, name: e.target.value })}
        />
        {err("name")}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lead-phone" className={label}>
            Telefone ou WhatsApp
          </label>
          <input
            id="lead-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className={field}
            value={values.phone}
            aria-invalid={!!errors["phone"]}
            aria-describedby={errors["phone"] ? "phone-err" : undefined}
            onChange={(e) => setValues({ ...values, phone: e.target.value })}
          />
          {err("phone")}
        </div>
        <div>
          <label htmlFor="lead-email" className={label}>
            E-mail <span className="font-normal opacity-70">(opcional)</span>
          </label>
          <input
            id="lead-email"
            type="email"
            autoComplete="email"
            className={field}
            value={values.email}
            aria-invalid={!!errors["email"]}
            aria-describedby={errors["email"] ? "email-err" : undefined}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
          />
          {err("email")}
        </div>
      </div>
      <div>
        <label htmlFor="lead-message" className={label}>
          Mensagem
        </label>
        <textarea
          id="lead-message"
          rows={4}
          className={`${field} h-auto py-3`}
          placeholder="Ex.: modelo do carro e o que precisa"
          value={values.message}
          aria-invalid={!!errors["message"]}
          aria-describedby={errors["message"] ? "message-err" : undefined}
          onChange={(e) => setValues({ ...values, message: e.target.value })}
        />
        {err("message")}
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="lead-website">Site</label>
        <input
          id="lead-website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => setValues({ ...values, website: e.target.value })}
        />
      </div>
      <div>
        <label
          className={`flex items-start gap-3 text-[13px] leading-relaxed ${dark ? "text-white/75" : "text-slate"}`}
        >
          <input
            type="checkbox"
            className="mt-0.5 size-5 shrink-0 accent-[var(--auto-orange)]"
            checked={values.consent}
            aria-invalid={!!errors["consent"]}
            aria-describedby={errors["consent"] ? "consent-err" : undefined}
            onChange={(e) => setValues({ ...values, consent: e.target.checked })}
          />
          Autorizo a oficina a usar estes dados apenas para responder este contato.
        </label>
        {err("consent")}
      </div>
      {status === "error" && (
        <p role="alert" className="text-[14px] text-destructive">
          {serverError}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-[8px] bg-ora px-6 text-[15px] font-semibold text-white hover:bg-ora-dark disabled:opacity-60"
      >
        {status === "sending" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        {status === "sending" ? "Enviando..." : submitLabel}
      </button>
    </form>
  );
}
