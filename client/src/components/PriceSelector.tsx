interface Plan {
  id: 'basico' | 'plus' | 'pro';
  name: string;
  price: number;
}

interface PriceSelectorProps {
  onSelect: (plan: Plan) => void;
  selectedPlan?: Plan;
}

export default function PriceSelector({ onSelect, selectedPlan }: PriceSelectorProps) {
  const plans: Plan[] = [
    {
      id: 'basico',
      name: 'Básico',
      price: 29.90
    },
    {
      id: 'plus',
      name: 'Plus',
      price: 59.90
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 99.90
    }
  ];

  const handlePlanSelect = (plan: Plan) => {
    onSelect(plan);
  };

  const handleKeyDown = (event: React.KeyboardEvent, plan: Plan) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handlePlanSelect(plan);
    }
  };

  return (
    <section className="py-16 bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Escolha Seu Plano
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Selecione o plano ideal para suas necessidades
          </p>
        </div>

        <div className="flex flex-col md:grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {plans.map((plan) => {
            const isSelected = selectedPlan?.id === plan.id;
            const isPlus = plan.id === 'plus';
            
            return (
              <div
                key={plan.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                className={`
                  rounded-2xl shadow-lg p-6 transition-all duration-200 cursor-pointer
                  hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none
                  ${isSelected 
                    ? 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500' 
                    : 'bg-white dark:bg-gray-800 border-2 border-transparent hover:border-gray-200 dark:hover:border-gray-700'
                  }
                  ${isPlus ? 'ring-2 ring-blue-500 scale-105' : ''}
                `}
                onClick={() => handlePlanSelect(plan)}
                onKeyDown={(e) => handleKeyDown(e, plan)}
                data-testid={`card-plan-${plan.id}`}
              >
                {isPlus && (
                  <div className="bg-blue-500 text-white text-xs font-bold py-1 px-3 rounded-full inline-block mb-4">
                    MAIS POPULAR
                  </div>
                )}

                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    {plan.name}
                  </h3>
                  
                  <div className="mb-6">
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">
                      R$ {plan.price.toFixed(2).replace('.', ',')}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400 text-sm">
                      /mês
                    </span>
                  </div>

                  <div className="space-y-3 mb-6">
                    {plan.id === 'basico' && (
                      <>
                        <div className="flex items-center justify-center gap-2">
                          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm text-gray-600 dark:text-gray-400">Até 5 produtos</span>
                        </div>
                        <div className="flex items-center justify-center gap-2">
                          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm text-gray-600 dark:text-gray-400">Suporte básico</span>
                        </div>
                      </>
                    )}
                    
                    {plan.id === 'plus' && (
                      <>
                        <div className="flex items-center justify-center gap-2">
                          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm text-gray-600 dark:text-gray-400">Até 50 produtos</span>
                        </div>
                        <div className="flex items-center justify-center gap-2">
                          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm text-gray-600 dark:text-gray-400">Suporte prioritário</span>
                        </div>
                        <div className="flex items-center justify-center gap-2">
                          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm text-gray-600 dark:text-gray-400">Analytics avançado</span>
                        </div>
                      </>
                    )}
                    
                    {plan.id === 'pro' && (
                      <>
                        <div className="flex items-center justify-center gap-2">
                          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm text-gray-600 dark:text-gray-400">Produtos ilimitados</span>
                        </div>
                        <div className="flex items-center justify-center gap-2">
                          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm text-gray-600 dark:text-gray-400">Suporte VIP 24/7</span>
                        </div>
                        <div className="flex items-center justify-center gap-2">
                          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm text-gray-600 dark:text-gray-400">API personalizada</span>
                        </div>
                      </>
                    )}
                  </div>

                  {isSelected && (
                    <div className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Selecionado
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export type { Plan };