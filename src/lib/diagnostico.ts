// ============================================================================
// DIAGNÓSTICO DE REAJUSTE POR FAIXA ETÁRIA — PF — pontuação 0–100
// Lei 9.656/1998 + Tema 952/STJ (REsp 1.568.244/RJ) + RN ANS 63/2003
// + Estatuto do Idoso (Lei 10.741/2003) + Súmula 412/STJ
// ============================================================================

import {
  type FaixaEtaria,
  type GrauReajuste,
  type HistoricoAumento,
  type RespostasReajuste,
  type TempoContrato,
  type TentativaAdministrativa,
  type TipoPlano,
} from "./types";

export type NivelDiagnostico = "FORTE" | "MEDIO" | "FRACO";

export type TipoSinalizacao = "critico" | "atencao" | "positivo";

export interface Sinalizacao {
  tipo: TipoSinalizacao;
  texto: string;
}

export interface DiagnosticoReajuste {
  pontuacao: number;
  nivel: NivelDiagnostico;
  mensagemPrincipal: string;
  sinalizacoes: Sinalizacao[];
  requisitosAtendidos: number; // 0..3 (Tema 952)
  detalhes: {
    pontosTipoPlano: number;
    pontosIdade: number;
    pontosGrau: number;
    pontosDocSituacao: number;
    pontosBrutos: number;
  };
}

// REQUISITO 1 — Tipo de plano (peso 25)
const PONTOS_TIPO_PLANO: Record<TipoPlano, number> = {
  individual: 25,
  familiar: 25,
  "coletivo-adesao": 15,
  "coletivo-empresarial": 10,
  "nao-sei": 15,
};

// REQUISITO 2 — Idade do beneficiário (peso 20)
const PONTOS_IDADE: Record<FaixaEtaria, number> = {
  "60-mais-10anos": 20,
  "59-mais": 18,
  "54-58": 14,
  "49-53": 10,
  "ate-48": 5,
};

// REQUISITO 3 — Grau do reajuste (peso 35)
const PONTOS_GRAU: Record<GrauReajuste, number> = {
  "acima-100": 35,
  "61-100": 32,
  "41-60": 28,
  "muito-alto-nao-lembra": 28,
  "26-40": 22,
  "16-25": 10,
  "ate-15": 0,
  "sem-reajuste-faixa": 0,
};

// REQUISITO 4 — Documentação e situação (peso 20, capado)
const PONTOS_HISTORICO: Record<HistoricoAumento, number> = {
  "unica-faixa": 10,
  "faixa-mais-anual": 12,
  "sinistralidade-multipla": 8,
  "fora-aniversario": 10,
  "progressivo-esperado": 0,
  "sem-aumento-grande": 0,
};

const PONTOS_TENTATIVA: Record<TentativaAdministrativa, number> = {
  "recusou-revisao": 5,
  "desconto-parcial": 4,
  "liminar-descumprida": 10,
  "direto-justica": 3,
  "entender-direitos": 2,
  "mudou-plano": 5,
};

// Bônus de tempo de contrato (Estatuto do Idoso para contratos antigos)
const PONTOS_TEMPO_CONTRATO_BONUS: Record<TempoContrato, number> = {
  "menos-2": 0,
  "2-5": 0,
  "5-10": 2,
  "10-20": 5,
  "mais-20": 8,
  herdado: 4,
};

const DOC_SITUACAO_MAX = 20;

function pontuarTipoPlano(t: TipoPlano | null): number {
  return t ? PONTOS_TIPO_PLANO[t] : 0;
}

function pontuarIdade(f: FaixaEtaria | null): number {
  return f ? PONTOS_IDADE[f] : 0;
}

function pontuarGrau(g: GrauReajuste | null): number {
  return g ? PONTOS_GRAU[g] : 0;
}

function pontuarDocSituacao(r: RespostasReajuste): number {
  const histPts = r.historicoAumentos.reduce(
    (acc, h) => acc + (PONTOS_HISTORICO[h] ?? 0),
    0
  );
  const tentPts = r.tentativaAdministrativa
    ? PONTOS_TENTATIVA[r.tentativaAdministrativa]
    : 0;
  const tempoPts = r.tempoContrato
    ? PONTOS_TEMPO_CONTRATO_BONUS[r.tempoContrato]
    : 0;
  return Math.min(DOC_SITUACAO_MAX, histPts + tentPts + tempoPts);
}

