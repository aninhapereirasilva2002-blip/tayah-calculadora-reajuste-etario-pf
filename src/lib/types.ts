// ============================================================================
// SCHEMA REAJUSTE POR FAIXA ETÁRIA — PLANOS INDIVIDUAIS / FAMILIARES
// Lei 9.656/1998 + CDC + Estatuto do Idoso (Lei 10.741/2003)
// Tema 952/STJ (REsp 1.568.244/RJ) + RN ANS 63/2003 + Súmula 412/STJ
// ============================================================================

export type TipoPlano =
  | "individual"
  | "familiar"
  | "coletivo-adesao"
  | "coletivo-empresarial"
  | "nao-sei";

export type FaixaEtaria =
  | "ate-48"
  | "49-53"
  | "54-58"
  | "59-mais"
  | "60-mais-10anos";

export type Mensalidade =
  | "ate-500"
  | "501-1000"
  | "1001-2000"
  | "2001-3500"
  | "3501-6000"
  | "6001-10000"
  | "acima-10000";

export type GrauReajuste =
  | "ate-15"
  | "16-25"
  | "26-40"
  | "41-60"
  | "61-100"
  | "acima-100"
  | "muito-alto-nao-lembra"
  | "sem-reajuste-faixa";

export type TempoContrato =
  | "menos-2"
  | "2-5"
  | "5-10"
  | "10-20"
  | "mais-20"
  | "herdado";

export type HistoricoAumento =
  | "unica-faixa"
  | "faixa-mais-anual"
  | "sinistralidade-multipla"
  | "fora-aniversario"
  | "progressivo-esperado"
  | "sem-aumento-grande";

export type TentativaAdministrativa =
  | "recusou-revisao"
  | "desconto-parcial"
  | "direto-justica"
  | "entender-direitos"
  | "liminar-descumprida"
  | "mudou-plano";

export interface RespostasReajuste {
  tipoPlano: TipoPlano | null;
  faixaEtaria: FaixaEtaria | null;
  mensalidade: Mensalidade | null;
  grauReajuste: GrauReajuste | null;
  tempoContrato: TempoContrato | null;
  historicoAumentos: HistoricoAumento[];
  tentativaAdministrativa: TentativaAdministrativa | null;
}

export const RESPOSTAS_REAJUSTE_VAZIAS: RespostasReajuste = {
  tipoPlano: null,
  faixaEtaria: null,
  mensalidade: null,
  grauReajuste: null,
  tempoContrato: null,
  historicoAumentos: [],
  tentativaAdministrativa: null,
};

export const STORAGE_KEY_REAJUSTE = "tayah:reajuste-pf:respostas";

// ============================================================================
// CONSTANTES DE CÁLCULO
// ============================================================================

export const PONTO_MEDIO_MENSALIDADE: Record<Mensalidade, number> = {
  "ate-500": 380,
  "501-1000": 750,
  "1001-2000": 1_500,
  "2001-3500": 2_700,
  "3501-6000": 4_700,
  "6001-10000": 8_000,
  "acima-10000": 13_000,
};

export type GrauAbuso =
  | "IRRELEVANTE"
  | "BAIXO"
  | "MEDIO"
  | "ALTO"
  | "MUITO_ALTO"
  | "EXTREMO"
  | "SEM_REAJUSTE";

export const GRAU_E_FATOR: Record<
  GrauReajuste,
  { grau: GrauAbuso; fator: number }
> = {
  "ate-15": { grau: "IRRELEVANTE", fator: 0 },
  "16-25": { grau: "BAIXO", fator: 0.08 },
  "26-40": { grau: "MEDIO", fator: 0.2 },
  "41-60": { grau: "ALTO", fator: 0.3 },
  "61-100": { grau: "MUITO_ALTO", fator: 0.4 },
  "acima-100": { grau: "EXTREMO", fator: 0.5 },
  "muito-alto-nao-lembra": { grau: "ALTO", fator: 0.3 },
  "sem-reajuste-faixa": { grau: "SEM_REAJUSTE", fator: 0 },
};

// Bonificação por idade do beneficiário (aplicada sobre o fator base)
export const BONIFICACAO_IDADE: Record<FaixaEtaria, number> = {
  "ate-48": 1.0,
  "49-53": 1.0,
  "54-58": 1.05,
  "59-mais": 1.15,
  "60-mais-10anos": 1.25,
};

