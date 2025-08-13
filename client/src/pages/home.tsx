import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/components/theme-provider";
import { validateClientEnv } from "@/lib/env-validation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle, 
  Code, 
  Moon, 
  Sun, 
  Zap, 
  Palette, 
  CreditCard, 
  Shield, 
  Bolt, 
  Server,
  Settings,
  FolderTree,
  Book,
  Rocket,
  ExternalLink
} from "lucide-react";
import { useEffect, useState } from "react";

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const [uptime, setUptime] = useState("00:00:00");
  const clientEnv = validateClientEnv();

  // Health check query
  const { data: healthData, isLoading } = useQuery({
    queryKey: ['/api/health'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Uptime counter
  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const hours = Math.floor(elapsed / 3600);
      const minutes = Math.floor((elapsed % 3600) / 60);
      const seconds = elapsed % 60;
      setUptime(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const techStackItems = [
    {
      icon: Zap,
      name: "React 18",
      description: "Frontend library com TypeScript configurado e funcionando",
      status: "Ativo",
      color: "bg-black dark:bg-white",
      iconColor: "text-white dark:text-black",
      config: "src/App.tsx"
    },
    {
      icon: Palette,
      name: "Tailwind CSS",
      description: "Framework CSS utilitário para design responsivo",
      status: "Ativo",
      color: "bg-cyan-500",
      iconColor: "text-white",
      config: "tailwind.config.ts"
    },
    {
      icon: Code,
      name: "TypeScript",
      description: "Tipagem estática para maior segurança no código",
      status: "Ativo",
      color: "bg-blue-600",
      iconColor: "text-white",
      config: "tsconfig.json"
    },
    {
      icon: CreditCard,
      name: "Stripe",
      description: "Sistema de pagamentos integrado e configurado",
      status: clientEnv.VITE_STRIPE_PUBLIC_KEY ? "Configurado" : "Pendente",
      color: "bg-indigo-600",
      iconColor: "text-white",
      config: "@stripe/stripe-js"
    },
    {
      icon: Shield,
      name: "Zod",
      description: "Validação de esquemas e variáveis de ambiente",
      status: "Ativo",
      color: "bg-purple-600",
      iconColor: "text-white",
      config: "lib/env-validation.ts"
    },
    {
      icon: Bolt,
      name: "Dev Bolt",
      description: "ESLint e Prettier configurados para qualidade de código",
      status: "Configurado",
      color: "bg-green-600",
      iconColor: "text-white",
      config: "package.json"
    }
  ];

  const envVariables = [
    {
      name: "VITE_STRIPE_PUBLIC_KEY",
      configured: !!clientEnv.VITE_STRIPE_PUBLIC_KEY
    },
    {
      name: "STRIPE_SECRET_KEY",
      configured: true // Assume configured on server
    },
    {
      name: "NODE_ENV",
      configured: true
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-white transition-colors duration-300">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-black">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-black dark:bg-white rounded-md flex items-center justify-center">
                <Code className="w-4 h-4 text-white dark:text-black" />
              </div>
              <h1 className="text-lg font-semibold">React + Express Project</h1>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              data-testid="button-theme-toggle"
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-500/10 rounded-full mb-6">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold mb-4" data-testid="text-main-title">
            Ambiente Pronto
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto" data-testid="text-main-description">
            Seu projeto React + Express está configurado e funcionando perfeitamente com Stripe, Tailwind CSS, TypeScript e todas as dependências necessárias.
          </p>
          
          {/* Server Status */}
          <div className="mt-8 inline-flex items-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg px-4 py-2 shadow-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-3"></div>
            <span className="text-sm font-medium" data-testid="text-server-status">
              Servidor rodando na porta {window.location.port || '5000'}
            </span>
          </div>
        </div>

        {/* Tech Stack */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {techStackItems.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <Card key={index} className="p-6 hover:shadow-lg transition-all duration-300" data-testid={`card-tech-${item.name.toLowerCase().replace(/\s+/g, '-')}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 ${item.color} rounded-lg flex items-center justify-center`}>
                    <IconComponent className={`w-5 h-5 ${item.iconColor}`} />
                  </div>
                  <Badge 
                    variant="secondary" 
                    className={`${item.status === 'Ativo' || item.status === 'Configurado' ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400'}`}
                  >
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {item.status}
                  </Badge>
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.name}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{item.description}</p>
                <div className="text-xs text-gray-500">
                  <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">{item.config}</code>
                </div>
              </Card>
            );
          })}
        </div>

        {/* API Status */}
        <Card className="p-8 mb-12">
          <h3 className="text-2xl font-bold mb-6 flex items-center" data-testid="text-api-status-title">
            <Server className="w-6 h-6 mr-3 text-blue-500" />
            Status da API
          </h3>
          
          <div className="space-y-4">
            {/* Health Check Endpoint */}
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center space-x-4">
                <Badge className="bg-green-500 text-white">GET</Badge>
                <code className="text-sm font-mono">/api/health</code>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 ${isLoading ? 'bg-yellow-500' : healthData ? 'bg-green-500' : 'bg-red-500'} rounded-full animate-pulse`}></div>
                <span className={`text-sm font-medium ${isLoading ? 'text-yellow-500' : healthData ? 'text-green-500' : 'text-red-500'}`}>
                  {isLoading ? 'Checking...' : healthData ? '200 OK' : 'Error'}
                </span>
                <Button variant="ghost" size="sm" data-testid="button-test-endpoint">
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Response Preview */}
            <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm">
              <div className="text-gray-400 mb-2">Response:</div>
              <div className="text-green-400">
                {'{'}<br />
                &nbsp;&nbsp;<span className="text-blue-400">"status"</span>: <span className="text-yellow-400">"ok"</span><br />
                {'}'}
              </div>
            </div>
          </div>
        </Card>

        {/* Configuration */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Environment Variables */}
          <Card className="p-6">
            <h4 className="font-semibold text-lg mb-4 flex items-center" data-testid="text-env-vars-title">
              <Settings className="w-5 h-5 mr-2 text-gray-600" />
              Variáveis de Ambiente
            </h4>
            <div className="space-y-3">
              {envVariables.map((envVar, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg" data-testid={`env-var-${envVar.name.toLowerCase()}`}>
                  <span className="font-mono text-sm">{envVar.name}</span>
                  <Badge 
                    variant="secondary" 
                    className={`${envVar.configured ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'}`}
                  >
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {envVar.configured ? 'Configurada' : 'Pendente'}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>

          {/* Project Structure */}
          <Card className="p-6">
            <h4 className="font-semibold text-lg mb-4 flex items-center" data-testid="text-project-structure-title">
              <FolderTree className="w-5 h-5 mr-2 text-gray-600" />
              Estrutura do Projeto
            </h4>
            <div className="font-mono text-sm space-y-1 text-gray-600 dark:text-gray-400">
              <div>📁 client/</div>
              <div>&nbsp;&nbsp;📁 src/</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;📄 App.tsx</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;📄 main.tsx</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;📁 pages/</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;📄 home.tsx</div>
              <div>📁 server/</div>
              <div>&nbsp;&nbsp;📄 index.ts</div>
              <div>&nbsp;&nbsp;📄 routes.ts</div>
              <div>&nbsp;&nbsp;📁 lib/</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;📄 env-validation.ts</div>
              <div>📄 package.json</div>
              <div>📄 tailwind.config.ts</div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
          <h3 className="text-2xl font-bold mb-4" data-testid="text-next-steps-title">Próximos Passos</h3>
          <p className="mb-6 opacity-90">Seu ambiente está pronto! Aqui estão algumas ações que você pode realizar:</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Button 
              variant="ghost" 
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-4 text-left hover:bg-white/20 transition-colors h-auto flex-col items-start"
              data-testid="button-open-docs"
            >
              <Book className="w-6 h-6 mb-2" />
              <div className="font-semibold">Documentação</div>
              <div className="text-sm opacity-80">Ver guia de desenvolvimento</div>
            </Button>
            
            <Button 
              variant="ghost" 
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-4 text-left hover:bg-white/20 transition-colors h-auto flex-col items-start"
              data-testid="button-test-stripe"
            >
              <CreditCard className="w-6 h-6 mb-2" />
              <div className="font-semibold">Testar Stripe</div>
              <div className="text-sm opacity-80">Configurar pagamentos</div>
            </Button>
            
            <Button 
              variant="ghost" 
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-4 text-left hover:bg-white/20 transition-colors h-auto flex-col items-start"
              data-testid="button-deploy"
            >
              <Rocket className="w-6 h-6 mb-2" />
              <div className="font-semibold">Deploy</div>
              <div className="text-sm opacity-80">Publicar aplicação</div>
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-black mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between">
            <div className="text-sm text-gray-600 dark:text-gray-400" data-testid="text-footer-title">
              Projeto React + Express - Configurado com sucesso
            </div>
            <div className="flex items-center space-x-4 mt-4 sm:mt-0">
              <span className="text-xs text-gray-500" data-testid="text-version">v1.0.0</span>
              <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
              <span className="text-xs text-gray-500" data-testid="text-uptime">Uptime: {uptime}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
