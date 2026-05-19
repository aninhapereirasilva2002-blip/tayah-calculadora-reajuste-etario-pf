"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import ProgressBar from "@/components/ProgressBar";
import StepCard from "@/components/StepCard";
import {
  LABEL_FAIXA_ETARIA,
  LABEL_GRAU_REAJUSTE,
  LABEL_HISTORICO_AUMENTO,
  LABEL_MENSALIDADE,
  LABEL_TEMPO_CONTRATO,
  LABEL_TENTATIVA_ADMIN,
  LABEL_TIPO_PLANO,
  RESPOSTAS_REAJUSTE_VAZIAS,
  STORAGE_KEY_REAJUSTE,
  type FaixaEtaria,
  type GrauReajuste,
  type HistoricoAumento,
  type Mensalidade,
  type RespostasReajuste,
  type TempoContrato,
  type TentativaAdministrativa,
  type TipoPlano,
} from "@/lib/types";

const TOTAL_PASSOS = 7;

const toOptions = <T extends string>(record: Record<T, string>) =>
  (Object.keys(record) as T[]).map((value) => ({
    value,
    label: record[value],
  }));

export default function CalculadoraPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [respostas, setRespostas] = useState<RespostasReajuste>(
    RESPOSTAS_REAJUSTE_VAZIAS
  );

  const podeAvancar = useMemo(() => {
    switch (step) {
      case 1:
        return respostas.tipoPlano !== null;
      case 2:
        return respostas.faixaEtaria !== null;
      case 3:
        return respostas.mensalidade !== null;
      case 4:
        return respostas.grauReajuste !== null;
      case 5:
        return respostas.tempoContrato !== null;
      case 6:
        return respostas.historicoAumentos.length > 0;
      case 7:
        return respostas.tentativaAdministrativa !== null;
      default:
        return false;
    }
  }, [step, respostas]);

  const avancar = () => {
    if (!podeAvancar) return;
    if (step === TOTAL_PASSOS) {
      try {
        sessionStorage.setItem(STORAGE_KEY_REAJUSTE, JSON.stringify(respostas));
      } catch {
        // sessionStorage indisponível — segue assim mesmo
      }
      router.push("/resultado");
      return;
    }
    setDirection(1);
    setStep((s) => s + 1);
  };

  const voltar = () => {
    if (step === 1) return;
    setDirection(-1);
    setStep((s) => s - 1);
  };

  const slideVariants = {
    enter: (dir: 1 | -1) => ({
      x: dir === 1 ? 60 : -60,
      opacity: 0,
    }),
    center: { x: 0, opacity: 1 },
    exit: (dir: 1 | -1) => ({
      x: dir === 1 ? -60 : 60,
      opacity: 0,
    }),
  };

  return (
    <main className="min-h-screen bg-tayah-cream">
      <div className="mx-auto w-full max-w-[720px] px-4 py-8 md:px-6 md:py-16">
        <div className="rounded-2xl bg-tayah-white p-6 shadow-tayah-card md:p-12">
          <ProgressBar current={step} total={TOTAL_PASSOS} />

          <div className="relative mt-8 overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                {step === 1 && (
                  <StepCard
                    question="Qual o tipo do seu plano de saúde?"
                    type="single"
                    options={toOptions(LABEL_TIPO_PLANO)}
                    value={respostas.tipoPlano}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        tipoPlano: v as TipoPlano,
                      }))
                    }
                  />
                )}

                {step === 2 && (
                  <StepCard
                    question="Qual sua idade atual?"
                    type="single"
                    options={toOptions(LABEL_FAIXA_ETARIA)}
                    value={respostas.faixaEtaria}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        faixaEtaria: v as FaixaEtaria,
                      }))
                    }
                  />
                )}

                {step === 3 && (
                  <StepCard
                    question="Qual o valor da sua mensalidade atual?"
                    type="single"
                    options={toOptions(LABEL_MENSALIDADE)}
                    value={respostas.mensalidade}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        mensalidade: v as Mensalidade,
                      }))
                    }
                  />
                )}

                {step === 4 && (
                  <StepCard
                    question="Qual foi o reajuste percentual aplicado na sua última mudança de faixa etária?"
                    helper="Não confunda com o reajuste anual da ANS. Aqui é o reajuste a mais aplicado quando você completou 49, 54 ou 59 anos."
                    type="single"
                    options={toOptions(LABEL_GRAU_REAJUSTE)}
                    value={respostas.grauReajuste}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        grauReajuste: v as GrauReajuste,
                      }))
                    }
                  />
                )}

                {step === 5 && (
                  <StepCard
                    question="Há quanto tempo você tem esse plano?"
                    type="single"
                    options={toOptions(LABEL_TEMPO_CONTRATO)}
                    value={respostas.tempoContrato}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        tempoContrato: v as TempoContrato,
                      }))
                    }
                  />
                )}

                {step === 6 && (
                  <StepCard
                    question="Nos últimos 3 anos, sua mensalidade aumentou de forma muito acima do esperado?"
                    helper="Marque todas as situações que se aplicam."
                    type="multi"
                    options={toOptions(LABEL_HISTORICO_AUMENTO)}
                    value={respostas.historicoAumentos}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        historicoAumentos: v as HistoricoAumento[],
                      }))
                    }
                  />
                )}

                {step === 7 && (
                  <StepCard
                    question="Você já tentou questionar o reajuste com a operadora?"
                    type="single"
                    options={toOptions(LABEL_TENTATIVA_ADMIN)}
                    value={respostas.tentativaAdministrativa}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        tentativaAdministrativa: v as TentativaAdministrativa,
                      }))
                    }
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-10 flex items-center justify-between gap-3 border-t border-tayah-border-soft pt-6">
            <button
              type="button"
              onClick={voltar}
              disabled={step === 1}
              className="inline-flex items-center gap-2 rounded-md border-2 border-tayah-border-card bg-tayah-white px-5 py-3 font-sans text-sm font-semibold text-tayah-text-muted transition-colors hover:border-tayah-text-muted hover:text-tayah-text-strong disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-tayah-border-card disabled:hover:text-tayah-text-muted"
            >
              <span aria-hidden>←</span> Voltar
            </button>
            <button
              type="button"
              onClick={avancar}
              disabled={!podeAvancar}
              className="inline-flex items-center gap-2 rounded-md bg-tayah-red px-6 py-3 font-sans text-sm font-semibold text-tayah-white transition-all duration-200 hover:scale-[1.02] hover:bg-tayah-red-dark disabled:cursor-not-allowed disabled:bg-tayah-border-card disabled:text-tayah-text-muted disabled:hover:scale-100 disabled:hover:bg-tayah-border-card"
            >
              {step === TOTAL_PASSOS ? "Ver diagnóstico" : "Próximo"}
              <span aria-hidden>→</span>
            </button>
          </div>
        </div>

        <p className="mt-6 text-center font-sans text-[11px] leading-relaxed text-tayah-text-muted">
          Suas respostas ficam armazenadas apenas no seu navegador até você
          enviar os dados no final. Estimativa preliminar — não constitui
          parecer jurídico.
        </p>
      </div>
    </main>
  );
}
