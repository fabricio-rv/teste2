import { ArrowRight, Building2, CheckCircle2, FileText, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center space-y-10 bg-gradient-to-b from-secondary via-secondary/90 to-primary/40 py-24 text-center text-foreground shadow-inner md:py-32">
        <div className="container flex flex-col items-center space-y-6">
          <h1 className="text-4xl font-bold tracking-tighter drop-shadow sm:text-5xl md:text-6xl lg:text-7xl">
            Simplifique a gestão da sua <br className="hidden sm:inline" />
            <span className="text-primary">Empresa e Contabilidade</span>
          </h1>
          <p className="max-w-[700px] text-muted-foreground md:text-xl">
            Abra sua empresa online e tenha benefícios que vão além da contabilidade. Gestão
            eficiente, segura e 100% digital.
          </p>
          <div className="flex flex-col space-y-4 sm:flex-row sm:space-x-4 sm:space-y-0">
            <Button size="lg" asChild>
              <Link to="/register">
                Abra sua empresa grátis <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/login">Já tenho conta</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Services/Benefits Section */}
      <section className="bg-muted/60 py-20">
        <div className="container space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
              Por que escolher a Lybber?
            </h2>
            <p className="text-muted-foreground md:text-lg">
              Tecnologia e expertise para impulsionar o seu negócio.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            <Card>
              <CardHeader>
                <Building2 className="mb-2 h-10 w-10 text-primary" />
                <CardTitle>CNPJ Rápido</CardTitle>
                <CardDescription>
                  Cuidamos de todo o processo de abertura da sua empresa sem burocracia.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <FileText className="mb-2 h-10 w-10 text-primary" />
                <CardTitle>Emissão de Notas</CardTitle>
                <CardDescription>
                  Emita suas notas fiscais de serviço de forma rápida e prática em poucos cliques.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <ShieldCheck className="mb-2 h-10 w-10 text-primary" />
                <CardTitle>Segurança Total</CardTitle>
                <CardDescription>
                  Seus dados protegidos com a mais alta tecnologia de segurança da informação.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing/Comparison Section (Simplified) */}
      <section className="py-20">
        <div className="container space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold tracking-tighter">Benefícios Exclusivos</h2>
          </div>
          <div className="mx-auto max-w-3xl">
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center space-x-4">
                  <CheckCircle2 className="h-6 w-6 text-accent" />
                  <span className="text-lg">Abertura de empresa grátis</span>
                </div>
                <div className="flex items-center space-x-4">
                  <CheckCircle2 className="h-6 w-6 text-accent" />
                  <span className="text-lg">Contabilidade completa</span>
                </div>
                <div className="flex items-center space-x-4">
                  <CheckCircle2 className="h-6 w-6 text-accent" />
                  <span className="text-lg">Atendimento especializado</span>
                </div>
                <div className="flex items-center space-x-4">
                  <CheckCircle2 className="h-6 w-6 text-accent" />
                  <span className="text-lg">Plataforma intuitiva</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-10">
        <div className="container flex flex-col items-center justify-between gap-4 md:flex-row">
          <p className="text-sm text-muted-foreground">
            © 2024 ATSD. Todos os direitos reservados.
          </p>
          <div className="flex gap-4">
            <Link to="#" className="text-sm text-muted-foreground hover:underline">
              Termos de Uso
            </Link>
            <Link to="#" className="text-sm text-muted-foreground hover:underline">
              Privacidade
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
