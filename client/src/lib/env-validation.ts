import { z } from "zod";

// Client-side environment validation
export const clientEnvSchema = z.object({
  VITE_STRIPE_PUBLIC_KEY: z.string().startsWith("pk_").optional(),
});

// Server-side environment validation
export const serverEnvSchema = z.object({
  STRIPE_SECRET_KEY: z.string().startsWith("sk_").optional(),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.string().default("5000"),
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

// Validate client environment
export const validateClientEnv = (): ClientEnv => {
  try {
    return clientEnvSchema.parse({
      VITE_STRIPE_PUBLIC_KEY: import.meta.env.VITE_STRIPE_PUBLIC_KEY,
    });
  } catch (error) {
    console.warn("Client environment validation failed:", error);
    return {};
  }
};

// Validate server environment (for server-side use)
export const validateServerEnv = (): ServerEnv => {
  try {
    return serverEnvSchema.parse(process.env);
  } catch (error) {
    console.warn("Server environment validation failed:", error);
    throw new Error("Invalid server environment configuration");
  }
};
