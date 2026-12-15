import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronDown,
  Code2,
  LayoutGrid,
  Menu,
  MessageCircle,
  Smartphone,
  X,
} from "lucide-react";

import workshopImage from "@/assets/workshop-tools-wall.jpg";
import essencialImage from "@/assets/model-essencial.jpg";
import profissionalImage from "@/assets/model-profissional.jpg";
import premiumImage from "@/assets/model-premium.jpg";
import { Logo } from "@/components/brand/Logo";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WebSmith — Sua oficina merece estar na internet" },
      {
        name: "description",
        content:
          "Crie um site para sua oficina em poucos passos. Apresente seus serviços, mostre sua estrutura e facilite o contato de novos clientes pelo WhatsApp.",
      },
      { property: "og:title", content: "WebSmith — Sua oficina merece estar na internet" },
      {
        property: "og:description",
        content:
          "Crie um site para sua oficina em poucos passos. Apresente seus serviços, mostre sua estrutura e facilite o contato de novos clientes pelo WhatsApp.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const navigation = [
  { label: "Como funciona", href: "#como-funciona" },
  { label: "Modelos", href: "#modelos" },
  { label: "Planos", href: "#planos" },
  { label: "Dúvidas", href: "#duvidas" },
];

const benefits = [
  { label: "Sem programação", icon: Code2 },
  { label: "Pronto para celular", icon: Smartphone },
  { label: "Contato pelo WhatsApp", icon: MessageCircle },
  { label: "Seus serviços organizados", icon: LayoutGrid },
];

const steps = [
  {
    number: "1",
    title: "Cadastre sua oficina",
    description: "Nome, endereço, horários e serviços em um formulário simples.",
  },
  {
    number: "2",
    title: "Escolha um modelo",
    description: "Três estruturas prontas, ajustadas às suas cores e fotos.",
  },
  {
    number: "3",
    title: "Publique e receba contatos",
    description: "Seu site no ar com botão direto para o WhatsApp.",
  },
];

type Model = {
  name: string;
  description: string;
  image: string;
  alt: string;
  details: string;
};

const models: Model[] = [
  {
    name: "Essencial",
    description: "Direto e informativo",
    image: essencialImage,
    alt: "Mesa branca com computador e plantas junto a persianas",
    details:
      "Cabeçalho, apresentação, serviços, sobre, localização e contato em uma estrutura direta.",
  },
  {
    name: "Profissional",
    description: "Diferenciais e captação",
    image: profissionalImage,
    alt: "Monitor curvo sobre mesa branca com parede geométrica",
    details:
      "Categorias, diferenciais, galeria e formulário de orçamento para apresentar e captar contatos.",
  },
  {
    name: "Premium",
    description: "Composição editorial",
    image: premiumImage,
    alt: "Sala de reunião vazia com mesa longa e janelas amplas",
    details:
      "Composição editorial, portfólio, equipe e opções avançadas, sempre com os dados reais da oficina.",
  },
];

const plans = [
  { name: "Essencial", description: "Site e recursos básicos." },
  { name: "Profissional", description: "Recursos adicionais de apresentação e captação." },
  { name: "Premium", description: "Personalização e recursos avançados." },
];

const questions = [
  {
    question: "Preciso saber programar?",
    answer:
      "Não. Você cadastra as informações da oficina, escolhe um modelo e publica o site sem editar código.",
  },
  {
    question: "Posso trocar de modelo depois?",
    answer:
      "Sim. Os dados da oficina são independentes do modelo, então a troca de apresentação não apaga suas informações.",
  },
  {
    question: "Meu site funciona no celular?",
    answer:
      "Sim. Os sites são desenvolvidos para celulares, tablets e computadores, com navegação e contato acessíveis.",
  },
  {
    question: "Como os clientes entram em contato?",
    answer:
      "O site pode apresentar um botão direto para o WhatsApp e um formulário de contato com as informações da oficina.",
  },
];

