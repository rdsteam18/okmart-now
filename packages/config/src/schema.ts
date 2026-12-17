import { z } from "zod";
import {
  ALLOWED_DATABASE_PROTOCOLS,
  ALLOWED_PUBLIC_PROTOCOLS,
  type AppTarget,
  type RuntimeEnvironment,
} from "./defaults";

export class ConfigValidationError extends Error {
  readonly scope: string;
  readonly invalidKeys: string[];

  constructor(scope: string, invalidKeys: string[], details: string[]) {
    const safeSummary =
      details.length > 0 ? details.join("; ") : "Invalid configuration";
    super(`[${scope}] Configuration error: ${safeSummary}`);
    this.name = "ConfigValidationError";
    this.scope = scope;
    this.invalidKeys = invalidKeys;
  }
}

export function formatSanitizedZodError(
  scope: string,
  error: z.ZodError,
): ConfigValidationError {
  const keys = Array.from(
    new Set(
      error.issues.map((issue) =>
        issue.path.length > 0 ? issue.path.join(".") : "config",
      ),
    ),
  );
  const details = error.issues.map((issue) => {
    const key = issue.path.length > 0 ? issue.path.join(".") : "config";
    return `${key}: ${issue.message}`;
  });
  return new ConfigValidationError(scope, keys, details);
}

function validateHttpUrl(
  raw: string,
  allowedProtocols: ReadonlyArray<string>,
): string | null {
  try {
    const parsed = new URL(raw.trim());
    if (!allowedProtocols.includes(parsed.protocol)) {
      return null;
    }
    if (parsed.username !== "" || parsed.password !== "") {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

export const httpUrlSchema = z
  .string()
  .trim()
  .min(1, "URL is required")
  .transform((val, ctx) => {
    const normalized = validateHttpUrl(val, ALLOWED_PUBLIC_PROTOCOLS);
    if (!normalized) {
      ctx.addIssue({
        code: "custom",
        message:
          "Must be a valid http:// or https:// URL without embedded credentials",
      });
      return z.NEVER;
    }
    return normalized;
  });

export const optionalHttpUrlSchema = z
  .string()
  .trim()
  .optional()
  .transform((val, ctx) => {
    if (!val) return undefined;
    const normalized = validateHttpUrl(val, ALLOWED_PUBLIC_PROTOCOLS);
    if (!normalized) {
      ctx.addIssue({
        code: "custom",
        message:
          "Must be a valid http:// or https:// URL without embedded credentials",
      });
      return z.NEVER;
    }
    return normalized;
  });

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: httpUrlSchema,
  NEXT_PUBLIC_ASSET_BASE_URL: optionalHttpUrlSchema,
});

export const runtimeEnvSchema = z
  .enum(["development", "test", "production"])
  .default("development");

export const databaseEnvSchema = z.object({
  DATABASE_URL: z
    .string()
    .trim()
    .min(1, "DATABASE_URL is required")
    .refine((val) => {
      try {
        const parsed = new URL(val);
        return (
          ALLOWED_DATABASE_PROTOCOLS.includes(parsed.protocol) &&
          parsed.hostname.length > 0
        );
      } catch {
        return false;
      }
    }, "Must be a valid PostgreSQL connection URL"),
});

export const authEnvSchema = z.object({
  BETTER_AUTH_SECRET: z
    .string()
    .trim()
    .min(32, "Must be at least 32 characters"),
  BETTER_AUTH_URL: httpUrlSchema,
  GOOGLE_CLIENT_ID: z.string().trim().min(1, "GOOGLE_CLIENT_ID is required"),
  GOOGLE_CLIENT_SECRET: z
    .string()
    .trim()
    .min(1, "GOOGLE_CLIENT_SECRET is required"),
});

export const encryptionEnvSchema = z.object({
  APP_ENCRYPTION_KEY: z
    .string()
    .trim()
    .min(32, "Must be at least 32 characters"),
});

export const cloudinaryEnvSchema = z.object({
  CLOUDINARY_CLOUD_NAME: z
    .string()
    .trim()
    .min(1, "CLOUDINARY_CLOUD_NAME is required"),
  CLOUDINARY_API_KEY: z
    .string()
    .trim()
    .min(1, "CLOUDINARY_API_KEY is required"),
  CLOUDINARY_API_SECRET: z
    .string()
    .trim()
    .min(1, "CLOUDINARY_API_SECRET is required"),
});

export const razorpayEnvSchema = z.object({
  RAZORPAY_KEY_ID: z.string().trim().min(1, "RAZORPAY_KEY_ID is required"),
  RAZORPAY_KEY_SECRET: z
    .string()
    .trim()
    .min(1, "RAZORPAY_KEY_SECRET is required"),
  RAZORPAY_WEBHOOK_SECRET: z
    .string()
    .trim()
    .min(1, "RAZORPAY_WEBHOOK_SECRET is required"),
});

export type PublicConfig = {
  app: AppTarget;
  appUrl: string;
  assetBaseUrl?: string;
};

export type DatabaseConfig = z.infer<typeof databaseEnvSchema>;
export type AuthConfig = z.infer<typeof authEnvSchema>;
export type EncryptionConfig = z.infer<typeof encryptionEnvSchema>;
export type CloudinaryConfig = z.infer<typeof cloudinaryEnvSchema>;
export type RazorpayConfig = z.infer<typeof razorpayEnvSchema>;
export type { RuntimeEnvironment };
