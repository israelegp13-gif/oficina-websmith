import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, Check, Eye, Plus, Trash2 } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import {
  WorkshopMediaManager,
  type WorkshopMediaAsset,
} from "@/components/site/WorkshopMediaManager";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { defaultHours, parseHours, TEMPLATES, WEEKDAYS, type Hour } from "@/lib/site";
import {
  finishWorkshopOnboarding,
  getWorkshopSetup,
  saveWorkshopService,
  saveWorkshopSetup,
} from "@/lib/workshop-onboarding.functions";

export const Route = createFileRoute("/configurar-oficina")({
  head: () => ({ meta: [{ title: "Configurar oficina | WebSmith" }] }),
  component: WorkshopOnboarding,
});

type Service = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  price_note: string | null;
  active: boolean;
  position: number;
};

type Setup = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagram: string;
  facebook: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  postal_code: string;
  hours: Hour[];
  specialties: string[];
  differentials: string[];
  template: "essencial" | "profissional" | "premium";
};

const emptySetup: Setup = {
  name: "",
  slug: "",
  tagline: "",
  description: "",
  phone: "",
  whatsapp: "",
  email: "",
  instagram: "",
  facebook: "",
  street: "",
  neighborhood: "",
  city: "",
  state: "",
  postal_code: "",
  hours: defaultHours(),
  specialties: [],
  differentials: [],
  template: "essencial",
};

const fieldClass =
  "mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-none focus-visible:ring-2 focus-visible:ring-[#FF6B35]/30";
const labelClass = "block text-sm font-medium text-foreground";
const steps = [
  { title: "Sua oficina", description: "Apresentação e contato" },
  { title: "Localização", description: "Endereço e funcionamento" },
  { title: "Serviços", description: "O que sua oficina faz" },
  { title: "Seu site", description: "Escolha o visual inicial" },
];

