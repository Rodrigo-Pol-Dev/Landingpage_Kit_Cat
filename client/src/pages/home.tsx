import { useState, useRef } from "react";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Code } from "lucide-react";
import Hero from "@/components/Hero";
import PriceSelector, { type Plan } from "@/components/PriceSelector";
import AddressSection from "@/components/AddressSection";
import TotalBar from "@/components/TotalBar";
import type { Address } from "@/lib/address";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<Plan>();
  const [addressValid, setAddressValid] = useState(false);
  const [addressData, setAddressData] = useState<Address | null>(null);
  const [freight, setFreight] = useState<number | null>(null);
  const [freightMeta, setFreightMeta] = useState<{provider: string; distanceKm: number; etaMin: number} | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const addressSectionRef = useRef<HTMLDivElement>(null);

  const productTotal = selectedPlan?.price ?? 0;
  const grandTotal = freight != null ? (productTotal + freight) : productTotal;

  const handlePlanSelect = (plan: Plan) => {
    setSelectedPlan(plan);
    // Reset freight when plan changes
    setFreight(null);
    setFreightMeta(null);
    
    // Scroll suave até a seção de endereço
    setTimeout(() => {
      if (addressSectionRef.current) {
        addressSectionRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    }, 100);
  };

  const handleAddressValidChange = (isValid: boolean, data?: Address) => {
    const newAddress = isValid ? (data ?? null) : null;
    
    // Só resetar frete se o endereço realmente mudou
    const addressChanged = JSON.stringify(addressData) !== JSON.stringify(newAddress);
    
    setAddressValid(isValid);
    setAddressData(newAddress);
    
    // Reset freight only if address actually changed and freight was calculated
    if (addressChanged && freight !== null && freight !== undefined) {
      console.log('Resetando frete devido a mudança real de endereço');
      setFreight(null);
      setFreightMeta(null);
    }
  };

  const quote = async () => {
    if (!addressData || !selectedPlan) return;
    
    setLoadingQuote(true);
    
    try {
      const response = await fetch('/api/shipping/quote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          address: addressData, 
          plan: selectedPlan 
        })
      });
      
      const result = await response.json();
      
      if (result.ok) {
        const freightValue = parseFloat(result.price);
        const metaData = {
          provider: result.provider,
          distanceKm: result.distanceKm,
          etaMin: result.etaMin
        };
        
        setFreight(freightValue);
        setFreightMeta(metaData);
        
        console.log('Frete calculado e setado:', {
          freight: freightValue,
          meta: metaData
        });
        
        // Forçar re-render e log para debug
        setTimeout(() => {
          console.log('Estado após setTimeout:', { 
            freight: freightValue, 
            freightMeta: metaData,
            currentFreight: freight,
            currentFreightMeta: freightMeta 
          });
        }, 100);
        
        toast({
          title: "Frete calculado!",
          description: `${result.provider === 'uber_flash' ? 'Uber Flash' : 'Entrega Padrão'} • ${result.distanceKm.toFixed(1)}km • R$ ${result.price.toFixed(2).replace('.', ',')}`,
        });
      } else {
        const errorMessages: Record<string, string> = {
          'OUT_OF_RADIUS': `Endereço fora da área de entrega. Atendemos em um raio limitado.`,
          'GEOCODING_FAILED': 'Não foi possível localizar o endereço. Verifique se está correto.',
          'UNAVAILABLE': 'Serviço de entrega temporariamente indisponível.',
        };
        
        const message = errorMessages[result.code] || result.message || 'Erro ao calcular frete';
        
        toast({
          title: "Erro no cálculo do frete",
          description: message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Erro ao calcular frete:', error);
      toast({
        title: "Erro de conexão",
        description: "Não foi possível calcular o frete. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setLoadingQuote(false);
    }
  };

  const handleContinueToPayment = async () => {
    if (!addressValid || !addressData || !selectedPlan) return;

    // Se ainda não calculamos o frete, calcular primeiro
    if (freight === null) {
      await quote();
      return;
    }

    // Salvar dados no localStorage para a página de checkout
    const checkoutData = {
      plan: selectedPlan,
      address: addressData,
      freight: freight,
      freightMeta: freightMeta,
      total: grandTotal
    };
    
    localStorage.setItem('checkout-data', JSON.stringify(checkoutData));
    
    // Navegar para página de checkout
    window.location.href = '/checkout';
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-300">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center">
                <Code className="w-4 h-4 text-white" />
              </div>
              <h1 className="text-lg font-semibold">Digital Solutions</h1>
            </div>
            
            {/* Aviso discreto sobre ambiente */}
            <div className="hidden md:flex items-center space-x-4">
              <div className="text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full">
                ✓ Ambiente pronto
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                data-testid="button-theme-toggle"
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </Button>
            </div>
            
            {/* Mobile theme toggle */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                data-testid="button-theme-toggle-mobile"
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="pb-24 md:pb-0">
        {/* Hero Section */}
        <Hero />

        {/* Price Selector */}
        <PriceSelector 
          onSelect={handlePlanSelect}
          selectedPlan={selectedPlan}
        />

        {/* Address Section (visível apenas quando plano selecionado) */}
        <AddressSection 
          ref={addressSectionRef}
          visible={!!selectedPlan}
          onValidChange={handleAddressValidChange}
        />

        {/* Espaçamento extra para mobile devido à barra fixa */}
        <div className="h-16 md:hidden"></div>
      </main>

      {/* Total Bar - sempre visível */}
      <TotalBar 
        selectedPlan={selectedPlan || undefined}
        addressValid={addressValid}
        freight={freight}
        grandTotal={grandTotal}
        loading={loadingQuote}
        freightMeta={freightMeta}
        onContinue={handleContinueToPayment}
      />
    </div>
  );
}
