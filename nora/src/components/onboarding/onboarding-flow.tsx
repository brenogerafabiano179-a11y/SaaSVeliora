"use client";

import { useActionState, useState } from "react";
import { completeOnboarding } from "@/app/actions/onboarding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ONBOARDING_GOAL_OPTIONS } from "@/types/database";
import { cn } from "@/lib/utils";

const STEPS = ["nome", "objetivos", "financas", "revisao"] as const;
type Step = (typeof STEPS)[number];

export function OnboardingFlow({ defaultName }: { defaultName: string }) {
  const [step, setStep] = useState<Step>("nome");
  const [name, setName] = useState(defaultName);
  const [goals, setGoals] = useState<string[]>([]);
  const [tracksFinance, setTracksFinance] = useState<"yes" | "no" | null>(null);
  const [state, formAction, pending] = useActionState(completeOnboarding, undefined);

  const stepIndex = STEPS.indexOf(step);
  const timezone =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : "America/Sao_Paulo";

  function toggleGoal(goal: string) {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal],
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-xl">NORA</CardTitle>
        <CardDescription>Algumas perguntas rápidas antes de começar.</CardDescription>
        <div className="mt-3 flex gap-1.5">
          {STEPS.map((s, i) => (
            <div
              key={s}
              className={cn(
                "h-1 flex-1 rounded-full",
                i <= stepIndex ? "bg-primary" : "bg-muted",
              )}
            />
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {step === "nome" && (
          <div className="flex flex-col gap-4">
            <p className="text-lg font-medium">Como posso te chamar?</p>
            <Input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && name.trim() && setStep("objetivos")}
              placeholder="Seu nome"
            />
            <Button disabled={!name.trim()} onClick={() => setStep("objetivos")}>
              Continuar
            </Button>
          </div>
        )}

        {step === "objetivos" && (
          <div className="flex flex-col gap-4">
            <p className="text-lg font-medium">
              Quais áreas da sua vida você quer organizar, {name}?
            </p>
            <div className="flex flex-wrap gap-2">
              {ONBOARDING_GOAL_OPTIONS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => toggleGoal(goal)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm transition-colors",
                    goals.includes(goal)
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input hover:bg-secondary",
                  )}
                >
                  {goal}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep("nome")}>
                Voltar
              </Button>
              <Button
                className="flex-1"
                disabled={goals.length === 0}
                onClick={() => setStep("financas")}
              >
                Continuar
              </Button>
            </div>
          </div>
        )}

        {step === "financas" && (
          <div className="flex flex-col gap-4">
            <p className="text-lg font-medium">Você quer controlar suas despesas?</p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={tracksFinance === "yes" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setTracksFinance("yes")}
              >
                Sim
              </Button>
              <Button
                type="button"
                variant={tracksFinance === "no" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setTracksFinance("no")}
              >
                Agora não
              </Button>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep("objetivos")}>
                Voltar
              </Button>
              <Button
                className="flex-1"
                disabled={tracksFinance === null}
                onClick={() => setStep("revisao")}
              >
                Continuar
              </Button>
            </div>
          </div>
        )}

        {step === "revisao" && (
          <form action={formAction} className="flex flex-col gap-4">
            <input type="hidden" name="display_name" value={name} />
            <input type="hidden" name="tracks_finance" value={tracksFinance ?? "no"} />
            <input type="hidden" name="timezone" value={timezone} />
            {goals.map((g) => (
              <input key={g} type="hidden" name="goals" value={g} />
            ))}
            <p className="text-lg font-medium">Prontinho, {name}.</p>
            <p className="text-sm text-muted-foreground">
              Vou organizar {goals.join(", ").toLowerCase()}
              {tracksFinance === "yes" ? " e acompanhar suas finanças" : ""}. Dá pra ajustar
              tudo isso depois.
            </p>
            {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setStep("financas")}>
                Voltar
              </Button>
              <Button type="submit" className="flex-1" disabled={pending}>
                {pending ? "Preparando…" : "Ir para o Meu Dia"}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
