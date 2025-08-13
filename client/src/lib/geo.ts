import type { Address } from './address';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface RouteResponse {
  distanceKm: number;
  durationMin: number;
}

/**
 * Geocodifica um endereço brasileiro usando Nominatim (OpenStreetMap)
 * @param address Endereço completo
 * @returns Coordenadas lat/lng ou null se não encontrado
 */
export async function geocodeAddress(address: Address): Promise<Coordinates | null> {
  try {
    // Rate limit para respeitar o serviço gratuito
    await new Promise(resolve => setTimeout(resolve, 300));

    // Construir string de busca otimizada para Brasil
    const searchQuery = `${address.street}, ${address.number}, ${address.district}, ${address.city}, ${address.state}, Brasil`;
    
    const encodedQuery = encodeURIComponent(searchQuery);
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?q=${encodedQuery}&format=json&limit=1&countrycodes=br&addressdetails=1`;

    const response = await fetch(nominatimUrl, {
      headers: {
        'User-Agent': 'DigitalSolutions/1.0 (contact@example.com)' // Requerido pelo Nominatim
      }
    });

    if (!response.ok) {
      throw new Error(`Nominatim HTTP ${response.status}`);
    }

    const results = await response.json();

    if (!results || results.length === 0) {
      console.warn('Geocoding: endereço não encontrado', searchQuery);
      return null;
    }

    const result = results[0];
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);

    if (isNaN(lat) || isNaN(lng)) {
      console.warn('Geocoding: coordenadas inválidas', result);
      return null;
    }

    return { lat, lng };

  } catch (error) {
    console.error('Erro no geocoding:', error);
    return null;
  }
}

/**
 * Calcula distância por rota usando OpenRouteService
 * @param origin Coordenadas de origem
 * @param destination Coordenadas de destino
 * @returns Distância em km
 */
export async function routeDistanceKm(
  origin: Coordinates, 
  destination: Coordinates
): Promise<number> {
  try {
    const apiKey = import.meta.env.VITE_ORS_API_KEY;
    
    if (!apiKey) {
      console.warn('VITE_ORS_API_KEY não configurado, usando distância euclidiana');
      return calculateHaversineDistance(origin, destination);
    }

    // OpenRouteService espera lng,lat (não lat,lng)
    const startCoord = `${origin.lng},${origin.lat}`;
    const endCoord = `${destination.lng},${destination.lat}`;
    
    const orsUrl = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${apiKey}&start=${startCoord}&end=${endCoord}`;

    const response = await fetch(orsUrl);

    if (!response.ok) {
      console.warn(`OpenRouteService HTTP ${response.status}, usando fallback`);
      return calculateHaversineDistance(origin, destination);
    }

    const data = await response.json();

    if (!data.features || data.features.length === 0) {
      console.warn('Nenhuma rota encontrada, usando fallback');
      return calculateHaversineDistance(origin, destination);
    }

    const route = data.features[0];
    const distanceMeters = route.properties.segments[0].distance;
    const distanceKm = Math.round(distanceMeters / 10) / 100; // Arredondar para 2 casas decimais

    return distanceKm;

  } catch (error) {
    console.warn('Erro ao calcular rota, usando fallback:', error);
    // Fallback usando distância euclidiana aproximada
    return calculateHaversineDistance(origin, destination);
  }
}

/**
 * Verifica se a distância está dentro do raio permitido
 */
export function isWithinRadius(distanceKm: number, maxKm: number): boolean {
  return distanceKm <= maxKm;
}

/**
 * Fallback: calcula distância euclidiana usando fórmula de Haversine
 * @param origin Coordenadas de origem
 * @param destination Coordenadas de destino
 * @returns Distância aproximada em km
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
  
  return Math.round(distance * 100) / 100; // 2 casas decimais
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}