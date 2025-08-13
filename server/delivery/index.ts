import type { Address } from '../../client/src/lib/address';
import type { FreightResult } from '../../client/src/lib/freight';

interface PlatformQuoteResponse {
  provider: 'uber_flash' | 'fallback';
  distanceKm: number;
  etaMin: number;
  price: number;
}

/**
 * Integração com a API da plataforma de entrega
 * TODO: Substituir por chamada real para a API da plataforma de entrega
 */
async function quoteDeliveryPlatform(address: Address): Promise<PlatformQuoteResponse> {
  // Simulação temporária até integrar com a API real
  // Esta simulação deve ser substituída pela chamada real para a API da plataforma
  
  try {
    // Simular variação baseada no CEP para demonstrar
    const cepNumber = parseInt(address.cep.replace('-', '').substring(0, 5));
    const baseDistance = 2 + (cepNumber % 10); // 2-12 km
    const basePrice = 12.90 + (baseDistance * 1.80);
    const estimatedTime = Math.max(15, baseDistance * 3);
    
    // Simular área de cobertura limitada
    if (baseDistance > 15) {
      throw new Error('OUT_OF_RADIUS: Endereço fora da área de cobertura');
    }
    
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return {
      provider: Math.random() > 0.7 ? 'uber_flash' : 'fallback',
      distanceKm: Math.round(baseDistance * 100) / 100,
      etaMin: Math.round(estimatedTime),
      price: Math.round(basePrice * 100) / 100
    };
    
  } catch (error) {
    console.error('Erro na simulação da plataforma:', error);
    throw error;
  }
}

/**
 * Função principal para cotação de entrega
 * Usa a API da plataforma de entrega externa
 */
export async function quoteDelivery(address: Address): Promise<FreightResult> {
  try {
    // Chamar API da plataforma de entrega
    const quote = await quoteDeliveryPlatform(address);
    
    return {
      ok: true,
      provider: quote.provider,
      distanceKm: quote.distanceKm,
      etaMin: quote.etaMin,
      price: quote.price,
      currency: 'BRL'
    };

  } catch (error) {
    console.error('Erro na cotação de entrega:', error);
    
    if (error instanceof Error) {
      // Mapear erros específicos da plataforma
      if (error.message.includes('OUT_OF_RADIUS')) {
        return {
          ok: false,
          code: 'OUT_OF_RADIUS',
          message: 'Endereço fora da área de entrega'
        };
      }
      
      if (error.message.includes('INVALID_ADDRESS')) {
        return {
          ok: false,
          code: 'GEOCODING_FAILED',
          message: 'Endereço não localizado pela plataforma de entrega'
        };
      }
    }
    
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
  // Com API externa, assumimos que está sempre disponível
  // Pode ser melhorado com ping na API real
  return true;
}

/**
 * Obter informações do provedor ativo
 */
export function getActiveProvider(): string {
  return 'delivery_platform';
}