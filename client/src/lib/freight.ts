export interface FreightTable {
  base: number;      // Taxa base em R$
  perKm: number;     // Valor por km em R$
  minimo: number;    // Valor mínimo em R$
  taxaFixa: number;  // Taxa fixa adicional em R$
}

export interface FreightQuote {
  provider: 'uber_flash' | 'fallback';
  distanceKm: number;
  etaMin: number;
  price: number;
  currency: 'BRL';
}

/**
 * Calcula preço usando tabela de frete por distância
 * @param distanceKm Distância em quilômetros
 * @param table Tabela de preços
 * @returns Preço calculado em R$
 */
export function priceByTable(distanceKm: number, table: FreightTable): number {
  const calculatedPrice = table.base + (table.perKm * distanceKm) + table.taxaFixa;
  const finalPrice = Math.max(table.minimo, calculatedPrice);
  
  // Arredondar para 2 casas decimais
  return Math.round(finalPrice * 100) / 100;
}

/**
 * Estima tempo de entrega baseado na distância
 * @param distanceKm Distância em quilômetros
 * @returns Tempo estimado em minutos
 */
export function estimateDeliveryTime(distanceKm: number): number {
  // Estimativa: ~4 minutos por km + tempo base de 10 minutos
  const estimatedMinutes = (distanceKm * 4) + 10;
  return Math.max(10, Math.round(estimatedMinutes));
}

/**
 * Formata valor monetário para exibição
 * @param value Valor em reais
 * @returns String formatada (ex: "R$ 12,50")
 */
export function formatCurrency(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

/**
 * Validação de dados de frete
 */
export function isValidFreightQuote(quote: any): quote is FreightQuote {
  return (
    quote &&
    typeof quote.provider === 'string' &&
    ['uber_flash', 'fallback'].includes(quote.provider) &&
    typeof quote.distanceKm === 'number' &&
    typeof quote.etaMin === 'number' &&
    typeof quote.price === 'number' &&
    quote.currency === 'BRL' &&
    quote.distanceKm > 0 &&
    quote.etaMin > 0 &&
    quote.price > 0
  );
}

/**
 * Códigos de erro para cálculo de frete
 */
export const FreightErrorCodes = {
  OUT_OF_RADIUS: 'OUT_OF_RADIUS',
  UBER_DISABLED: 'UBER_DISABLED',
  GEOCODING_FAILED: 'GEOCODING_FAILED',
  ROUTE_CALCULATION_FAILED: 'ROUTE_CALCULATION_FAILED',
  UNAVAILABLE: 'UNAVAILABLE'
} as const;

export type FreightErrorCode = typeof FreightErrorCodes[keyof typeof FreightErrorCodes];

export interface FreightError {
  ok: false;
  code: FreightErrorCode;
  message: string;
}

export interface FreightSuccess {
  ok: true;
  provider: 'uber_flash' | 'fallback';
  distanceKm: number;
  etaMin: number;
  price: number;
  currency: 'BRL';
}

export type FreightResult = FreightSuccess | FreightError;