const primaryAction =
  "inline-flex h-12 items-center justify-center rounded-[8px] bg-ora px-6 text-[14px] font-semibold text-primary-foreground transition-colors hover:bg-ora-dark";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative bg-gra">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-5 xl:px-0">
        <a href="/" aria-label="WebSmith — início" className="rounded-sm">
          <Logo />
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden gap-8 text-[13px] text-primary-foreground/70 md:flex"
        >
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-sm transition-colors hover:text-primary-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <a
            href="/entrar"
            className="rounded-sm text-[13px] font-medium text-primary-foreground/80 transition-colors hover:text-primary-foreground"
          >
            Entrar
          </a>
          <a
            href="/cadastro"
            className="inline-flex h-9 items-center rounded-[8px] bg-ora px-4 text-[13px] font-semibold text-primary-foreground transition-colors hover:bg-ora-dark"
          >
            Criar meu site
          </a>
        </div>

        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-[8px] text-primary-foreground md:hidden"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Navegação para celular"
          className="border-t border-primary-foreground/10 bg-gra px-5 pb-6 pt-3 md:hidden"
        >
          <div className="mx-auto flex max-w-[1160px] flex-col gap-1">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-[8px] py-3 text-[15px] text-primary-foreground/80"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <a
              href="/entrar"
              className="rounded-[8px] py-3 text-[15px] font-medium text-primary-foreground"
              onClick={() => setMenuOpen(false)}
            >
              Entrar
            </a>
            <a
              href="/cadastro"
              className={`${primaryAction} mt-2`}
              onClick={() => setMenuOpen(false)}
            >
              Criar meu site
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}

