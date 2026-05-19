// 4 cards resumo — Reajuste por Faixa Etária PF (PARTE 6)
// Mensalidade atual · Diferença mensal estimada · Restituição 5 anos · Enquadramento
import { ReactNode } from "react";
import DollarIcon from "@/components/icons/Dollar";
import ScaleIcon from "@/components/icons/Scale";
import WarningIcon from "@/components/icons/Warning";
import {
  formatBRL,
  type ResultadoReajuste,
} from "@/lib/calculo-reajuste";
import { type NivelDiagnostico } from "@/lib/diagnostico";

interface Props {
  calculo: ResultadoReajuste;
  nivel: NivelDiagnostico;
}

const NIVEL_LABEL: Record<NivelDiagnostico, string> = {
  FORTE: "Forte",
  MEDIO: "Médio",
  FRACO: "Fraco",
};

const NIVEL_SUB: Record<NivelDiagnostico, string> = {
  FORTE: "Alta chance de revisão judicial",
  MEDIO: "Abuso possível, requer documentação reforçada",
  FRACO: "Reajuste dentro do razoável",
};

export default function CardsResumo({ calculo, nivel }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card
        label="Mensalidade atual"
        icone={<DollarIcon className="h-4 w-4" />}
        valor={formatBRL(calculo.mensalidadeAtual)}
        sub="Ponto médio da faixa informada"
        valorClassName="text-tayah-text-strong"
      />
      <Card
        label="Diferença mensal estimada"
        icone={<DollarIcon className="h-4 w-4" />}
        valor={formatBRL(calculo.diferencaMensal)}
        sub="Mensalidade × fator de abusividade"
        valorClassName="text-tayah-text-value"
      />
      <Card
        label="Restituição 5 anos"
        icone={<ScaleIcon className="h-4 w-4" />}
        valor={formatBRL(calculo.restituicao5Anos)}
        sub="Súmula 412/STJ — prescrição quinquenal"
        valorClassName="text-tayah-text-strong"
      />
      <Card
        label="Enquadramento"
        icone={<WarningIcon className="h-4 w-4" />}
        valor={NIVEL_LABEL[nivel]}
        sub={NIVEL_SUB[nivel]}
        valorClassName="text-tayah-red"
      />
    </div>
  );
}

function Card({
  label,
  icone,
  valor,
  sub,
  valorClassName,
}: {
  label: string;
  icone: ReactNode;
  valor: string;
  sub: string;
  valorClassName: string;
}) {
  return (
    <article className="rounded-xl border border-tayah-border-card bg-tayah-white p-6 shadow-tayah-card-sm">
      <header className="flex items-center justify-between gap-2">
        <p className="font-sans text-[11px] font-semibold uppercase tracking-[1.5px] text-tayah-text-muted">
          {label}
        </p>
        <span className="text-tayah-text-muted">{icone}</span>
      </header>
      <p
        className={`mt-3 font-serif text-[26px] font-bold leading-tight md:text-[28px] ${valorClassName}`}
      >
        {valor}
      </p>
      <p className="mt-2 font-sans text-xs leading-relaxed text-tayah-text-muted">
        {sub}
      </p>
    </article>
  );
}
