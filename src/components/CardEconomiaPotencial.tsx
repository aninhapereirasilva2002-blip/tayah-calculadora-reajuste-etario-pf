// Card grande de destaque — VALOR POTENCIAL TOTAL (10 ANOS)
// Reajuste por Faixa Etária PF — PARTE 6
import CalendarIcon from "@/components/icons/Calendar";
import { formatBRL, type ResultadoReajuste } from "@/lib/calculo-reajuste";

interface Props {
  calculo: ResultadoReajuste;
}

export default function CardEconomiaPotencial({ calculo }: Props) {
  return (
    <section
      className="rounded-2xl p-8 md:p-10"
      style={{ backgroundColor: "#E8DCF5" }}
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-5 md:gap-6">
        <div className="md:col-span-3">
          <div className="flex items-center gap-3">
            <CalendarIcon className="h-9 w-9 text-tayah-red" />
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[1.5px] text-tayah-text-muted">
              Valor potencial total (10 anos)
            </p>
          </div>
          <p className="mt-3 font-serif text-[40px] font-bold leading-none text-tayah-red md:text-[48px]">
            {formatBRL(calculo.totalPotencial)}
          </p>
          <p className="mt-3 font-sans text-sm leading-relaxed text-tayah-text-muted md:text-base">
            Restituição de valores pagos a maior + economia futura com revisão
          </p>
          <p className="mt-1 font-sans text-xs leading-relaxed text-tayah-text-muted">
            Restituição 5 anos:{" "}
            <strong>{formatBRL(calculo.restituicao5Anos)}</strong>
            {" · "}Economia 5 anos:{" "}
            <strong>{formatBRL(calculo.economia5Anos)}</strong>
          </p>
        </div>

        <div className="md:col-span-2 md:text-right">
          <p className="font-sans text-[13px] font-semibold text-tayah-text-strong">
            Fundamento jurídico
          </p>
          <p className="mt-2 font-sans text-xs leading-relaxed text-tayah-text-muted">
            Lei 9.656/1998
          </p>
          <p className="mt-1 font-sans text-xs leading-relaxed text-tayah-text-muted">
            Tema 952/STJ (REsp 1.568.244/RJ)
          </p>
          <p className="mt-1 font-sans text-xs leading-relaxed text-tayah-text-muted">
            Estatuto do Idoso · RN ANS 63/2003
          </p>
        </div>
      </div>
    </section>
  );
}