function WorkshopPreview() {
  return (
    <div className="relative mx-auto mt-12 h-[310px] w-full max-w-[650px] lg:col-span-7 lg:mt-0 lg:h-[400px]">
      <div className="absolute left-0 top-0 w-[560px] max-w-full overflow-hidden rounded-[16px] bg-card shadow-[0_20px_50px_-20px_rgba(0,0,0,.6)] lg:left-4">
        <div className="flex h-9 items-center gap-1.5 border-b border-line bg-mist px-4">
          <i className="size-2.5 rounded-full bg-line" />
          <i className="size-2.5 rounded-full bg-line" />
          <i className="size-2.5 rounded-full bg-line" />
          <span className="ml-4 hidden rounded bg-card px-3 py-0.5 text-[11px] text-slate min-[420px]:inline">
            centroautomotivobraga.com.br
          </span>
          <span className="ml-auto rounded border border-line px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate">
            Exemplo
          </span>
        </div>
        <div className="relative h-[170px] sm:h-[200px]">
          <img
            src={workshopImage}
            alt="Ferramentas manuais organizadas em uma parede de oficina"
            fetchPriority="high"
            width={1600}
            height={912}
            className="size-full object-cover"
          />
          <div className="absolute inset-0 flex flex-col justify-end bg-mid/60 p-5 sm:p-7">
            <p className="text-[20px] font-bold text-primary-foreground sm:text-[22px]">
              Centro Automotivo Braga
            </p>
            <p className="mt-1 text-[12px] text-primary-foreground/70">
              Revisão, freios e suspensão em Campinas
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 p-3 sm:gap-3 sm:p-5">
          {[
            ["Revisão completa", "a partir de R$ 290"],
            ["Freios", "a partir de R$ 180"],
            ["Suspensão", "a partir de R$ 350"],
          ].map(([service, price]) => (
            <div key={service} className="rounded-[8px] border border-line p-2 sm:p-3">
              <p className="text-[10px] font-semibold sm:text-[12px]">{service}</p>
              <p className="mt-1 hidden text-[11px] text-slate sm:block">{price}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute right-0 top-20 hidden h-[350px] w-[180px] rounded-[28px] bg-gra p-2 shadow-[0_20px_50px_-15px_rgba(0,0,0,.7)] sm:block lg:right-2">
        <div className="flex size-full flex-col overflow-hidden rounded-[20px] bg-card">
          <img
            src={workshopImage}
            alt=""
            width={1600}
            height={912}
            className="h-28 w-full object-cover"
          />
          <div className="flex-1 p-3">
            <p className="text-[13px] font-bold leading-tight">Centro Automotivo Braga</p>
            <p className="mt-1 text-[10px] text-slate">Seg a sáb, 8h às 18h</p>
            <div className="mt-3 space-y-1.5">
              <div className="rounded-[6px] border border-line px-2 py-1.5 text-[10px]">
                Revisão completa
              </div>
              <div className="rounded-[6px] border border-line px-2 py-1.5 text-[10px]">Freios</div>
            </div>
          </div>
          <div className="m-3 mt-0 flex h-9 items-center justify-center gap-1.5 rounded-[8px] bg-whatsapp text-[11px] font-semibold text-primary-foreground">
            <MessageCircle size={13} aria-hidden="true" />
            Chamar no WhatsApp
          </div>
        </div>
      </div>
    </div>
  );
}

function Index() {
  const [selectedModel, setSelectedModel] = useState<Model | null>(null);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />

      <main>
        <section className="bg-mid">
          <div className="mx-auto grid max-w-[1160px] items-center gap-8 px-5 pb-16 pt-12 sm:pb-20 sm:pt-16 lg:grid-cols-12 lg:px-0 lg:pb-24 lg:pt-20">
            <div className="lg:col-span-5">
              <h1 className="text-balance text-[36px] font-bold leading-[1.08] tracking-[-0.02em] text-primary-foreground sm:text-[42px] lg:text-[46px]">
                Sua oficina é profissional. Seu site também deveria ser.
              </h1>
              <p className="mt-6 text-[16px] leading-[1.6] text-primary-foreground/65">
                Crie um site para sua oficina em poucos passos. Apresente seus serviços, mostre sua
                estrutura e facilite o contato de novos clientes pelo WhatsApp.
              </p>
              <div className="mt-9 flex flex-col gap-3 min-[420px]:flex-row">
                <a href="/cadastro" className={primaryAction}>
                  Criar meu site
                </a>
                <a
                  href="#modelos"
                  className="inline-flex h-12 items-center justify-center rounded-[8px] border border-primary-foreground/25 px-6 text-[14px] font-medium text-primary-foreground transition-colors hover:bg-primary-foreground/10"
                >
                  Conhecer os modelos
                </a>
              </div>
            </div>
            <WorkshopPreview />
          </div>
        </section>

        <section aria-label="Benefícios" className="bg-mist">
          <div className="mx-auto grid max-w-[1160px] gap-4 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5 lg:px-0 lg:py-14">
            {benefits.map(({ label, icon: Icon }) => (
              <div key={label} className="rounded-[12px] border border-line bg-card p-6">
                <Icon size={22} strokeWidth={1.75} className="text-mid" aria-hidden="true" />
                <p className="mt-4 text-[15px] font-semibold">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="como-funciona" className="scroll-mt-16 bg-card">
          <div className="mx-auto max-w-[1160px] px-5 py-16 lg:px-0 lg:py-24">
            <h2 className="text-[32px] font-bold tracking-[-0.01em]">Como funciona</h2>
            <div className="mt-10 grid border-t border-line md:grid-cols-3 lg:mt-12">
              {steps.map((step, index) => (
                <div
                  key={step.number}
                  className={`border-b border-line py-8 md:border-b-0 md:py-0 md:pt-8 ${
                    index === 0
                      ? "md:pr-10"
                      : index === 1
                        ? "md:border-l md:px-10"
                        : "md:border-l md:pl-10"
                  }`}
                >
                  <span
                    className={`text-[56px] font-bold leading-none ${index === 0 ? "text-ora" : "text-mid"}`}
                  >
                    {step.number}
                  </span>
                  <p className="mt-5 text-[18px] font-semibold">{step.title}</p>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="modelos" className="scroll-mt-16 bg-mist">
          <div className="mx-auto max-w-[1160px] px-5 py-16 lg:px-0 lg:py-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-[32px] font-bold tracking-[-0.01em]">Modelos</h2>
              <span className="rounded-[6px] border border-line bg-card px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate">
                Conteúdo demonstrativo
              </span>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {models.map((model) => (
                <article key={model.name} className="rounded-[12px] border border-line bg-card p-3">
                  <img
                    src={model.image}
                    alt={model.alt}
                    loading="lazy"
                    width={1024}
                    height={768}
                    className="aspect-[4/3] w-full rounded-[8px] object-cover"
                  />
                  <div className="flex items-end justify-between gap-2 p-3 pt-5">
                    <div>
                      <h3 className="text-[17px] font-semibold">{model.name}</h3>
                      <p className="mt-1 text-[13px] text-slate">{model.description}</p>
                    </div>
                    <button
                      type="button"
                      className="inline-flex shrink-0 items-center gap-1 rounded-sm text-[13px] font-semibold text-ora hover:text-ora-dark"
                      onClick={() => setSelectedModel(model)}
                      aria-label={`Ver exemplo do modelo ${model.name}`}
                    >
                      Ver exemplo <ArrowRight size={13} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="planos" className="scroll-mt-16 bg-card">
          <div className="mx-auto max-w-[1160px] px-5 py-16 lg:px-0 lg:py-24">
            <h2 className="text-[32px] font-bold tracking-[-0.01em]">Planos</h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-slate">
              Três propostas para diferentes necessidades de apresentação e captação. Preços,
              limites e benefícios serão definidos antes da integração de cobrança.
            </p>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {plans.map((plan) => (
                <div key={plan.name} className="rounded-[12px] border border-line bg-card p-6">
                  <h3 className="text-[20px] font-semibold">{plan.name}</h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-slate">{plan.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="duvidas" className="scroll-mt-16 bg-mist">
          <div className="mx-auto max-w-[1160px] px-5 py-16 lg:px-0 lg:py-24">
            <h2 className="text-[32px] font-bold tracking-[-0.01em]">Dúvidas</h2>
            <div className="mt-10 border-t border-line">
              {questions.map((item) => (
                <details key={item.question} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-[16px] font-semibold marker:hidden">
                    {item.question}
                    <ChevronDown
                      size={18}
                      className="shrink-0 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="max-w-3xl pb-6 text-[14px] leading-relaxed text-slate">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <section id="cadastro" className="mt-auto bg-gra">
        <div className="mx-auto flex max-w-[1160px] flex-col items-start justify-between gap-8 px-5 py-12 sm:flex-row sm:items-center lg:px-0 lg:py-16">
          <h2 className="text-balance text-[26px] font-bold tracking-[-0.01em] text-primary-foreground sm:text-[30px]">
            Sua oficina merece estar na internet.
          </h2>
          <a href="/cadastro" className={`${primaryAction} shrink-0 px-7 text-[15px]`}>
            Criar meu site
          </a>
        </div>
      </section>

      <Dialog
        open={selectedModel !== null}
        onOpenChange={(open) => !open && setSelectedModel(null)}
      >
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto rounded-[16px] border-line bg-card p-4 sm:p-6">
          {selectedModel && (
            <>
              <DialogHeader className="pr-8 text-left">
                <span className="w-fit rounded-[6px] border border-line px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate">
                  Conteúdo demonstrativo
                </span>
                <DialogTitle className="pt-2 text-2xl">{selectedModel.name}</DialogTitle>
                <DialogDescription>{selectedModel.details}</DialogDescription>
              </DialogHeader>
              <img
                src={selectedModel.image}
                alt={selectedModel.alt}
                loading="lazy"
                width={1024}
                height={768}
                className="aspect-[4/3] w-full rounded-[12px] object-cover"
              />
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
