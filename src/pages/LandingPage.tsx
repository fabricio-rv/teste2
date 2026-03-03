import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Headphones,
  LayoutDashboard,
  PieChart,
  ShieldCheck,
  Smartphone,
  XCircle,
  Zap,
} from "lucide-react";
import Logo from "@/assets/LogoLarge.png";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Navbar */}
      <nav className="absolute inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-4 bg-transparent">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={Logo} alt="Lybber Logo" className="h-8 w-auto" />
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-white/90 hidden sm:inline">Já tem uma conta?</span>
            <Button
              variant="ghost"
              className="border border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white hover:border-white/50"
              asChild
            >
              <Link to="/auth/login" className="text-white">
                Fazer login
              </Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center py-16 md:py-28 bg-gradient-to-b from-secondary via-secondary/90 to-primary/40 text-white overflow-hidden">
        <div className="container mx-auto flex flex-col items-center text-center space-y-6">
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl max-w-4xl">
            Receba um acompanhamento contábil feito sob medida para o seu negócio!
          </h1>
          <p className="max-w-[700px] text-gray-200 md:text-xl">
            Contabilidade nunca foi tão fácil, moderna e acessível.
          </p>
          <div className="flex flex-col w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto text-lg px-8 py-6" asChild>
              <Link to="/auth/register">
                Quero abrir uma conta Lybber <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Services/Benefits Section */}
      <section className="bg-background py-20">
        <div className="container mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Por que a Lybber?</h2>
            <p className="text-muted-foreground md:text-lg">
              Tecnologia e expertise para impulsionar o seu negócio.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <Card className="shadow-lg border-none bg-card/50 hover:bg-card transition-colors">
              <CardHeader>
                <Zap className="mb-2 h-10 w-10 text-primary" />
                <CardTitle>Automação Completa</CardTitle>
                <CardDescription>
                  Emissão de notas, impostos e folha 100% automáticos.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="shadow-lg border-none bg-card/50 hover:bg-card transition-colors">
              <CardHeader>
                <Smartphone className="mb-2 h-10 w-10 text-primary" />
                <CardTitle>Mobilidade Total</CardTitle>
                <CardDescription>
                  Controle tudo pelo celular, onde quer que você esteja.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="shadow-lg border-none bg-card/50 hover:bg-card transition-colors">
              <CardHeader>
                <ShieldCheck className="mb-2 h-10 w-10 text-primary" />
                <CardTitle>Segurança Avançada</CardTitle>
                <CardDescription>Criptografia de ponta protegendo os seus dados.</CardDescription>
              </CardHeader>
            </Card>
            <Card className="shadow-lg border-none bg-card/50 hover:bg-card transition-colors">
              <CardHeader>
                <Headphones className="mb-2 h-10 w-10 text-primary" />
                <CardTitle>Suporte Humano</CardTitle>
                <CardDescription>
                  Atendimento especializado (nada de robôs frustrantes).
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
              Planos para cada momento
            </h2>
            <p className="text-muted-foreground md:text-lg">
              Escolha o plano ideal para o seu negócio.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3 max-w-6xl mx-auto items-start">
            {/* Card 1: Gestor */}
            <Card className="border-border/50 shadow-sm hover:shadow-md transition-all">
              <CardHeader>
                <CardTitle className="text-xl">Lybber Gestor</CardTitle>
                <CardDescription>
                  Ideal para empresas com operação essencial e estrutura enxuta
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-3xl font-bold">
                  R$ 197,00
                  <span className="text-sm font-normal text-muted-foreground">/mês</span>
                </div>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Emissão de NF-e (com
                    limite de 25/mês)
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Controle financeiro
                    básico
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Cálculo de impostos (DAS)
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Declaração anual (DEFIS)
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Pró-labore (1 sócio)
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Suporte via e-mail SLA
                    24hrs
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Login compartilhado:
                    vários acessos com um único usuário.
                  </li>
                </ul>
                <Button
                  variant="outline"
                  className="w-full border-primary text-primary hover:bg-primary/10"
                  asChild
                >
                  <Link to="/auth/register">Contratar plano</Link>
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  Sem fidelidade. Cancele quando quiser.
                </p>
              </CardContent>
            </Card>

            {/* Card 2: Pro (Hero) */}
            <Card className="relative border-primary shadow-2xl scale-105 z-10 bg-background border-2">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg">
                MAIS VENDIDO
              </div>
              <CardHeader>
                <CardTitle className="text-2xl text-primary">Lybber Pro</CardTitle>
                <CardDescription>
                  Perfeito para empresas em fase de expansão operacional
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-4xl font-bold">
                  R$ 297,00
                  <span className="text-sm font-normal text-muted-foreground">/mês</span>
                </div>
                <ul className="space-y-3 text-base">
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-5 w-5 text-primary" />
                    Emissão de NF-e (ilimitadas)
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-5 w-5 text-primary" /> Emissão de boletos e Pix
                    (ilimitados)
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-5 w-5 text-primary" /> Cálculo de impostos (DAS)
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-5 w-5 text-primary" /> Declaração anual (DEFIS)
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-5 w-5 text-primary" /> Declaração de faturamento
                    assinada
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-5 w-5 text-primary" /> Pró-labore (1 sócio)
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-5 w-5 text-primary" /> Suporte via e-mail +
                    WhatsApp SLA de 2 hrs
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-5 w-5 text-primary" /> Login compartilhado:
                    vários acessos com um único usuário.
                  </li>
                </ul>
                <Button
                  size="lg"
                  className="w-full font-bold text-lg shadow-lg hover:shadow-xl transition-all bg-primary hover:bg-primary/90 text-white"
                  asChild
                >
                  <Link to="/auth/register">Contratar plano</Link>
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  Sem fidelidade. Cancele quando quiser.
                </p>
              </CardContent>
            </Card>

            {/* Card 3: Global */}
            <Card className="relative border-border/50 shadow-sm hover:shadow-md transition-all">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg">
                MAIS COMPLETO
              </div>
              <CardHeader>
                <CardTitle className="text-xl">Lybber Global</CardTitle>
                <CardDescription>
                  Para empresas com operação estruturada e necessidades avançadas de gestão
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-3xl font-bold">
                  R$ 497,00
                  <span className="text-sm font-normal text-muted-foreground">/mês</span>
                </div>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Emissão de NF-e
                    (ilimitadas)
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Emissão de boletos e Pix
                    (ilimitados)
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Cálculo de impostos (DAS)
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Declaração anual (DEFIS)
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Declaração de faturamento
                    assinada
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Pró-labore (múltiplos
                    sócios)
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Suporte prioritário via
                    e-mail + WhatsApp + telefone SLA de 30 min
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Agendamento de reunião
                    trimestral
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Login compartilhado:
                    vários acessos com um único usuário.
                  </li>
                </ul>
                <Button variant="outline" className="w-full" asChild>
                  <Link to="/auth/register">Contratar plano</Link>
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  Sem fidelidade. Cancele quando quiser.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* App Ecosystem Section */}
      <section className="bg-background py-20">
        <div className="container mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
              O Ecossistema Lybber
            </h2>
            <p className="text-muted-foreground md:text-lg">
              Tudo o que você precisa em um só lugar.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg bg-muted/30">
              <LayoutDashboard className="h-12 w-12 text-primary" />
              <h3 className="text-xl font-bold">Dashboard Financeiro</h3>
              <p className="text-muted-foreground">Acompanhe suas finanças em tempo real.</p>
            </div>
            <div className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg bg-muted/30">
              <Smartphone className="h-12 w-12 text-primary" />
              <h3 className="text-xl font-bold">Emissor Mobile</h3>
              <p className="text-muted-foreground">Emita notas fiscais direto do celular.</p>
            </div>
            <div className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg bg-muted/30">
              <Bell className="h-12 w-12 text-primary" />
              <h3 className="text-xl font-bold">Central de Obrigações</h3>
              <p className="text-muted-foreground">Receba alertas de impostos e prazos.</p>
            </div>
            <div className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg bg-muted/30">
              <PieChart className="h-12 w-12 text-primary" />
              <h3 className="text-xl font-bold">Relatórios Inteligentes</h3>
              <p className="text-muted-foreground">Dados para tomada de decisão.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Antes vs. Depois</h2>
            <p className="text-muted-foreground md:text-lg">
              Veja a diferença que a Lybber faz no seu dia a dia.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
            {/* Sem Lybber */}
            <Card className="border-destructive/20 bg-destructive/5">
              <CardHeader>
                <CardTitle className="text-xl text-destructive flex items-center gap-2">
                  <XCircle className="h-6 w-6" /> Sem Lybber
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <XCircle className="h-5 w-5 text-destructive shrink-0" /> Processos manuais e
                  lentos
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <XCircle className="h-5 w-5 text-destructive shrink-0" /> Multas por atraso
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <XCircle className="h-5 w-5 text-destructive shrink-0" /> Atendimento lento e
                  burocrático
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <XCircle className="h-5 w-5 text-destructive shrink-0" /> Relatórios confusos
                </div>
              </CardContent>
            </Card>

            {/* Com Lybber */}
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="text-xl text-primary flex items-center gap-2">
                  <CheckCircle2 className="h-6 w-6" /> Com Lybber
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0" /> Automação total
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0" /> Zero multas
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0" /> Atendimento até às 22h
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0" /> Clareza financeira
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Support CTA Section*/}
      <section className="bg-background py-20 border-t border-border/40">
        <div className="container mx-auto flex flex-col items-center text-center space-y-6 max-w-2xl px-6">
          <div className="bg-primary/10 p-4 rounded-full mb-2">
            <Headphones className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
            Ficou com alguma dúvida?
          </h2>
          <p className="text-muted-foreground md:text-lg">
            Nossa equipe de especialistas está pronta para te atender. Fale com a gente e entenda como a Lybber pode simplificar o seu dia a dia.
          </p>
          <Button size="lg" className="w-full sm:w-auto mt-4 px-8" asChild>
            <Link to="/suporte">
              Falar com o Suporte
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-10 bg-muted/30">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:flex-row">
          <p className="text-sm text-muted-foreground text-center md:text-left">
            © 2025 Lybber™ – Sua contabilidade digital, simplificada.
          </p>
          <div className="flex gap-4">
            <div className="flex gap-4">
              <button
                type="button"
                className="text-sm text-muted-foreground hover:underline bg-transparent border-none p-0 cursor-pointer"
              >
                Termos de Uso
              </button>
              <button
                type="button"
                className="text-sm text-muted-foreground hover:underline bg-transparent border-none p-0 cursor-pointer"
              >
                Privacidade
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
