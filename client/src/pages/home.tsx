import { useState, useRef } from "react";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Code } from "lucide-react";
import Hero from "@/components/Hero";
import PriceSelector, { type Plan } from "@/components/PriceSelector";
import AddressSection from "@/components/AddressSection";
import TotalBar from "@/components/TotalBar";
import type { Address } from "@/lib/address";

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const [selectedPlan, setSelectedPlan] = useState<Plan>();
  const [addressValid, setAddressValid] = useState(false);
  const [addressData, setAddressData] = useState<Address | null>(null);
  const addressSectionRef = useRef<HTMLDivElement>(null);

  const handlePlanSelect = (plan: Plan) => {
    setSelectedPlan(plan);
    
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
    setAddressValid(isValid);
    setAddressData(isValid ? (data ?? null) : null);
  };

  const handleContinueToPayment = () => {
    if (addressValid && addressData) {
      console.log('Endereço válido:', addressData);
      // etapa 5: criar sessão do Stripe
    }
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
        onContinue={handleContinueToPayment}
      />
    </div>
  );
}