export const MESES_PRESCRICAO = 60; // Súmula 412/STJ — prescrição quinquenal
export const MESES_PROJECAO_FUTURA = 60; // economia projetada 5 anos à frente

// ============================================================================
// LABELS
// ============================================================================

export const LABEL_TIPO_PLANO: Record<TipoPlano, string> = {
  individual: "Plano individual (eu sou o titular)",
  familiar: "Plano familiar (eu sou titular com dependentes)",
  "coletivo-adesao":
    "Plano coletivo por adesão (via associação/sindicato)",
  "coletivo-empresarial":
    "Plano coletivo empresarial (empresa contratou)",
  "nao-sei": "Não sei",
};

export const LABEL_FAIXA_ETARIA: Record<FaixaEtaria, string> = {
  "ate-48": "Até 48 anos",
  "49-53": "49 a 53 anos (faixa 8 da ANS)",
  "54-58": "54 a 58 anos (faixa 9 da ANS)",
  "59-mais":
    "59 anos ou mais (última faixa — mais sensível juridicamente)",
  "60-mais-10anos":
    "60 anos ou mais E tenho o plano há mais de 10 anos (proteção máxima)",
};

export const LABEL_MENSALIDADE: Record<Mensalidade, string> = {
  "ate-500": "Até R$ 500",
  "501-1000": "R$ 501 a R$ 1.000",
  "1001-2000": "R$ 1.001 a R$ 2.000",
  "2001-3500": "R$ 2.001 a R$ 3.500",
  "3501-6000": "R$ 3.501 a R$ 6.000",
  "6001-10000": "R$ 6.001 a R$ 10.000",
  "acima-10000": "Acima de R$ 10.000",
};

export const LABEL_GRAU_REAJUSTE: Record<GrauReajuste, string> = {
  "ate-15": "Até 15% (reajuste pequeno)",
  "16-25": "16% a 25% (reajuste moderado)",
  "26-40": "26% a 40% (reajuste alto)",
  "41-60": "41% a 60% (reajuste muito alto)",
  "61-100": "61% a 100% (reajuste extremo)",
  "acima-100": "Acima de 100% (mais que dobrou)",
  "muito-alto-nao-lembra":
    "Não lembro exatamente, mas foi MUITO ALTO",
  "sem-reajuste-faixa":
    "Nunca houve reajuste por faixa etária (só anual da ANS)",
};

export const LABEL_TEMPO_CONTRATO: Record<TempoContrato, string> = {
  "menos-2": "Menos de 2 anos",
  "2-5": "2 a 5 anos",
  "5-10": "5 a 10 anos",
  "10-20": "10 a 20 anos",
  "mais-20": "Mais de 20 anos",
  herdado:
    "Plano herdado de pais/cônjuge (assumi recentemente)",
};

export const LABEL_HISTORICO_AUMENTO: Record<HistoricoAumento, string> = {
  "unica-faixa": "Sim, em uma única vez (mudança de faixa)",
  "faixa-mais-anual":
    "Sim, somando reajuste anual + faixa etária no mesmo ano",
  "sinistralidade-multipla":
    "Sim, mais de uma vez por reajustes 'técnicos' ou 'sinistralidade'",
  "fora-aniversario":
    "Operadora reajustou de modo inesperado fora do aniversário do plano",
  "progressivo-esperado":
    "Aumentou progressivamente mas dentro do esperado",
  "sem-aumento-grande": "Não percebi grande aumento",
};

export const LABEL_TENTATIVA_ADMIN: Record<TentativaAdministrativa, string> = {
  "recusou-revisao": "Sim, e a operadora se recusou a rever",
  "desconto-parcial":
    "Sim, conseguiu desconto parcial (mas ainda acha abusivo)",
  "direto-justica":
    "Não tentei ainda, quero ir direto à justiça",
  "entender-direitos":
    "Não tentei, mas quero entender meus direitos antes",
  "liminar-descumprida":
    "Tenho liminar/decisão favorável e plano descumpre",
  "mudou-plano":
    "Já mudei de plano, mas quero recuperar valores pagos",
};
