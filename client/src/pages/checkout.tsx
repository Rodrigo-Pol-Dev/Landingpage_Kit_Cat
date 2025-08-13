import { useLocation } from 'wouter';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, CreditCard, Shield, Clock } from 'lucide-react';
import type { Plan } from '@/components/PriceSelector';
import type { Address } from '@/lib/address';

interface CheckoutData {
  plan: Plan;
  address: Address;
  freight: number;
  freightMeta?: {
    provider: string;
    distanceKm: number;
    etaMin: number;
  };
}

export default function Checkout() {
  const [location, setLocation] = useLocation();
  
  // Recuperar dados do localStorage
  const getCheckoutData = (): CheckoutData | null => {
    try {
      const stored = localStorage.getItem('checkout-data');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  };

  const checkoutData = getCheckoutData();
  
  // Se não há dados, redirecionar para home
  if (!checkoutData) {
    setLocation('/');
    return null;
  }

  const total = checkoutData.plan.price + checkoutData.freight;

  const handlePayment = () => {
    // TODO: Implementar integração com Stripe
    console.log('Processar pagamento:', {
      plan: checkoutData.plan,
      address: checkoutData.address,
      freight: checkoutData.freight,
      total
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/')}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Finalizar Compra
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Revise seus dados e confirme o pagamento
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Resumo do Pedido */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Resumo do Pedido
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{checkoutData.plan.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Plano de serviços digitais
                    </p>
                  </div>
                  <p className="font-semibold">
                    R$ {checkoutData.plan.price.toFixed(2).replace('.', ',')}
                  </p>
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold">Entrega</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {checkoutData.freightMeta?.provider === 'uber_flash' ? 'Uber Flash' : 'Entrega Padrão'} • {checkoutData.freightMeta?.distanceKm.toFixed(1)}km
                    </p>
                  </div>
                  <p className="font-semibold">
                    R$ {checkoutData.freight.toFixed(2).replace('.', ',')}
                  </p>
                </div>

                <hr className="border-gray-200 dark:border-gray-700" />

                <div className="flex justify-between items-center text-lg">
                  <p className="font-bold">Total</p>
                  <p className="font-bold">
                    R$ {total.toFixed(2).replace('.', ',')}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Dados de Entrega */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Dados de Entrega
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-semibold">{checkoutData.address.name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {checkoutData.address.street}, {checkoutData.address.number}
                    {checkoutData.address.complement && `, ${checkoutData.address.complement}`}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {checkoutData.address.district}, {checkoutData.address.city} - {checkoutData.address.state}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    CEP: {checkoutData.address.cep}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Tel: {checkoutData.address.phone}
                  </p>
                  
                  {checkoutData.freightMeta && (
                    <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        <Clock className="w-4 h-4 inline mr-1" />
                        Tempo estimado: {checkoutData.freightMeta.etaMin} minutos
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Pagamento */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Pagamento Seguro
                </CardTitle>
                <CardDescription>
                  Processado de forma segura via Stripe
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    <Shield className="w-4 h-4 inline mr-1" />
                    Integração com Stripe será implementada na próxima etapa
                  </p>
                </div>

                <Button 
                  onClick={handlePayment}
                  className="w-full"
                  size="lg"
                >
                  <CreditCard className="w-5 h-5 mr-2" />
                  Finalizar Pagamento - R$ {total.toFixed(2).replace('.', ',')}
                </Button>

                <div className="text-center">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Pagamento processado de forma segura. Seus dados estão protegidos.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}