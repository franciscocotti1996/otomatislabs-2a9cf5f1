import { useState } from "react";
import { Sparkles, Loader2, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/i18n/LanguageContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const COPY = {
  es: {
    badge: "Recomendador con IA",
    title: "¿Qué solución necesita tu empresa?",
    subtitle: "Contanos cómo atendés y vendés hoy, y nuestra IA te recomienda el chatbot o agente ideal en segundos.",
    placeholder: "Ej: Tenemos una tienda online, recibimos 200 consultas diarias por WhatsApp e Instagram sobre stock y envíos, y perdemos ventas fuera de horario...",
    submit: "Recomendar solución",
    loading: "Analizando tu caso...",
    minChars: "Escribí al menos 20 caracteres.",
    resultTitle: "Nuestra recomendación",
    whatsapp: "Hablar con el equipo por WhatsApp",
    waMsg: "Hola Otomatis Labs, usé el recomendador del sitio. Mi caso: ",
    errors: { rate_limited: "Hay muchas consultas ahora. Probá de nuevo en un minuto.", credits: "El recomendador no está disponible en este momento. Escribinos por WhatsApp.", generic: "No pudimos generar la recomendación. Probá de nuevo o escribinos por WhatsApp." },
  },
  en: {
    badge: "AI recommender",
    title: "Which solution does your business need?",
    subtitle: "Tell us how you handle support and sales today, and our AI will recommend the ideal chatbot or agent in seconds.",
    placeholder: "e.g. We run an online store, get 200 daily questions on WhatsApp and Instagram about stock and shipping, and lose sales after hours...",
    submit: "Recommend a solution",
    loading: "Analyzing your case...",
    minChars: "Write at least 20 characters.",
    resultTitle: "Our recommendation",
    whatsapp: "Talk to the team on WhatsApp",
    waMsg: "Hi Otomatis Labs, I used the site's recommender. My case: ",
    errors: { rate_limited: "Lots of requests right now. Try again in a minute.", credits: "The recommender is unavailable right now. Message us on WhatsApp.", generic: "We couldn't generate a recommendation. Try again or message us on WhatsApp." },
  },
};

const renderInline = (s: string) =>
  s.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith("**") && p.endsWith("**") ? <strong key={i} className="text-foreground">{p.slice(2, -2)}</strong> : p,
  );

const SolutionRecommender = () => {
  const { lang } = useLanguage();
  const c = COPY[lang === "en" ? "en" : "es"];
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (desc.trim().length < 20) return setError(c.minChars);
    setLoading(true); setError(""); setResult("");
    const { data, error: fnError } = await supabase.functions.invoke("recommend-solution", {
      body: { description: desc.trim(), lang },
    });
    setLoading(false);
    if (fnError || !data?.recommendation) {
      let code = "";
      try { code = (await (fnError as any)?.context?.json())?.error ?? ""; } catch { /* ignore */ }
      setError(code === "rate_limited" ? c.errors.rate_limited : code === "credits" || code === "forbidden" ? c.errors.credits : c.errors.generic);
      return;
    }
    setResult(data.recommendation);
  };

  const waUrl = `https://wa.me/5491134213579?text=${encodeURIComponent(c.waMsg + desc.trim().slice(0, 500))}`;

  return (
    <section id="recomendador" className="py-20 bg-muted/40">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-4 py-1 text-sm font-medium">
            <Sparkles className="h-4 w-4" /> {c.badge}
          </span>
          <h2 className="mt-4 text-3xl md:text-4xl font-bold text-foreground">{c.title}</h2>
          <p className="mt-3 text-muted-foreground">{c.subtitle}</p>
        </div>
        <form onSubmit={submit} className="rounded-2xl border bg-card p-5 md:p-6 shadow-sm space-y-4">
          <Textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder={c.placeholder}
            maxLength={1500}
            rows={5}
            aria-label={c.title}
          />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">{desc.length}/1500</span>
            <Button type="submit" disabled={loading} className="gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {loading ? c.loading : c.submit}
            </Button>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </form>
        {result && (
          <div className="mt-6 rounded-2xl border border-primary/30 bg-card p-5 md:p-6 shadow-sm" aria-live="polite">
            <h3 className="text-lg font-semibold text-primary mb-3">{c.resultTitle}</h3>
            <div className="space-y-2 text-muted-foreground text-sm md:text-base">
              {result.split("\n").filter((l) => l.trim()).map((line, i) => {
                const t = line.trim();
                return /^[-*•]\s/.test(t)
                  ? <p key={i} className="pl-4">• {renderInline(t.replace(/^[-*•]\s/, ""))}</p>
                  : <p key={i}>{renderInline(t.replace(/^#+\s*/, ""))}</p>;
              })}
            </div>
            <Button asChild className="mt-5 gap-2">
              <a href={waUrl} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" />{c.whatsapp}</a>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
};

export default SolutionRecommender;
