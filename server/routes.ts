import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { validateServerEnv } from "../client/src/lib/env-validation";
import { addressSchema } from "../client/src/lib/address";
import { quoteDelivery } from "./delivery";

// Validate environment variables on startup
const env = validateServerEnv();

// Initialize Stripe if secret key is available
let stripe: Stripe | null = null;
if (env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(env.STRIPE_SECRET_KEY);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok",
      timestamp: new Date().toISOString(),
      environment: env.NODE_ENV,
      stripe_configured: !!stripe
    });
  });

  // Stripe payment intent endpoint (if Stripe is configured)
  if (stripe) {
    app.post("/api/create-payment-intent", async (req, res) => {
      try {
        const { amount = 1000 } = req.body; // Default to $10.00
        
        const paymentIntent = await stripe!.paymentIntents.create({
          amount: Math.round(amount * 100), // Convert to cents
          currency: "usd",
          metadata: {
            created_at: new Date().toISOString()
          }
        });

        res.json({ 
          clientSecret: paymentIntent.client_secret,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency
        });
      } catch (error: any) {
        console.error("Error creating payment intent:", error);
        res.status(500).json({ 
          message: "Error creating payment intent", 
          error: error.message 
        });
      }
    });
  } else {
    // Return configuration needed message if Stripe is not configured
    app.post("/api/create-payment-intent", (req, res) => {
      res.status(400).json({ 
        message: "Stripe not configured. Please set STRIPE_SECRET_KEY environment variable." 
      });
    });
  }

  // Environment status endpoint
  app.get("/api/environment", (req, res) => {
    res.json({
      node_env: env.NODE_ENV,
      port: env.PORT,
      stripe_configured: !!stripe,
      timestamp: new Date().toISOString()
    });
  });

  // Shipping quote endpoint
  app.post("/api/shipping/quote", async (req, res) => {
    try {
      const { address, plan } = req.body;

      // Validar endereço com schema Zod
      const validationResult = addressSchema.safeParse(address);
      
      if (!validationResult.success) {
        return res.status(400).json({
          ok: false,
          code: 'INVALID_ADDRESS',
          message: 'Dados de endereço inválidos',
          errors: validationResult.error.errors
        });
      }

      // Calcular frete
      const quote = await quoteDelivery(validationResult.data);

      // Retornar resultado
      if (quote.ok) {
        res.json({
          ok: true,
          provider: quote.provider,
          distanceKm: quote.distanceKm,
          etaMin: quote.etaMin,
          price: quote.price,
          currency: quote.currency
        });
      } else {
        // Mapear códigos de erro para mensagens mais amigáveis
        const statusCode = quote.code === 'OUT_OF_RADIUS' ? 400 : 500;
        
        res.status(statusCode).json({
          ok: false,
          code: quote.code,
          message: quote.message
        });
      }

    } catch (error) {
      console.error('Erro na API de shipping:', error);
      
      res.status(500).json({
        ok: false,
        code: 'INTERNAL_ERROR',
        message: 'Erro interno do servidor'
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