function WorkshopOnboarding() {
  const navigate = useNavigate();
  const loadSetup = useServerFn(getWorkshopSetup);
  const saveSetup = useServerFn(saveWorkshopSetup);
  const saveService = useServerFn(saveWorkshopService);
  const finishSetup = useServerFn(finishWorkshopOnboarding);
  const [setup, setSetup] = useState<Setup>(emptySetup);
  const [services, setServices] = useState<Service[]>([]);
  const [media, setMedia] = useState<WorkshopMediaAsset[]>([]);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [serviceDraft, setServiceDraft] = useState({
    name: "",
    description: "",
    category: "",
    price_note: "",
  });
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const subscription = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && active) void navigate({ to: "/entrar" });
    }).data.subscription;
    void supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      if (!data.session) {
        await navigate({ to: "/entrar" });
        return;
      }
      try {
        const result = await loadSetup();
        if (!active) return;
        const w = result.workshop;
        const toText = (value: string | null | undefined) => value ?? "";
        setSetup({
          name: w.name,
          slug: w.slug,
          tagline: toText(w.tagline),
          description: toText(w.description),
          phone: toText(w.phone),
          whatsapp: toText(w.whatsapp),
          email: toText(w.email),
          instagram: toText(w.instagram),
          facebook: toText(w.facebook),
          street: toText(w.street),
          neighborhood: toText(w.neighborhood),
          city: toText(w.city),
          state: toText(w.state),
          postal_code: toText(w.postal_code),
          hours: defaultHours().map(
            (day) => parseHours(w.hours).find((stored) => stored.day === day.day) ?? day,
          ),
          specialties: w.specialties ?? [],
          differentials: w.differentials ?? [],
          template: w.template,
        });
        setServices(result.services as Service[]);
        setMedia(result.media as WorkshopMediaAsset[]);
        setStep(Math.min(4, Math.max(1, w.onboarding_step ?? 1)));
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Não foi possível carregar os dados.");
      } finally {
        if (active) setLoading(false);
      }
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadSetup, navigate]);

  function update<K extends keyof Setup>(key: K, value: Setup[K]) {
    setSetup((current) => ({ ...current, [key]: value }));
  }

  async function persist(nextStep: number) {
    setError("");
    setNotice("");
    setSaving(true);
    try {
      await saveSetup({ data: { ...setup, onboarding_step: nextStep } });
      setStep(nextStep);
      setNotice("Alterações salvas.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível salvar os dados.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function onAddService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await saveService({
        data: {
          action: "save",
          ...serviceDraft,
          ...(editingServiceId ? { id: editingServiceId } : {}),
          active: true,
        },
      });
      const refreshed = await loadSetup();
      setServices(refreshed.services as Service[]);
      setServiceDraft({ name: "", description: "", category: "", price_note: "" });
      setEditingServiceId(null);
      setNotice(editingServiceId ? "Serviço atualizado." : "Serviço cadastrado.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível cadastrar o serviço.");
    } finally {
      setSaving(false);
    }
  }

  function onEditService(service: Service) {
    setEditingServiceId(service.id);
    setServiceDraft({
      name: service.name,
      description: service.description ?? "",
      category: service.category ?? "",
      price_note: service.price_note ?? "",
    });
  }

  async function onRemoveService(id: string) {
    setError("");
    setSaving(true);
    try {
      await saveService({ data: { action: "delete", id } });
      setServices((current) => current.filter((service) => service.id !== id));
      if (editingServiceId === id) {
        setEditingServiceId(null);
        setServiceDraft({ name: "", description: "", category: "", price_note: "" });
      }
      setNotice("Serviço removido.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível remover o serviço.");
    } finally {
      setSaving(false);
    }
  }

  async function onSaveAndExit() {
    const saved = await persist(step);
    if (saved) await navigate({ to: "/painel" });
  }

  async function onPreview() {
    const saved = await persist(4);
    if (saved) await navigate({ to: "/previa-oficina" });
  }

  async function onFinish() {
    const saved = await persist(4);
    if (!saved) return;
    setSaving(true);
    setError("");
    try {
      await finishSetup();
      setNotice("Configuração inicial concluída.");
      await navigate({ to: "/painel" });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível concluir o onboarding.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F3F5F7] px-4">
        <p className="text-sm text-muted-foreground">Carregando configuração da oficina...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F3F5F7] text-[#111820]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link to="/painel" aria-label="Voltar ao painel">
            <Logo tone="dark" />
          </Link>
          <button
            type="button"
            onClick={() => void onSaveAndExit()}
            disabled={saving}
            className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#111820] disabled:opacity-50"
          >
            Salvar e sair
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-semibold text-[#E65322]">CONFIGURAÇÃO INICIAL</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Vamos preparar o site da sua oficina.
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#64748B]">
            Preencha o essencial agora. Você poderá voltar e ajustar tudo depois.
          </p>
        </div>

        <div className="mb-8 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-4">
            <span className="text-sm font-semibold">Etapa {step} de 4</span>
            <span className="text-xs text-[#64748B]">
              {Math.round((step / 4) * 100)}% concluído
            </span>
          </div>
          <Progress
            value={(step / 4) * 100}
            aria-label="Progresso da configuração"
            className="h-2 bg-[#E2E8F0]"
          />
          <ol className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {steps.map((item, index) => {
              const number = index + 1;
              const current = number === step;
              const complete = number < step;
              return (
                <li key={item.title} className="flex min-w-0 items-start gap-2">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${complete ? "bg-[#E8F6EF] text-[#168653]" : current ? "bg-[#111820] text-white" : "bg-[#F3F5F7] text-[#64748B]"}`}
                  >
                    {complete ? <Check className="h-4 w-4" /> : number}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`block text-xs font-semibold ${current ? "text-[#111820]" : "text-[#64748B]"}`}
                    >
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#64748B]">
                      {item.description}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            {notice}
          </p>
        )}

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold">Apresente sua oficina</h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  Essas informações ajudam o cliente a conhecer seu negócio e entrar em contato.
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={labelClass}>
                  Nome comercial
                  <Input
                    required
                    maxLength={120}
                    value={setup.name}
                    onChange={(e) => update("name", e.target.value)}
                    className={fieldClass}
                  />
                </label>
                <label className={labelClass}>
                  WhatsApp
                  <Input
                    value={setup.whatsapp}
                    onChange={(e) => update("whatsapp", e.target.value)}
                    placeholder="(61) 99999-9999"
                    className={fieldClass}
                  />
                </label>
                <label className={labelClass}>
                  Telefone
                  <Input
                    value={setup.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    placeholder="(61) 3333-3333"
                    className={fieldClass}
                  />
                </label>
                <label className={labelClass}>
                  E-mail comercial
                  <Input
                    type="email"
                    value={setup.email}
                    onChange={(e) => update("email", e.target.value)}
                    className={fieldClass}
                  />
                </label>
                <label className={labelClass}>
                  Instagram
                  <Input
                    value={setup.instagram}
                    onChange={(e) => update("instagram", e.target.value)}
                    placeholder="@suaoficina"
                    className={fieldClass}
                  />
                </label>
                <label className={labelClass}>
                  Facebook
                  <Input
                    value={setup.facebook}
                    onChange={(e) => update("facebook", e.target.value)}
                    className={fieldClass}
                  />
                </label>
              </div>
              <label className={labelClass}>
                Frase de apresentação
                <Input
                  maxLength={160}
                  value={setup.tagline}
                  onChange={(e) => update("tagline", e.target.value)}
                  placeholder="Ex.: Cuidado e confiança para seu veículo."
                  className={fieldClass}
                />
              </label>
              <label className={labelClass}>
                Sobre a oficina
                <Textarea
                  maxLength={2000}
                  rows={4}
                  value={setup.description}
                  onChange={(e) => update("description", e.target.value)}
                  placeholder="Conte um pouco sobre a história, experiência e forma de trabalhar da oficina."
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-[#FF6B35]/30"
                />
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-7">
              <div>
                <h2 className="text-xl font-semibold">Onde seus clientes encontram você?</h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  O endereço e os horários ajudam o cliente a planejar a visita.
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={`${labelClass} sm:col-span-2`}>
                  Rua e número
                  <Input
                    value={setup.street}
                    onChange={(e) => update("street", e.target.value)}
                    className={fieldClass}
                  />
                </label>
                <label className={labelClass}>
                  Bairro
                  <Input
                    value={setup.neighborhood}
                    onChange={(e) => update("neighborhood", e.target.value)}
                    className={fieldClass}
                  />
                </label>
                <label className={labelClass}>
                  Cidade
                  <Input
                    value={setup.city}
                    onChange={(e) => update("city", e.target.value)}
                    className={fieldClass}
                  />
                </label>
                <label className={labelClass}>
                  Estado (UF)
                  <Input
                    maxLength={2}
                    value={setup.state}
                    onChange={(e) => update("state", e.target.value.toUpperCase())}
                    placeholder="DF"
                    className={fieldClass}
                  />
                </label>
                <label className={labelClass}>
                  CEP
                  <Input
                    value={setup.postal_code}
                    onChange={(e) => update("postal_code", e.target.value)}
                    placeholder="00000-000"
                    className={fieldClass}
                  />
                </label>
              </div>
              <div>
                <h3 className="text-base font-semibold">Horário de funcionamento</h3>
                <div className="mt-3 divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0]">
                  {WEEKDAYS.map((day, index) => {
                    const hours = setup.hours.find((item) => item.day === index) ?? {
                      day: index,
                      open: false,
                      from: "08:00",
                      to: "18:00",
                    };
                    return (
                      <div
                        key={day}
                        className="grid grid-cols-[1fr_auto_auto] items-center gap-2 px-3 py-3 sm:grid-cols-[1fr_auto_120px_120px] sm:gap-4"
                      >
                        <span className="text-sm font-medium">{day}</span>
                        <label className="flex items-center gap-2 text-xs text-[#64748B]">
                          <input
                            type="checkbox"
                            checked={hours.open}
                            onChange={(e) =>
                              update(
                                "hours",
                                setup.hours.map((h) =>
                                  h.day === index ? { ...h, open: e.target.checked } : h,
                                ),
                              )
                            }
                            className="h-4 w-4 accent-[#FF6B35]"
                          />{" "}
                          Aberto
                        </label>
                        <Input
                          aria-label={`Abertura ${day}`}
                          type="time"
                          disabled={!hours.open}
                          value={hours.from}
                          onChange={(e) =>
                            update(
                              "hours",
                              setup.hours.map((h) =>
                                h.day === index ? { ...h, from: e.target.value } : h,
                              ),
                            )
                          }
                          className="h-9 text-xs disabled:opacity-40"
                        />
                        <Input
                          aria-label={`Fechamento ${day}`}
                          type="time"
                          disabled={!hours.open}
                          value={hours.to}
                          onChange={(e) =>
                            update(
                              "hours",
                              setup.hours.map((h) =>
                                h.day === index ? { ...h, to: e.target.value } : h,
                              ),
                            )
                          }
                          className="h-9 text-xs disabled:opacity-40"
                        />
                      </div>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-[#64748B]">
                  Os horários podem ser ajustados a qualquer momento.
                </p>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-7">
              <div>
                <h2 className="text-xl font-semibold">Quais serviços sua oficina oferece?</h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  Adicione os principais serviços. Você poderá incluir outros depois.
                </p>
              </div>
              <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
                <div>
                  <h3 className="text-sm font-semibold">
                    Serviços cadastrados ({services.length})
                  </h3>
                  <div className="mt-3 space-y-2">
                    {services.length === 0 && (
                      <p className="rounded-lg border border-dashed border-[#CBD5E1] px-4 py-8 text-center text-sm text-[#64748B]">
                        Nenhum serviço cadastrado ainda.
                      </p>
                    )}
                    {services.map((service) => (
                      <div
                        key={service.id}
                        className="flex items-start justify-between gap-3 rounded-lg border border-[#E2E8F0] p-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{service.name}</p>
                          {service.category && (
                            <p className="mt-0.5 text-xs text-[#64748B]">{service.category}</p>
                          )}
                          {service.description && (
                            <p className="mt-1 text-xs text-[#64748B]">{service.description}</p>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={saving}
                            onClick={() => onEditService(service)}
                          >
                            Editar
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Remover ${service.name}`}
                            disabled={saving}
                            onClick={() => void onRemoveService(service.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-lg bg-[#F3F5F7] p-4">
                  <h3 className="text-sm font-semibold">
                    {editingServiceId ? "Editar serviço" : "Adicionar serviço"}
                  </h3>
                  <form onSubmit={onAddService} className="mt-4 space-y-3">
                    <label className={labelClass}>
                      Nome do serviço
                      <Input
                        required
                        maxLength={100}
                        value={serviceDraft.name}
                        onChange={(e) => setServiceDraft((s) => ({ ...s, name: e.target.value }))}
                        placeholder="Ex.: Troca de óleo"
                        className={fieldClass}
                      />
                    </label>
                    <label className={labelClass}>
                      Categoria
                      <Input
                        maxLength={60}
                        value={serviceDraft.category}
                        onChange={(e) =>
                          setServiceDraft((s) => ({ ...s, category: e.target.value }))
                        }
                        placeholder="Ex.: Manutenção preventiva"
                        className={fieldClass}
                      />
                    </label>
                    <label className={labelClass}>
                      Descrição
                      <Textarea
                        rows={2}
                        maxLength={500}
                        value={serviceDraft.description}
                        onChange={(e) =>
                          setServiceDraft((s) => ({ ...s, description: e.target.value }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm"
                      />
                    </label>
                    <label className={labelClass}>
                      Observação de preço (opcional)
                      <Input
                        maxLength={60}
                        value={serviceDraft.price_note}
                        onChange={(e) =>
                          setServiceDraft((s) => ({ ...s, price_note: e.target.value }))
                        }
                        placeholder="Ex.: Consulte orçamento"
                        className={fieldClass}
                      />
                    </label>
                    <div className="flex gap-2">
                      <Button
                        type="submit"
                        disabled={saving || !serviceDraft.name.trim()}
                        className="flex-1 bg-[#111820] text-white hover:bg-[#1B2632]"
                      >
                        <Plus className="h-4 w-4" />{" "}
                        {editingServiceId ? "Salvar alterações" : "Adicionar serviço"}
                      </Button>
                      {editingServiceId && (
                        <Button
                          type="button"
                          variant="outline"
                          disabled={saving}
                          onClick={() => {
                            setEditingServiceId(null);
                            setServiceDraft({
                              name: "",
                              description: "",
                              category: "",
                              price_note: "",
                            });
                          }}
                        >
                          Cancelar
                        </Button>
                      )}
                    </div>
                  </form>
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={labelClass}>
                  Especialidades (separadas por vírgula)
                  <Input
                    value={setup.specialties.join(", ")}
                    onChange={(e) =>
                      update(
                        "specialties",
                        e.target.value
                          .split(",")
                          .map((v) => v.trim())
                          .filter(Boolean)
                          .slice(0, 20),
                      )
                    }
                    placeholder="Freios, suspensão, motor..."
                    className={fieldClass}
                  />
                </label>
                <label className={labelClass}>
                  Diferenciais (separados por vírgula)
                  <Input
                    value={setup.differentials.join(", ")}
                    onChange={(e) =>
                      update(
                        "differentials",
                        e.target.value
                          .split(",")
                          .map((v) => v.trim())
                          .filter(Boolean)
                          .slice(0, 10),
                      )
                    }
                    placeholder="Atendimento especializado, garantia..."
                    className={fieldClass}
                  />
                </label>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold">Escolha o estilo do seu site</h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  Os dados cadastrados permanecem os mesmos se você trocar de modelo.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {TEMPLATES.map((template, index) => (
                  <label
                    key={template.id}
                    className={`cursor-pointer rounded-xl border p-4 transition-colors focus-within:ring-2 focus-within:ring-[#FF6B35]/30 ${setup.template === template.id ? "border-[#FF6B35] bg-[#FFF7F3]" : "border-[#E2E8F0] hover:border-[#94A3B8]"}`}
                  >
                    <input
                      type="radio"
                      name="template"
                      value={template.id}
                      checked={setup.template === template.id}
                      onChange={() => update("template", template.id)}
                      className="sr-only"
                    />
                    <div
                      className={`mb-4 flex aspect-[4/3] flex-col overflow-hidden rounded-lg border border-[#E2E8F0] bg-white ${index === 1 ? "p-3" : "p-2"}`}
                    >
                      <div className="h-2 w-1/3 rounded bg-[#111820]" />
                      <div className="mt-3 h-1.5 w-2/3 rounded bg-[#CBD5E1]" />
                      <div className="mt-1.5 h-1.5 w-1/2 rounded bg-[#E2E8F0]" />
                      <div className="mt-auto grid grid-cols-3 gap-1.5">
                        <span className="h-8 rounded bg-[#F3F5F7]" />
                        <span className="h-8 rounded bg-[#F3F5F7]" />
                        <span className="h-8 rounded bg-[#F3F5F7]" />
                      </div>
                    </div>
                    <span className="block text-sm font-semibold">{template.name}</span>
                    <span className="mt-1 block text-xs text-[#64748B]">{template.short}</span>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#E65322]">
                      {setup.template === template.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Selecionado
                        </>
                      ) : (
                        "Selecionar modelo"
                      )}
                    </span>
                  </label>
                ))}
              </div>
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-sm font-semibold">Sua oficina está quase pronta.</p>
                <p className="mt-1 text-sm text-[#64748B]">
                  A escolha do modelo pode ser alterada depois. A publicação do site será uma etapa
                  separada.
                </p>
              </div>
              <WorkshopMediaManager assets={media} onAssetsChange={setMedia} />
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-6">
            {step > 1 ? (
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => setStep((current) => Math.max(1, current - 1))}
              >
                <ArrowLeft className="h-4 w-4" /> Voltar
              </Button>
            ) : (
              <span className="text-xs text-[#64748B]">Você pode sair e continuar depois.</span>
            )}
            {step === 4 && (
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => void onPreview()}
              >
                <Eye className="h-4 w-4" /> Ver prévia do site
              </Button>
            )}
            {step < 4 ? (
              <Button
                type="button"
                disabled={saving}
                onClick={() => void persist(step + 1)}
                className="bg-[#FF6B35] text-white hover:bg-[#E65322]"
              >
                {saving ? "Salvando..." : "Salvar e continuar"} <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="button"
                disabled={saving || services.filter((service) => service.active).length === 0}
                onClick={() => void onFinish()}
                className="bg-[#FF6B35] text-white hover:bg-[#E65322]"
              >
                {saving ? "Concluindo..." : "Concluir configuração"} <Check className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
