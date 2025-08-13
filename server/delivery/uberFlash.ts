import type { Coordinates } from '../../client/src/lib/geo';

export interface UberCredentials {
  clientId: string;
  clientSecret: string;
  scope: string;
  baseUrl: string;
  merchantId: string;
}

export interface UberQuoteRequest {
  origin: Coordinates;
  destination: Coordinates;
}

export interface UberQuoteResponse {
  price: number;
  distanceKm: number;
  etaMin: number;
}

/**
 * Obtém token de acesso OAuth do Uber
 */
async function getUberToken(credentials: UberCredentials): Promise<string> {
  const tokenUrl = `${credentials.baseUrl}/oauth/v2/token`;
  
  const params = new URLSearchParams({
    client_id: credentials.clientId,
    client_secret: credentials.clientSecret,
    grant_type: 'client_credentials',
    scope: credentials.scope
  });

  const response = await fetch(tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: params
  });

  if (!response.ok) {
    throw new Error(`Uber OAuth failed: ${response.status}`);
  }

  const data = await response.json();
  
  if (!data.access_token) {
    throw new Error('Token de acesso não recebido do Uber');
  }

  return data.access_token;
}

/**
 * Solicita cotação de frete do Uber Flash/Direct
 */
export async function quoteUberFlash(request: UberQuoteRequest): Promise<UberQuoteResponse> {
  // Verificar se as credenciais estão disponíveis
  const credentials: UberCredentials = {
    clientId: process.env.UBER_CLIENT_ID || '',
    clientSecret: process.env.UBER_CLIENT_SECRET || '',
    scope: process.env.UBER_SCOPE || 'direct.bearer',
    baseUrl: process.env.UBER_BASE_URL || 'https://api.uber.com',
    merchantId: process.env.UBER_MERCHANT_ID || ''
  };

  if (!credentials.clientId || !credentials.clientSecret || !credentials.merchantId) {
    throw new Error('UBER_DISABLED');
  }

  try {
    const accessToken = await getUberToken(credentials);

    // Endpoint para cotação do Uber Direct
    const quoteUrl = `${credentials.baseUrl}/v1/customers/${credentials.merchantId}/delivery_quotes`;
    
    const quotePayload = {
      pickup_address: {
        latitude: request.origin.lat,
        longitude: request.origin.lng
      },
      dropoff_address: {
        latitude: request.destination.lat,
        longitude: request.destination.lng
      },
      // Configurações básicas do delivery
      manifest: {
        total_value: 0 // Valor será definido posteriormente
      }
    };

    const response = await fetch(quoteUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(quotePayload)
    });

    if (!response.ok) {
      throw new Error(`Uber API error: ${response.status}`);
    }

    const quoteData = await response.json();

    // Processar resposta do Uber (ajustar conforme API real)
    if (!quoteData || !quoteData.quotes || quoteData.quotes.length === 0) {
      throw new Error('Nenhuma cotação disponível do Uber');
    }

    const quote = quoteData.quotes[0];
    
    return {
      price: quote.fee / 100, // Assumindo que vem em centavos
      distanceKm: (quote.distance || 0) / 1000, // Convertendo metros para km
      etaMin: Math.round((quote.duration || 600) / 60) // Convertendo segundos para minutos
    };

  } catch (error) {
    console.error('Erro na cotação Uber Flash:', error);
    
    if (error instanceof Error && error.message === 'UBER_DISABLED') {
      throw error;
    }
    
    // Outros erros da API do Uber
    throw new Error('Uber Flash temporariamente indisponível');
  }
}

/**
 * Verifica se as credenciais do Uber estão configuradas
 */
export function isUberConfigured(): boolean {
  return !!(
    process.env.UBER_CLIENT_ID && 
    process.env.UBER_CLIENT_SECRET && 
    process.env.UBER_MERCHANT_ID
  );
}

/**
 * Valida se a área está coberta pelo Uber Flash
 * Por enquanto, retorna true - implementar validação geográfica se necessário
 */
export function isUberServiceArea(coordinates: Coordinates): boolean {
  // TODO: Implementar validação de área de serviço baseada nas coordenadas
  // Por enquanto, assumir que está disponível em todas as áreas
  return true;
}