import { Loader2, Truck, Clock } from 'lucide-react';

interface TotalBarProps {
  selectedPlan?: { id: string; name: string; price: number };
  addressValid?: boolean;
  freight?: number | null;
  grandTotal?: number;
  loading?: boolean;
  freightMeta?: { provider: string; distanceKm: number; etaMin: number } | null;
  onContinue?: () => void;
}

export default function TotalBar({ 
  selectedPlan, 
  addressValid = false, 
  freight = null,
  grandTotal,
  loading = false,
  freightMeta = null,
  onContinue 
}: TotalBarProps) {
  const handleContinueClick = () => {
    if (addressValid && onContinue) {
      onContinue();
    }
  };

  const planPrice = selectedPlan?.price || 0;
  const finalTotal = grandTotal !== undefined ? grandTotal : (freight !== null ? planPrice + freight : planPrice);

  // Debug log - só logar quando há mudanças importantes
  if (freight !== null || freightMeta !== null || loading) {
    console.log('TotalBar state IMPORTANT:', {
      selectedPlan: selectedPlan?.name,
      planPrice,
      freight,
      grandTotal,
      finalTotal,
      freightMeta,
      loading,
      freightNotNull: freight !== null,
      freightMetaExists: freightMeta !== null
    });
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 md:sticky md:bottom-auto bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg md:shadow-none z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Resumo do plano */}
          <div className="flex-1">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-600 dark:text-gray-400 block">Plano:</span>
                <span className="font-semibold text-gray-900 dark:text-white" data-testid="text-selected-plan">
                  {selectedPlan ? selectedPlan.name : '—'}
                </span>
                {selectedPlan && (
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    R$ {selectedPlan.price.toFixed(2).replace('.', ',')}
                  </span>
                )}
              </div>
              
              <div>
                <span className="text-gray-600 dark:text-gray-400 block">Frete:</span>
                <div className="flex items-center gap-2">
                  {loading ? (
                    <div className="flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span className="text-xs">calculando...</span>
                    </div>
                  ) : freight !== null ? (
                    <span className="font-semibold text-gray-900 dark:text-white" data-testid="text-shipping">
                      R$ {freight.toFixed(2).replace('.', ',')}
                    </span>
                  ) : (
                    <span className="font-semibold text-gray-900 dark:text-white" data-testid="text-shipping">
                      —
                    </span>
                  )}
                </div>
                {/* Metadata do frete */}
                {freightMeta && !loading && (
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                      <Truck className="w-3 h-3" />
                      <span>{freightMeta.distanceKm.toFixed(1)}km</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                      <Clock className="w-3 h-3" />
                      <span>{freightMeta.etaMin}min</span>
                    </div>
                    <div className="text-xs text-blue-600 dark:text-blue-400">
                      {freightMeta.provider === 'uber_flash' ? 'Uber Flash' : 'Entrega Padrão'}
                    </div>
                  </div>
                )}
              </div>
              
              <div>
                <span className="text-gray-600 dark:text-gray-400 block">Total:</span>
                <span className="font-bold text-lg text-gray-900 dark:text-white" data-testid="text-total">
                  R$ {finalTotal.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>
          </div>

          {/* Botão de continuar */}
          <div className="md:ml-6 relative group">
            <button
              onClick={handleContinueClick}
              disabled={!selectedPlan || !addressValid || loading}
              aria-disabled={!selectedPlan || !addressValid || loading}
              className={`
                w-full md:w-auto px-8 py-3 rounded-lg font-semibold text-sm transition-all duration-200
                focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none
                flex items-center justify-center gap-2
                ${(!selectedPlan || !addressValid || loading)
                  ? 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl'
                }
              `}
              data-testid="button-continue-payment"
              title={
                loading
                  ? 'Calculando frete...'
                  : !selectedPlan 
                  ? 'Selecione um plano primeiro'
                  : !addressValid 
                  ? 'Preencha os dados de envio'
                  : freight !== null
                  ? 'Ir para pagamento'
                  : 'Calcular frete'
              }
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading 
                ? 'Calculando...'
                : !selectedPlan 
                ? 'Selecione um plano'
                : !addressValid 
                ? 'Preencha os dados de envio'
                : (freight !== null && freight !== undefined)
                ? 'Ir para pagamento'
                : 'Calcular frete'
              }
            </button>
            
            {/* Tooltip para estado desabilitado */}
            {(!selectedPlan || !addressValid || loading) && (
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-800 text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                {loading
                  ? 'Calculando frete...'
                  : !selectedPlan 
                  ? 'Selecione um plano primeiro'
                  : 'Preencha os dados de envio'
                }
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800 dark:border-t-gray-200"></div>
              </div>
            )}
          </div>
        </div>

        {/* Status visual */}
        <div className="mt-3 flex items-center gap-2">
          <div className="flex gap-1">
            <div className={`w-2 h-2 rounded-full transition-colors duration-200 ${
              selectedPlan ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
            }`}></div>
            <div className={`w-2 h-2 rounded-full transition-colors duration-200 ${
              addressValid ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
            }`}></div>
            <div className={`w-2 h-2 rounded-full transition-colors duration-200 ${
              freight !== null ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
            }`}></div>
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {selectedPlan && addressValid && freight !== null ? '3 de 3' : 
             selectedPlan && addressValid ? '2 de 3' : 
             selectedPlan ? '1 de 3' : '0 de 3'} etapas concluídas
          </span>
        </div>
      </div>
    </div>
  );
}