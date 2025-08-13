import type { Plan } from './PriceSelector';

interface TotalBarProps {
  selectedPlan?: Plan;
  hasAddress?: boolean;
}

export default function TotalBar({ selectedPlan, hasAddress = false }: TotalBarProps) {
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
              </div>
              
              <div>
                <span className="text-gray-600 dark:text-gray-400 block">Frete:</span>
                <span className="font-semibold text-gray-900 dark:text-white" data-testid="text-shipping">
                  {/* etapa 4: integrar frete */}
                  —
                </span>
              </div>
              
              <div>
                <span className="text-gray-600 dark:text-gray-400 block">Total:</span>
                <span className="font-bold text-lg text-gray-900 dark:text-white" data-testid="text-total">
                  {selectedPlan ? `R$ ${selectedPlan.price.toFixed(2).replace('.', ',')}` : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Botão de continuar */}
          <div className="md:ml-6">
            <button
              disabled={!selectedPlan || !hasAddress}
              aria-disabled={!selectedPlan || !hasAddress}
              className={`
                w-full md:w-auto px-8 py-3 rounded-lg font-semibold text-sm transition-all duration-200
                focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none
                ${(!selectedPlan || !hasAddress)
                  ? 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl'
                }
              `}
              data-testid="button-continue-payment"
            >
              {!selectedPlan 
                ? 'Selecione um plano'
                : !hasAddress 
                ? 'Preencha o endereço'
                : 'Continuar para pagamento'
              }
            </button>
          </div>
        </div>

        {/* Status visual */}
        <div className="mt-3 flex items-center gap-2">
          <div className="flex gap-1">
            <div className={`w-2 h-2 rounded-full transition-colors duration-200 ${
              selectedPlan ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
            }`}></div>
            <div className={`w-2 h-2 rounded-full transition-colors duration-200 ${
              hasAddress ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
            }`}></div>
            <div className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {selectedPlan && hasAddress ? '2 de 3' : selectedPlan ? '1 de 3' : '0 de 3'} etapas concluídas
          </span>
        </div>
      </div>
    </div>
  );
}