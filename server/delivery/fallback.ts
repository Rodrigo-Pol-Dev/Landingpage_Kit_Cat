import type { Coordinates } from '../../client/src/lib/geo';
import { isWithinRadius } from '../../client/src/lib/geo';
import { priceByTable, estimateDeliveryTime, type FreightTable } from '../../client/src/lib/freight';

export interface FallbackQuoteRequest {
  origin: Coordinates;
  destination: Coordinates;
  table: FreightTable;
  maxRadiusKm: number;
}

export interface FallbackQuoteResponse {
  price: number;
  distanceKm: number;
  etaMin: number;
}

/**
 * Calcula distância usando fórmula de Haversine (linha reta aproximada)
 */
function calculateHaversineDistance(origin: Coordinates, destination: Coordinates): number {
  const R = 6371; // Raio da Terra em km
  const dLat = toRadians(destination.lat - origin.lat);
  const dLng = toRadians(destination.lng - origin.lng);
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRadians(origin.lat)) * Math.cos(toRadians(destination.lat)) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  // Aplicar fator de correção para simular distância de rota (aproximadamente 1.3x da linha reta)
  return Math.round(distance * 1.3 * 100) / 100;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calcula frete usando sistema fallback baseado em distância
 */
export async function quoteFallback(request: FallbackQuoteRequest): Promise<FallbackQuoteResponse> {
  try {
    // Calcular distância (usando Haversine como aproximação)
    const distanceKm = calculateHaversineDistance(request.origin, request.destination);

    // Verificar se está dentro do raio de entrega
    if (!isWithinRadius(distanceKm, request.maxRadiusKm)) {
      throw new Error('OUT_OF_RADIUS');
    }

    // Calcular preço usando tabela
    const price = priceByTable(distanceKm, request.table);

    // Estimar tempo de entrega
    const etaMin = estimateDeliveryTime(distanceKm);

    return {
      price,
      distanceKm,
      etaMin
    };

  } catch (error) {
    console.error('Erro no fallback de frete:', error);
    
    if (error instanceof Error && error.message === 'OUT_OF_RADIUS') {
      throw error;
    }
    
    throw new Error('Erro ao calcular rota de entrega');
  }
}

/**
 * Carrega configuração da tabela de preços das variáveis de ambiente
 */
export function getFreightTableFromEnv(): FreightTable {
  return {
    base: parseFloat(process.env.FRETE_BASE || '6.90'),
    perKm: parseFloat(process.env.FRETE_POR_KM || '2.20'),
    minimo: parseFloat(process.env.FRETE_MINIMO || '12.90'),
    taxaFixa: parseFloat(process.env.FRETE_TAXA_FIXA || '0.00')
  };
}

/**
 * Carrega coordenadas do armazém das variáveis de ambiente
 */
export function getWarehouseCoordinatesFromEnv(): Coordinates | null {
  const lat = process.env.WAREHOUSE_LAT;
  const lng = process.env.WAREHOUSE_LNG;

  if (!lat || !lng) {
    console.error('WAREHOUSE_LAT e WAREHOUSE_LNG devem estar configurados');
    return null;
  }

  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);

  if (isNaN(latitude) || isNaN(longitude)) {
    console.error('Coordenadas do armazém inválidas');
    return null;
  }

  return { lat: latitude, lng: longitude };
}

/**
 * Carrega raio máximo de entrega das variáveis de ambiente
 */
export function getDeliveryRadiusFromEnv(): number {
  const radius = process.env.DELIVERY_RADIUS_KM;
  
  if (!radius) {
    console.warn('DELIVERY_RADIUS_KM não configurado, usando 8km como padrão');
    return 8;
  }

  const radiusNum = parseFloat(radius);
  
  if (isNaN(radiusNum) || radiusNum <= 0) {
    console.warn('DELIVERY_RADIUS_KM inválido, usando 8km como padrão');
    return 8;
  }

  return radiusNum;
}