type Variant = "footer" | "inline";

export default function Disclaimer({ variant = "footer" }: { variant?: Variant }) {
  if (variant === "inline") {
    return (
      <p className="text-xs leading-relaxed text-tayah-gray-300">
        Estimativa preliminar. Não constitui parecer jurídico nem garantia de
        êxito perante o Poder Judiciário.
      </p>
    );
  }

  return (
    <p className="text-xs leading-relaxed text-tayah-gray-300">
      Esta ferramenta é uma estimativa preliminar baseada nas respostas
      informadas. Não constitui parecer jurídico nem garantia de êxito. O
      direito à revisão do reajuste por faixa etária em planos individuais e
      familiares decorre da Lei 9.656/98, do CDC e do Tema 952/STJ (REsp
      1.568.244/RJ), exigindo: (i) cláusula contratual clara, prévia e
      expressa; (ii) respeito aos limites da RN ANS 63/2003; (iii) ausência
      de percentuais desarrazoados. Aplica-se apenas a planos individuais e
      familiares — para planos coletivos, a tese é o Tema 1.016/STJ.
    </p>
  );
}
