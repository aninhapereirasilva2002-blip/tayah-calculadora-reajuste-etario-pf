"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { formatBRL, type ResultadoReajuste } from "@/lib/calculo-reajuste";
import {
  LABEL_FAIXA_ETARIA,
  LABEL_GRAU_REAJUSTE,
  LABEL_MENSALIDADE,
  type RespostasReajuste,
} from "@/lib/types";

interface Props {
  calculo: ResultadoReajuste;
  respostas: RespostasReajuste;
}

type Tab = "composicao" | "memoria";

type TipoLinha = "atual" | "estimada" | "diferenca" | "restituicao" | "economia";

interface LinhaComposicao {
  rotulo: string;
  detalhe: string;
  valor: number;
  tipoLabel: string;
  tipo: TipoLinha;
}

function gerarLinhas(c: ResultadoReajuste): LinhaComposicao[] {
  const mensalidadeSemReajuste = Math.max(
    0,
    c.mensalidadeAtual - c.diferencaMensal
  );
  return [
    {
      rotulo: "Mensalidade atual",
      detalhe: "Ponto médio da faixa de mensalidade informada",
      valor: c.mensalidadeAtual,
      tipoLabel: "Valor pago",
      tipo: "atual",
    },
    {
      rotulo: "Mensalidade estimada sem reajuste abusivo",
      detalhe: "Atual − diferença mensal estimada",
      valor: mensalidadeSemReajuste,
      tipoLabel: "Valor devido",
      tipo: "estimada",
    },
    {
      rotulo: "Diferença mensal",
      detalhe: `Mensalidade × fator de abusividade (${c.fatorAplicado.toFixed(3)})`,
      valor: c.diferencaMensal,
      tipoLabel: "Mensal",
      tipo: "diferenca",
    },
    {
      rotulo: "Restituição últimos 5 anos",
      detalhe: `Diferença × ${c.mesesPrescricao} meses (Súmula 412/STJ)`,
      valor: c.restituicao5Anos,
      tipoLabel: "Pretérito",
      tipo: "restituicao",
    },
    {
      rotulo: "Economia projetada próximos 5 anos",
      detalhe: `Diferença × ${c.mesesProjecaoFutura} meses`,
      valor: c.economia5Anos,
      tipoLabel: "Futuro",
      tipo: "economia",
    },
  ];
}

const TIPO_COR: Record<TipoLinha, string> = {
  atual: "text-tayah-text-strong",
  estimada: "text-tayah-green",
  diferenca: "text-tayah-text-value",
  restituicao: "text-tayah-red",
  economia: "text-tayah-red",
};

