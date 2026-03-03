import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Headphones, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useForm } from "@formspree/react";

export default function SupportPage() {
  // A mágica do Formspree acontece aqui: (usando o seu ID xnjbeqyk)
  const [state, handleSubmit] = useForm("xnjbeqyk");
  const [phone, setPhone] = useState("");

  // Máscara de Telefone mantida!
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    
    if (value.length > 11) value = value.slice(0, 11);

    if (value.length > 6) {
      value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
    } else if (value.length > 2) {
      value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
    } else if (value.length > 0) {
      value = `(${value}`;
    }
    
    setPhone(value);
  };

  return (
    <div className="flex min-h-screen flex-col bg-muted/30 text-foreground">
      {/* Header */}
      <header className="bg-background border-b border-border/50 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-foreground -ml-4">
            <Link to="/">
              <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-primary hidden sm:inline-block mr-2">Central de Ajuda</span>
            <Headphones className="h-5 w-5 text-primary" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-6 py-12 md:py-20 max-w-3xl flex flex-col items-center">
        
        <div className="text-center space-y-4 mb-10">
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl">Como podemos ajudar?</h1>
          <p className="text-muted-foreground md:text-lg">
            {state.succeeded 
              ? "Recebemos sua mensagem com sucesso!" 
              : "Preencha os dados abaixo e descreva seu problema. Nossa equipe entrará em contato o mais rápido possível."}
          </p>
        </div>

        <Card className="w-full bg-background border-border/50 shadow-sm overflow-hidden">
          {state.succeeded ? (
            /* --- TELA DE SUCESSO DO FORMSPREE --- */
            <CardContent className="flex flex-col items-center justify-center py-16 text-center animate-in fade-in zoom-in duration-500">
              <div className="bg-primary/10 p-4 rounded-full mb-6">
                <CheckCircle2 className="h-16 w-16 text-primary" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Mensagem Enviada!</h3>
              <p className="text-muted-foreground max-w-md mb-8">
                Tudo certo! Recebemos sua solicitação e nossa equipe de suporte vai analisar os detalhes. Retornaremos o contato em breve.
              </p>
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-white font-semibold">
                <Link to="/">Voltar para o Início</Link>
              </Button>
            </CardContent>
          ) : (
            /* --- FORMULÁRIO --- */
            <>
              <CardHeader>
                <CardTitle>Fale com o Suporte</CardTitle>
                <CardDescription>Retornamos o contato em até 24 horas úteis.</CardDescription>
              </CardHeader>
              <CardContent>
                {/* O Formspree assume o onSubmit aqui */}
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="name" className="text-sm font-medium leading-none text-foreground/90">
                        Nome completo
                      </label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        placeholder="Digite seu nome"
                        /* Borda consertada: limpa, sem ring fantasma, com brilho suave ao focar */
                        className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm transition-colors placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="phone" className="text-sm font-medium leading-none text-foreground/90">
                        Telefone / WhatsApp
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={handlePhoneChange}
                        placeholder="(00) 00000-0000"
                        className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm transition-colors placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="email" className="text-sm font-medium leading-none text-foreground/90">
                      E-mail para contato
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      placeholder="seu@email.com"
                      className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm transition-colors placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="message" className="text-sm font-medium leading-none text-foreground/90">
                      Como podemos te ajudar?
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={5}
                      placeholder="Descreva seu problema ou dúvida em detalhes..."
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm transition-colors placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50 resize-none styled-scroll"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-primary hover:bg-primary/90 text-white font-semibold h-11 transition-all"
                    disabled={state.submitting}
                  >
                    {state.submitting ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-5 w-5" />
                        Enviar Mensagem
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </>
          )}
        </Card>
      </main>
    </div>
  );
}