function mensagemPorNivel(nivel: NivelDiagnostico): string {
  switch (nivel) {
    case "FORTE":
      return "Os indicadores apontam ALTA probabilidade de revisão judicial do reajuste por faixa etária. O cenário se enquadra nos parâmetros do Tema 952/STJ (REsp 1.568.244/RJ): o reajuste informado é desarrazoado e onera excessivamente o consumidor. Recomenda-se ajuizamento com pedido de tutela de urgência para suspensão do reajuste abusivo, restituição em dobro dos valores pagos a maior nos últimos 5 anos (Súmula 412/STJ) e adequação aos limites da RN ANS 63/2003.";
    case "MEDIO":
      return "Há indícios consistentes de abusividade no reajuste informado, mas o caso exige reforço documental — especialmente o contrato do plano (para conferir a previsão da cláusula) e o extrato histórico de mensalidades. Com a documentação adequada, a tese de revisão judicial é sustentável (Tema 952/STJ).";
    case "FRACO":
      return "Os indicadores apontam baixa probabilidade de êxito no momento. Em regra, isso decorre de: (i) reajuste dentro dos limites da RN ANS 63/2003; (ii) faixa etária que ainda não atingiu o ponto sensível (49-53 / 54-58 / 59+); (iii) contrato coletivo (cuja tese segue o Tema 1.016/STJ, não o 952). Recomenda-se reanalisar com documentos em mãos antes de judicializar.";
  }
}

function gerarSinalizacoes(r: RespostasReajuste): Sinalizacao[] {
  const sin: Sinalizacao[] = [];

  // Tipo de plano — coletivo
  if (
    r.tipoPlano === "coletivo-adesao" ||
    r.tipoPlano === "coletivo-empresarial"
  ) {
    sin.push({
      tipo: "atencao",
      texto:
        "Plano coletivo (por adesão ou empresarial) — sua tese é o Tema 1.016/STJ, não o Tema 952. Recomendamos a calculadora específica para planos coletivos.",
    });
  }

  // Grau bloqueante / fraco
  if (r.grauReajuste === "ate-15") {
    sin.push({
      tipo: "critico",
      texto:
        "Reajuste abaixo de 15% — difícil caracterizar abusividade. Em regra, percentuais nessa faixa estão dentro do que a ANS e o STJ admitem como razoáveis.",
    });
  } else if (r.grauReajuste === "sem-reajuste-faixa") {
    sin.push({
      tipo: "atencao",
      texto:
        "Sem reajuste por faixa etária declarado — apenas o reajuste anual da ANS, que tem fundamento próprio e não é objeto desta tese (Tema 952).",
    });
  } else if (r.grauReajuste === "16-25") {
    sin.push({
      tipo: "atencao",
      texto:
        "Reajuste entre 16% e 25% — abusividade é possível mas exige análise comparativa com a RN 63/2003 e laudo atuarial. Recomenda-se reunir o histórico contratual antes de judicializar.",
    });
  }

  // Idade — proteção máxima do Estatuto do Idoso
  if (r.faixaEtaria === "60-mais-10anos") {
    sin.push({
      tipo: "positivo",
      texto:
        "60+ anos com plano antigo (mais de 10 anos) — proteção máxima do Estatuto do Idoso (art. 15, §3º da Lei 10.741/2003). Caso muito forte: a vedação ao reajuste por idade nessa hipótese é absoluta na jurisprudência consolidada.",
    });
  } else if (r.faixaEtaria === "59-mais") {
    sin.push({
      tipo: "positivo",
      texto:
        "59 anos ou mais — última faixa da RN 63/2003 e a mais sensível juridicamente. A jurisprudência costuma reconhecer abusividade quando o reajuste concentra carga desproporcional nessa transição.",
    });
  } else if (r.faixaEtaria === "ate-48") {
    sin.push({
      tipo: "atencao",
      texto:
        "Até 48 anos — faixas iniciais raramente apresentam abusividade. O ponto crítico no Tema 952 está nas três últimas faixas (49-53, 54-58, 59+).",
    });
  }

  // Histórico — cumulação suspeita
  if (r.historicoAumentos.includes("faixa-mais-anual")) {
    sin.push({
      tipo: "positivo",
      texto:
        "Cumulação de reajuste por faixa + reajuste anual no mesmo aniversário — possível abuso adicional. A ANS recomenda que os reajustes sejam aplicados em datas distintas; a cumulação suspeita reforça a tese.",
    });
  }
  if (r.historicoAumentos.includes("sinistralidade-multipla")) {
    sin.push({
      tipo: "atencao",
      texto:
        "Reajustes 'técnicos' ou 'sinistralidade' aplicados sobre plano individual/familiar — possível prática ilegal. Em planos individuais/familiares, o reajuste por sinistralidade não tem amparo regulatório.",
    });
  }
  if (r.historicoAumentos.includes("fora-aniversario")) {
    sin.push({
      tipo: "atencao",
      texto:
        "Operadora aplicou reajuste fora do aniversário do plano — possível prática ilegal. O reajuste anual deve respeitar a data de aniversário do contrato.",
    });
  }

  // Tentativa administrativa
  if (r.tentativaAdministrativa === "liminar-descumprida") {
    sin.push({
      tipo: "positivo",
      texto:
        "Liminar/decisão favorável descumprida pela operadora — possível pleito de astreintes (multa diária) e medidas de coerção para garantir o cumprimento.",
    });
  } else if (r.tentativaAdministrativa === "mudou-plano") {
    sin.push({
      tipo: "atencao",
      texto:
        "Já mudou de plano — o direito à restituição dos valores pagos a maior nos últimos 5 anos permanece (Súmula 412/STJ), mas não há mais como pleitear redução para o futuro.",
    });
  } else if (r.tentativaAdministrativa === "recusou-revisao") {
    sin.push({
      tipo: "positivo",
      texto:
        "Tentativa administrativa documentada e recusa formal da operadora — prova robusta da resistência, pronta para ajuizamento.",
    });
  }

  return sin;
}