export default function TabsResultado({ calculo, respostas }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("composicao");

  return (
    <section className="overflow-hidden rounded-2xl bg-tayah-white shadow-tayah-card">
      <div className="flex">
        <TabButton
          label="Composição do Valor"
          active={activeTab === "composicao"}
          onClick={() => setActiveTab("composicao")}
        />
        <TabButton
          label="Memória de Cálculo"
          active={activeTab === "memoria"}
          onClick={() => setActiveTab("memoria")}
        />
      </div>

      <div className="p-5 md:p-8">
        <AnimatePresence mode="wait">
          {activeTab === "composicao" ? (
            <motion.div
              key="composicao"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <ComposicaoContent calculo={calculo} />
            </motion.div>
          ) : (
            <motion.div
              key="memoria"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <MemoriaContent calculo={calculo} respostas={respostas} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function TabButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex-1 border-b-[3px] px-3 py-4 font-sans text-xs transition-colors md:text-sm ${
        active
          ? "border-tayah-red bg-tayah-white font-semibold text-tayah-text-strong"
          : "border-transparent bg-tayah-cream text-tayah-text-muted hover:bg-tayah-cream-deep"
      }`}
    >
      {label}
    </button>
  );
}

function ComposicaoContent({ calculo }: { calculo: ResultadoReajuste }) {
  const linhas = gerarLinhas(calculo);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-2xl text-tayah-text-strong">
            Composição do Valor
          </h3>
          <p className="mt-1 font-sans text-[13px] text-tayah-text-muted">
            Restituição pretérita (5 anos) + economia projetada (5 anos)
          </p>
        </div>
        <span className="inline-flex items-center rounded-md bg-tayah-red px-3.5 py-2 font-sans text-[11px] font-bold uppercase tracking-wider text-tayah-white">
          Total potencial: {formatBRL(calculo.totalPotencial)}
        </span>
      </div>

      <p className="mb-2 font-sans text-[11px] italic text-tayah-text-muted md:hidden">
        Deslize horizontalmente para ver toda a tabela →
      </p>

      <div className="overflow-x-auto rounded-lg border border-tayah-border-soft">
        <table className="w-full min-w-[680px] border-collapse text-left font-sans text-[13px]">
          <thead>
            <tr style={{ backgroundColor: "#8A2A2B" }}>
              <Th>Componente</Th>
              <Th>Cálculo</Th>
              <Th align="right">Valor</Th>
              <Th align="center">Natureza</Th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((l, i) => (
              <tr
                key={l.tipo}
                className="border-t border-tayah-border-soft"
                style={{
                  backgroundColor: i % 2 === 0 ? "#FFFFFF" : "#F0E8F8",
                }}
              >
                <td className="px-3.5 py-3.5 font-semibold text-tayah-text-strong">
                  {l.rotulo}
                </td>
                <td className="px-3.5 py-3.5 font-mono text-tayah-text-muted">
                  {l.detalhe}
                </td>
                <td
                  className={`px-3.5 py-3.5 text-right font-mono font-bold ${
                    l.valor === 0 ? "text-tayah-text-muted" : TIPO_COR[l.tipo]
                  }`}
                >
                  {l.valor === 0 ? "—" : formatBRL(l.valor)}
                </td>
                <td className="px-3.5 py-3.5 text-center font-sans text-[11px] font-semibold uppercase tracking-wider text-tayah-text-muted">
                  {l.tipoLabel}
                </td>
              </tr>
            ))}
            <tr
              className="border-t border-tayah-border-soft"
              style={{ backgroundColor: "#E8DCF5" }}
            >
              <td
                colSpan={2}
                className="px-3.5 py-4 text-right font-bold uppercase tracking-widest text-[11px] text-tayah-red"
              >
                Total potencial →
              </td>
              <td className="px-3.5 py-4 text-right font-mono font-bold text-tayah-red">
                {formatBRL(calculo.totalPotencial)}
              </td>
              <td />
            </tr>
          </tbody>
        </table>
      </div>

      <p className="mt-3 font-sans text-xs italic text-tayah-text-muted">
        A diferença mensal é estimativa simplificada baseada no grau de
        abusividade declarado e na bonificação por faixa etária. Não inclui
        índices oficiais de correção monetária, juros de mora, eventuais
        coparticipações ou cálculo atuarial específico — esses elementos só
        podem ser apurados com o contrato e o histórico de mensalidades em
        mãos.
      </p>
    </div>
  );
}

function Th({
  children,
  align,
}: {
  children: React.ReactNode;
  align?: "left" | "right" | "center";
}) {
  const alignClass =
    align === "right"
      ? "text-right"
      : align === "center"
        ? "text-center"
        : "text-left";
  return (
    <th
      className={`px-3.5 py-3 font-semibold uppercase tracking-wider text-[11px] text-tayah-white ${alignClass}`}
    >
      {children}
    </th>
  );
}

const GRAU_LABEL_PT: Record<ResultadoReajuste["grau"], string> = {
  IRRELEVANTE: "Irrelevante (<15%)",
  BAIXO: "Baixo (16-25%)",
  MEDIO: "Médio (26-40%)",
  ALTO: "Alto (41-60%)",
  MUITO_ALTO: "Muito alto (61-100%)",
  EXTREMO: "Extremo (>100%)",
  SEM_REAJUSTE: "Sem reajuste por faixa declarado",
};

function MemoriaContent({
  calculo,
  respostas,
}: {
  calculo: ResultadoReajuste;
  respostas: RespostasReajuste;
}) {
  const c = calculo;
  const mensalidadeLabel =
    respostas.mensalidade && LABEL_MENSALIDADE[respostas.mensalidade];
  const faixaLabel =
    respostas.faixaEtaria && LABEL_FAIXA_ETARIA[respostas.faixaEtaria];
  const grauLabel =
    respostas.grauReajuste && LABEL_GRAU_REAJUSTE[respostas.grauReajuste];

  const mensalidadeSemReajuste = Math.max(
    0,
    c.mensalidadeAtual - c.diferencaMensal
  );

  return (
    <div className="space-y-4">
      <PassoCard titulo="Passo 1 — Identificação da mensalidade e faixa etária atual">
        {`Faixa de mensalidade informada:   ${mensalidadeLabel ?? "—"}
Ponto médio da faixa:             ${formatBRL(c.mensalidadeAtual)}

Faixa etária do beneficiário:     ${faixaLabel ?? "—"}
Bonificação por idade aplicada:   × ${c.bonificacaoIdade.toFixed(2)}

(A bonificação por idade reforça o caso quando o beneficiário está
na última faixa da ANS — 59+ — ou tem 60+ anos com plano antigo,
hipótese de proteção máxima pelo Estatuto do Idoso, art. 15, §3º.)`}
      </PassoCard>

      <PassoCard titulo="Passo 2 — Análise do grau de abusividade do reajuste informado">
        {`Reajuste declarado na última mudança de faixa:
  ${grauLabel ?? "—"}

Classificação interna:            ${GRAU_LABEL_PT[c.grau]}
Fator base de abusividade:        ${c.fatorBase.toFixed(2)}
Fator com bonificação por idade:  ${c.fatorAplicado.toFixed(3)}

Fundamento: Tema 952/STJ (REsp 1.568.244/RJ) — o reajuste por faixa
etária é VÁLIDO somente se cumpridos cumulativamente os três
requisitos: (i) cláusula contratual clara, prévia e expressa;
(ii) limites da RN ANS 63/2003; (iii) ausência de percentuais
desarrazoados que onerem excessivamente o consumidor.`}
      </PassoCard>

      <PassoCard titulo="Passo 3 — Cálculo da diferença mensal estimada">
        {`Mensalidade atual:                ${formatBRL(c.mensalidadeAtual)}
Mensalidade estimada sem abuso:   ${formatBRL(mensalidadeSemReajuste)}

DIFERENÇA MENSAL:
  ${formatBRL(c.mensalidadeAtual)} × ${c.fatorAplicado.toFixed(3)}
  = ${formatBRL(c.diferencaMensal)}

DIFERENÇA ANUAL:
  ${formatBRL(c.diferencaMensal)} × 12 meses
  = ${formatBRL(c.diferencaAnual)}`}
      </PassoCard>

      <PassoCard titulo="Passo 4 — Projeção de restituição (5 anos passados) + economia (5 anos futuros)">
        {`RESTITUIÇÃO PRETÉRITA (prescrição quinquenal — Súmula 412/STJ):
  ${formatBRL(c.diferencaMensal)} × ${c.mesesPrescricao} meses
  = ${formatBRL(c.restituicao5Anos)}

ECONOMIA FUTURA (anulação do reajuste abusivo):
  ${formatBRL(c.diferencaMensal)} × ${c.mesesProjecaoFutura} meses
  = ${formatBRL(c.economia5Anos)}

TOTAL POTENCIAL (10 anos):
  Restituição + Economia
  = ${formatBRL(c.totalPotencial)}

Fundamento: o prazo prescricional para pleitear restituição de
valores pagos a maior em planos de saúde é de 5 anos (Súmula 412/STJ,
CDC art. 27). A projeção futura considera o mesmo horizonte de 5
anos como referência razoável para mensurar o benefício da revisão.`}
      </PassoCard>

      <p className="mt-2 font-sans text-[12px] italic leading-relaxed text-tayah-text-muted">
        <strong className="not-italic">Nota técnica:</strong> Cálculo não
        considera: (i) índices oficiais de correção monetária (INPC/IGP-M
        conforme contrato) nem juros legais a contar da citação ou do
        desembolso; (ii) eventuais coparticipações, franquias ou tetos
        contratuais; (iii) eventual dobra do indébito (CDC art. 42, parágrafo
        único), que depende de comprovação de má-fé. Para beneficiários com
        60+ anos contratantes há mais de 10 anos, aplica-se a vedação
        absoluta do art. 15, §3º do Estatuto do Idoso.
      </p>
    </div>
  );
}

function PassoCard({
  titulo,
  children,
}: {
  titulo: string;
  children: string;
}) {
  return (
    <div className="rounded-lg border-l-4 border-tayah-red bg-tayah-white p-6 shadow-tayah-card-sm">
      <h4 className="font-serif text-xl font-medium text-tayah-text-strong">
        {titulo}
      </h4>
      <div
        className="mt-4 overflow-x-auto rounded-md p-4"
        style={{ backgroundColor: "#F7F3FC" }}
      >
        <pre className="whitespace-pre font-mono text-[12px] leading-relaxed text-tayah-text-strong md:text-[13px]">
          {children}
        </pre>
      </div>
    </div>
  );
}
