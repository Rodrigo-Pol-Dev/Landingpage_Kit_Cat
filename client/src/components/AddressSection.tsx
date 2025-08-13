import { forwardRef } from 'react';
import type { Plan } from './PriceSelector';

interface AddressSectionProps {
  selectedPlan?: Plan;
}

const AddressSection = forwardRef<HTMLDivElement, AddressSectionProps>(
  ({ selectedPlan }, ref) => {
    if (!selectedPlan) return null;

    return (
      <section 
        ref={ref}
        className="py-16 bg-white dark:bg-gray-800 transition-all duration-500 ease-in-out transform"
        data-testid="address-section"
      >
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4">
                Informações de Entrega
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Plano selecionado: <span className="font-semibold text-blue-600 dark:text-blue-400">{selectedPlan.name}</span>
              </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 rounded-2xl p-8 text-center">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Formulário de Endereço
              </h3>
              
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Formulário de endereço entra aqui (etapa 3)
              </p>

              {/* etapa 3: inserir formulário de endereço */}
              <div className="text-sm text-gray-500 dark:text-gray-400 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <svg className="w-4 h-4 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <span className="font-medium">Próxima etapa</span>
                </div>
                <p>
                  Campos para CEP, endereço, número, complemento e cidade serão implementados na etapa 3.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
);

AddressSection.displayName = 'AddressSection';

export default AddressSection;