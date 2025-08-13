import type { Address } from '../../client/src/lib/address';
import type { FreightResult } from '../../client/src/lib/freight';
import { geocodeAddress } from '../../client/src/lib/geo';
import { quoteUberFlash, isUberConfigured } from './uberFlash';
import { 
  quoteFallback, 
  getFreightTableFromEnv, 
  getWarehouseCoordinatesFromEnv,
  getDeliveryRadiusFromEnv 
} from './fallback';

/**
 * Função principal para cotação de entrega
 * Tenta Uber Flash primeiro, depois usa fallback baseado em distância
 */
export async function quoteDelivery(address: Address): Promise<FreightResult> {
  try {
    // 1. Geocodificar endereço de destino
    const destination = await geocodeAddress(address);
    
    if (!destination) {
      return {
        ok: false,
        code: 'GEOCODING_FAILED',
        message: 'Não foi possível localizar o endereço informado'
      };
    }

    // 2. Obter coordenadas do armazém (origem)
    const origin = getWarehouseCoordinatesFromEnv();
    
    if (!origin) {
      return {
        ok: false,
        code: 'UNAVAILABLE',
        message: 'Configuração de origem não encontrada'
      };
    }

    // 3. Tentar Uber Flash se configurado
    if (isUberConfigured()) {
      try {
        const uberQuote = await quoteUberFlash({ origin, destination });
        
        return {
          ok: true,
          provider: 'uber_flash',
          distanceKm: uberQuote.distanceKm,
          etaMin: uberQuote.etaMin,
          price: uberQuote.price,
          currency: 'BRL'
        };
        
      } catch (error) {
        console.warn('Uber Flash falhou, usando fallback:', error);
        // Continua para o fallback
      }
    }

    // 4. Usar sistema fallback
    const freightTable = getFreightTableFromEnv();
    const maxRadiusKm = getDeliveryRadiusFromEnv();

    try {
      const fallbackQuote = await quoteFallback({
        origin,
        destination,
        table: freightTable,
        maxRadiusKm
      });

      return {
        ok: true,
        provider: 'fallback',
        distanceKm: fallbackQuote.distanceKm,
        etaMin: fallbackQuote.etaMin,
        price: fallbackQuote.price,
        currency: 'BRL'
      };

    } catch (error) {
      console.error('Fallback de frete falhou:', error);

      if (error instanceof Error && error.message === 'OUT_OF_RADIUS') {
        return {
          ok: false,
          code: 'OUT_OF_RADIUS',
          message: `Endereço fora da área de entrega de ${maxRadiusKm} km`
        };
      }

      return {
        ok: false,
        code: 'ROUTE_CALCULATION_FAILED',
        message: 'Não foi possível calcular a rota de entrega'
      };
    }

  } catch (error) {
    console.error('Erro geral na cotação de entrega:', error);
    
    return {
      ok: false,
      code: 'UNAVAILABLE',
      message: 'Serviço de entrega temporariamente indisponível'
    };
  }
}

/**
 * Valida se o serviço de entrega está funcionando
 * Útil para health checks
 */
export function isDeliveryServiceHealthy(): boolean {
  const origin = getWarehouseCoordinatesFromEnv();
  return !!origin;
}

/**
 * Obter informações do provedor ativo
 */
export function getActiveProvider(): string {
  if (isUberConfigured()) {
    return 'uber_flash';
  }
  return 'fallback';
}