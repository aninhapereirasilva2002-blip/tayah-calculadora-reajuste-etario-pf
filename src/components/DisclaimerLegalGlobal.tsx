"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function DisclaimerLegalGlobal() {
  const [open, setOpen] = useState(false);

  return (
    <section className="border-t border-tayah-white/10 bg-tayah-black">
      <div className="container-tayah py-5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="aviso-legal-conteudo"
          className="inline-flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-widest text-tayah-white/60 transition-colors hover:text-tayah-white"
        >
          <span
            aria-hidden
            className="inline-block leading-none transition-transform duration-200"
            style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)" }}
          >
            ▶
          </span>
          Ler aviso legal completo
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id="aviso-legal-conteudo"
              key="content"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              style={{ overflow: "hidden" }}
            >
              <p className="mt-4 max-w-3xl font-sans text-[11px] leading-relaxed text-tayah-white/55">
                Esta calculadora é estimativa preliminar baseada nas respostas
                informadas. Os valores{" "}
                <strong className="text-tayah-white/80">não</strong> consideram
                cálculo atuarial específico, índices oficiais de correção
                monetária, juros de mora ou eventual coparticipação, e{" "}
                <strong className="text-tayah-white/80">NÃO</strong>{" "}
                constituem parecer jurídico nem garantia de êxito perante o
                Poder Judiciário. O direito à revisão do reajuste por faixa
                etária em planos individuais e familiares depende do
                cumprimento dos parâmetros fixados pelo STJ no{" "}
                <strong className="text-tayah-white/80">
                  Tema 952 (REsp 1.568.244/RJ)
                </strong>
                : (i) previsão contratual clara, prévia e expressa; (ii)
                respeito aos limites da{" "}
                <strong className="text-tayah-white/80">RN ANS 63/2003</strong>
                ; (iii) ausência de percentuais desarrazoados que onerem
                excessivamente o consumidor. Para beneficiários com{" "}
                <strong className="text-tayah-white/80">
                  60+ anos contratantes há mais de 10 anos
                </strong>
                , aplica-se a vedação do art. 15, §3º do{" "}
                <strong className="text-tayah-white/80">
                  Estatuto do Idoso
                </strong>
                . O prazo prescricional é de 5 anos (
                <strong className="text-tayah-white/80">Súmula 412/STJ</strong>
                ). Esta calculadora aplica-se{" "}
                <strong className="text-tayah-white/80">APENAS</strong> a
                planos individuais e familiares; para planos coletivos
                (empresariais ou por adesão), consulte a calculadora
                específica baseada no Tema 1.016/STJ.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
