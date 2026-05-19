// ============================================================================
// CÁLCULO DE VALOR POTENCIAL — REAJUSTE POR FAIXA ETÁRIA PF
// Lei 9.656/1998 + Tema 952/STJ (REsp 1.568.244/RJ) + RN ANS 63/2003
// + Estatuto do Idoso (Lei 10.741/2003) + Súmula 412/STJ
// ============================================================================

import {
  BONIFICACAO_IDADE,
  GRAU_E_FATOR,
  MESES_PRESCRICAO,
  MESES_PROJECAO_FUTURA,
  PONTO_MEDIO_MENSALIDADE,
  type GrauAbuso,
  type RespostasReajuste,
} from "./types";

export interface ResultadoReajuste {
  mensalidadeAtual: number;
  fatorBase: number; // só o grau do reajuste informado
  fatorAplicado: number; // já com bonificação por idade
  bonificacaoIdade: number;
  grau: GrauAbuso;
  diferencaMensal: number;
  diferencaAnual: number;
  restituicao5Anos: number;
  economia5Anos: number;
  totalPotencial: number;
  mesesPrescricao: number; // 60 (Súmula 412/STJ)
  mesesProjecaoFutura: number; // 60
}

const RESULTADO_ZERO: ResultadoReajuste = {
  mensalidadeAtual: 0,
  fatorBase: 0,
  fatorAplicado: 0,
  bonificacaoIdade: 1,
  grau: "IRRELEVANTE",
  diferencaMensal: 0,
  diferencaAnual: 0,
  restituicao5Anos: 0,
  economia5Anos: 0,
  totalPotencial: 0,
  mesesPrescricao: MESES_PRESCRICAO,
  mesesProjecaoFutura: MESES_PROJECAO_FUTURA,
};

export function calcularDiferencaMensal(
  mensalidade: number,
  fator: number
): number {
  return mensalidade * fator;
}

export interface ValorPotencial {
  diferencaMensal: number;
  restituicao5Anos: number;
  economia5Anos: number;
  totalPotencial: number;
}

export function calcularValorPotencial(
  mensalidade: number,
  fator: number
): ValorPotencial {
  const diferencaMensal = calcularDiferencaMensal(mensalidade, fator);
  const restituicao5Anos = diferencaMensal * MESES_PRESCRICAO;
  const economia5Anos = diferencaMensal * MESES_PROJECAO_FUTURA;
  const totalPotencial = restituicao5Anos + economia5Anos;
  return { diferencaMensal, restituicao5Anos, economia5Anos, totalPotencial };
}

export function calcularResultadoReajuste(
  r: RespostasReajuste
): ResultadoReajuste {
  if (!r.mensalidade || !r.grauReajuste) return RESULTADO_ZERO;

  const mensalidadeAtual = PONTO_MEDIO_MENSALIDADE[r.mensalidade];
  const { grau, fator: fatorBase } = GRAU_E_FATOR[r.grauReajuste];
  const bonificacaoIdade = r.faixaEtaria
    ? BONIFICACAO_IDADE[r.faixaEtaria]
    : 1;
  const fatorAplicado = fatorBase * bonificacaoIdade;

  const { diferencaMensal, restituicao5Anos, economia5Anos, totalPotencial } =
    calcularValorPotencial(mensalidadeAtual, fatorAplicado);
  const diferencaAnual = diferencaMensal * 12;

  return {
    mensalidadeAtual,
    fatorBase,
    fatorAplicado,
    bonificacaoIdade,
    grau,
    diferencaMensal,
    diferencaAnual,
    restituicao5Anos,
    economia5Anos,
    totalPotencial,
    mesesPrescricao: MESES_PRESCRICAO,
    mesesProjecaoFutura: MESES_PROJECAO_FUTURA,
  };
}

export const formatBRL = (v: number): string =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
