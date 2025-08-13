import { forwardRef, useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { addressSchema, brStates, stateNames, fetchAddressByCEP, type Address } from '@/lib/address';
import { maskCEP, maskPhoneBR } from '@/lib/masks';
import { MapPin, Search, Check, AlertCircle } from 'lucide-react';

interface AddressSectionProps {
  visible: boolean;
  onValidChange?: (isValid: boolean, data?: Address) => void;
  defaultValues?: Partial<Address>;
}

const AddressSection = forwardRef<HTMLDivElement, AddressSectionProps>(
  ({ visible, onValidChange, defaultValues }, ref) => {
    const [formData, setFormData] = useState<Partial<Address>>({
      name: '',
      phone: '',
      email: '',
      cep: '',
      street: '',
      number: '',
      complement: '',
      district: '',
      city: '',
      state: 'SP' as const,
      reference: '',
      ...defaultValues
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [cepStatus, setCepStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [cepMessage, setCepMessage] = useState('');

    // Carregar dados do localStorage na inicialização
    useEffect(() => {
      const savedData = localStorage.getItem('lp_address_draft');
      if (savedData) {
        try {
          const parsed = JSON.parse(savedData);
          setFormData(prev => ({ ...prev, ...parsed }));
        } catch (error) {
          console.warn('Erro ao carregar endereço salvo:', error);
        }
      }
    }, []);

    // Salvar no localStorage e validar com debounce
    useEffect(() => {
      const timeoutId = setTimeout(() => {
        // Salvar no localStorage
        localStorage.setItem('lp_address_draft', JSON.stringify(formData));

        // Validar com Zod
        const result = addressSchema.safeParse(formData);
        
        if (result.success) {
          setErrors({});
          onValidChange?.(true, result.data);
        } else {
          const newErrors: Record<string, string> = {};
          result.error.errors.forEach(error => {
            if (error.path[0]) {
              newErrors[error.path[0] as string] = error.message;
            }
          });
          setErrors(newErrors);
          onValidChange?.(false);
        }
      }, 150);

      return () => clearTimeout(timeoutId);
    }, [formData, onValidChange]);

    const handleInputChange = (field: keyof Address, value: string) => {
      let processedValue = value;

      // Aplicar máscaras conforme o campo
      if (field === 'cep') {
        processedValue = maskCEP(value);
      } else if (field === 'phone') {
        processedValue = maskPhoneBR(value);
      }

      setFormData(prev => ({
        ...prev,
        [field]: processedValue
      }));

      // Limpar erro do campo quando usuário começar a digitar
      if (errors[field]) {
        setErrors(prev => ({
          ...prev,
          [field]: ''
        }));
      }
    };

    const handleCEPLookup = useCallback(async () => {
      const cep = formData.cep;
      if (!cep || cep.length < 9) return;

      setCepStatus('loading');
      setCepMessage('Buscando endereço...');

      try {
        const addressData = await fetchAddressByCEP(cep);
        
        if (addressData) {
          setFormData(prev => ({
            ...prev,
            street: addressData.logradouro || prev.street,
            district: addressData.bairro || prev.district,
            city: addressData.localidade || prev.city,
            state: (addressData.uf as typeof brStates[number]) || prev.state
          }));
          
          setCepStatus('success');
          setCepMessage('Endereço encontrado!');
          
          setTimeout(() => {
            setCepStatus('idle');
            setCepMessage('');
          }, 2000);
        } else {
          setCepStatus('error');
          setCepMessage('CEP não encontrado');
          
          setTimeout(() => {
            setCepStatus('idle');
            setCepMessage('');
          }, 3000);
        }
      } catch (error) {
        setCepStatus('error');
        setCepMessage('Erro ao buscar CEP');
        
        setTimeout(() => {
          setCepStatus('idle');
          setCepMessage('');
        }, 3000);
      }
    }, [formData.cep]);

    // Auto buscar CEP quando atingir 9 caracteres
    useEffect(() => {
      if (formData.cep && formData.cep.length === 9 && cepStatus === 'idle') {
        handleCEPLookup();
      }
    }, [formData.cep, cepStatus, handleCEPLookup]);

    if (!visible) return null;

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
                Preencha seus dados para calcularmos o frete
              </p>
            </div>

            <form className="bg-gray-50 dark:bg-gray-700 rounded-2xl p-6 md:p-8 space-y-6">
              {/* Nome completo */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nome completo *
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                    errors.name 
                      ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20' 
                      : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                  } text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                  placeholder="Seu nome completo"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  data-testid="input-name"
                />
                {errors.name && (
                  <p id="name-error" className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Telefone e Email em linha */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Telefone *
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    value={formData.phone || ''}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                      errors.phone 
                        ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20' 
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                    } text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                    placeholder="(11) 99999-9999"
                    aria-invalid={!!errors.phone}
                    aria-describedby={errors.phone ? "phone-error" : undefined}
                    data-testid="input-phone"
                  />
                  {errors.phone && (
                    <p id="phone-error" className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    E-mail (opcional)
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={formData.email || ''}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                      errors.email 
                        ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20' 
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                    } text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                    placeholder="seu@email.com"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    data-testid="input-email"
                  />
                  {errors.email && (
                    <p id="email-error" className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              {/* CEP com busca */}
              <div>
                <label htmlFor="cep" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  CEP *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    id="cep"
                    value={formData.cep || ''}
                    onChange={(e) => handleInputChange('cep', e.target.value)}
                    className={`flex-1 px-4 py-3 rounded-lg border transition-colors ${
                      errors.cep 
                        ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20' 
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                    } text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                    placeholder="00000-000"
                    maxLength={9}
                    aria-invalid={!!errors.cep}
                    aria-describedby={errors.cep ? "cep-error" : cepMessage ? "cep-message" : undefined}
                    data-testid="input-cep"
                  />
                  <Button
                    type="button"
                    onClick={handleCEPLookup}
                    disabled={!formData.cep || formData.cep.length < 9 || cepStatus === 'loading'}
                    className="px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center gap-2"
                    data-testid="button-search-cep"
                  >
                    {cepStatus === 'loading' ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Search className="w-4 h-4" />
                    )}
                    Buscar
                  </Button>
                </div>
                
                {/* Mensagens de status do CEP */}
                {cepMessage && (
                  <div 
                    id="cep-message"
                    className={`mt-2 text-sm flex items-center gap-1 ${
                      cepStatus === 'success' ? 'text-green-600 dark:text-green-400' :
                      cepStatus === 'error' ? 'text-red-600 dark:text-red-400' :
                      'text-blue-600 dark:text-blue-400'
                    }`}
                    aria-live="polite"
                  >
                    {cepStatus === 'success' && <Check className="w-4 h-4" />}
                    {cepStatus === 'error' && <AlertCircle className="w-4 h-4" />}
                    {cepStatus === 'loading' && <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
                    {cepMessage}
                  </div>
                )}

                {errors.cep && (
                  <p id="cep-error" className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.cep}
                  </p>
                )}
              </div>

              {/* Endereço */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label htmlFor="street" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Rua *
                  </label>
                  <input
                    type="text"
                    id="street"
                    value={formData.street || ''}
                    onChange={(e) => handleInputChange('street', e.target.value)}
                    className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                      errors.street 
                        ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20' 
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                    } text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                    placeholder="Nome da rua"
                    aria-invalid={!!errors.street}
                    aria-describedby={errors.street ? "street-error" : undefined}
                    data-testid="input-street"
                  />
                  {errors.street && (
                    <p id="street-error" className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.street}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="number" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Número *
                  </label>
                  <input
                    type="text"
                    id="number"
                    value={formData.number || ''}
                    onChange={(e) => handleInputChange('number', e.target.value)}
                    className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                      errors.number 
                        ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20' 
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                    } text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                    placeholder="123"
                    aria-invalid={!!errors.number}
                    aria-describedby={errors.number ? "number-error" : undefined}
                    data-testid="input-number"
                  />
                  {errors.number && (
                    <p id="number-error" className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.number}
                    </p>
                  )}
                </div>
              </div>

              {/* Complemento */}
              <div>
                <label htmlFor="complement" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Complemento (opcional)
                </label>
                <input
                  type="text"
                  id="complement"
                  value={formData.complement || ''}
                  onChange={(e) => handleInputChange('complement', e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Apt, bloco, etc."
                  data-testid="input-complement"
                />
              </div>

              {/* Bairro, Cidade e Estado */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="district" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Bairro *
                  </label>
                  <input
                    type="text"
                    id="district"
                    value={formData.district || ''}
                    onChange={(e) => handleInputChange('district', e.target.value)}
                    className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                      errors.district 
                        ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20' 
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                    } text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                    placeholder="Nome do bairro"
                    aria-invalid={!!errors.district}
                    aria-describedby={errors.district ? "district-error" : undefined}
                    data-testid="input-district"
                  />
                  {errors.district && (
                    <p id="district-error" className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.district}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Cidade *
                  </label>
                  <input
                    type="text"
                    id="city"
                    value={formData.city || ''}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                      errors.city 
                        ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20' 
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                    } text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                    placeholder="Nome da cidade"
                    aria-invalid={!!errors.city}
                    aria-describedby={errors.city ? "city-error" : undefined}
                    data-testid="input-city"
                  />
                  {errors.city && (
                    <p id="city-error" className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="state" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Estado *
                  </label>
                  <select
                    id="state"
                    value={formData.state || 'SP'}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                    className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                      errors.state 
                        ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20' 
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                    } text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                    aria-invalid={!!errors.state}
                    aria-describedby={errors.state ? "state-error" : undefined}
                    data-testid="select-state"
                  >
                    {brStates.map((state) => (
                      <option key={state} value={state}>
                        {state} - {stateNames[state]}
                      </option>
                    ))}
                  </select>
                  {errors.state && (
                    <p id="state-error" className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.state}
                    </p>
                  )}
                </div>
              </div>

              {/* Referência */}
              <div>
                <label htmlFor="reference" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Ponto de referência (opcional)
                </label>
                <input
                  type="text"
                  id="reference"
                  value={formData.reference || ''}
                  onChange={(e) => handleInputChange('reference', e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Próximo ao shopping, em frente ao posto, etc."
                  data-testid="input-reference"
                />
              </div>

              {/* Informação sobre salvamento automático */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-800 dark:text-blue-200 mb-1">
                      Dados salvos automaticamente
                    </p>
                    <p className="text-blue-600 dark:text-blue-300">
                      Suas informações são salvas enquanto você preenche o formulário. 
                      {/* etapa 4: calcular frete */}
                      Na próxima etapa, calcularemos o frete baseado no seu CEP.
                    </p>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>
    );
  }
);

AddressSection.displayName = 'AddressSection';

export default AddressSection;