// Quantos dos 3 requisitos do Tema 952 estão indicialmente presentes na resposta.
// Heurística baseada apenas no que o usuário declara — análise definitiva exige o contrato.
function contarRequisitosAtendidos(r: RespostasReajuste): number {
  let count = 0;

  // Requisito 1 — previsão contratual clara, prévia e expressa.
  // Heurística: contratos posteriores a 1999 (Lei 9.656) costumam ter cláusula
  // de reajuste por faixa; assumido como atendido salvo contrato muito antigo.
  if (r.tempoContrato !== null && r.tempoContrato !== "mais-20") count++;

  // Requisito 2 — respeito aos limites da RN ANS 63/2003.
  // Heurística: reajustes acima de 40% numa única faixa frequentemente excedem
  // os parâmetros da RN 63; abaixo, presume-se conformidade indicial.
  const grausAlinhados: GrauReajuste[] = [
    "ate-15",
    "16-25",
    "26-40",
    "sem-reajuste-faixa",
  ];
  if (r.grauReajuste && grausAlinhados.includes(r.grauReajuste)) count++;

  // Requisito 3 — ausência de percentuais desarrazoados.
  // Atendido apenas quando o grau informado fica abaixo de 26%.
  const grausRazoaveis: GrauReajuste[] = [
    "ate-15",
    "16-25",
    "sem-reajuste-faixa",
  ];
  if (r.grauReajuste && grausRazoaveis.includes(r.grauReajuste)) count++;

  return count;
}

export { contarRequisitosAtendidos };

export function gerarDiagnosticoReajuste(
  r: RespostasReajuste
): DiagnosticoReajuste {
  if (
    !r.tipoPlano ||
    !r.faixaEtaria ||
    !r.mensalidade ||
    !r.grauReajuste ||
    !r.tempoContrato ||
    !r.tentativaAdministrativa
  ) {
    throw new Error(
      "Respostas incompletas — não é possível gerar diagnóstico."
    );
  }

  const pontosTipoPlano = pontuarTipoPlano(r.tipoPlano);
  const pontosIdade = pontuarIdade(r.faixaEtaria);
  const pontosGrau = pontuarGrau(r.grauReajuste);
  const pontosDocSituacao = pontuarDocSituacao(r);

  const pontosBrutos =
    pontosTipoPlano + pontosIdade + pontosGrau + pontosDocSituacao;
  const pontuacao = Math.max(0, Math.min(100, pontosBrutos));

  const nivel: NivelDiagnostico =
    pontuacao >= 70 ? "FORTE" : pontuacao >= 40 ? "MEDIO" : "FRACO";

  return {
    pontuacao,
    nivel,
    mensagemPrincipal: mensagemPorNivel(nivel),
    sinalizacoes: gerarSinalizacoes(r),
    requisitosAtendidos: contarRequisitosAtendidos(r),
    detalhes: {
      pontosTipoPlano,
      pontosIdade,
      pontosGrau,
      pontosDocSituacao,
      pontosBrutos,
    },
  };
}

