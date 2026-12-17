import "server-only";

import type { z } from "zod";
import type { RuntimeEnvironment, ServerServiceName } from "./defaults";
import {
  authEnvSchema,
  cloudinaryEnvSchema,
  databaseEnvSchema,
  encryptionEnvSchema,
  formatSanitizedZodError,
  razorpayEnvSchema,
  runtimeEnvSchema,
  type AuthConfig,
  type CloudinaryConfig,
  type DatabaseConfig,
  type EncryptionConfig,
  type RazorpayConfig,
} from "./schema";

export type EnvSource = Record<string, string | undefined>;

const SERVICE_SCHEMAS = {
  database: databaseEnvSchema,
  auth: authEnvSchema,
  encryption: encryptionEnvSchema,
  cloudinary: cloudinaryEnvSchema,
  razorpay: razorpayEnvSchema,
} as const;

function parseService<TSchema extends z.ZodTypeAny>(
  service: ServerServiceName,
  schema: TSchema,
  env: EnvSource = process.env,
): z.infer<TSchema> {
  const result = schema.safeParse(env);
  if (!result.success) {
    throw formatSanitizedZodError(`server:${service}`, result.error);
  }
  return result.data;
}

export function getRuntimeEnvironment(
  env: EnvSource = process.env,
): RuntimeEnvironment {
  const parsed = runtimeEnvSchema.safeParse(env.NODE_ENV);
  return parsed.success ? parsed.data : "development";
}

export function getDatabaseConfig(
  env: EnvSource = process.env,
): DatabaseConfig {
  return parseService("database", databaseEnvSchema, env);
}

export function getAuthConfig(env: EnvSource = process.env): AuthConfig {
  return parseService("auth", authEnvSchema, env);
}

export function getEncryptionConfig(
  env: EnvSource = process.env,
): EncryptionConfig {
  return parseService("encryption", encryptionEnvSchema, env);
}

export function getCloudinaryConfig(
  env: EnvSource = process.env,
): CloudinaryConfig {
  return parseService("cloudinary", cloudinaryEnvSchema, env);
}

export function getRazorpayConfig(
  env: EnvSource = process.env,
): RazorpayConfig {
  return parseService("razorpay", razorpayEnvSchema, env);
}

export interface ServiceStatusReport {
  service: ServerServiceName;
  configured: boolean;
  invalidOrMissingKeys: string[];
}

/**
 * Checks whether a future service has complete valid configuration without
 * throwing or exposing any secret values.
 */
export function getServiceStatus(
  service: ServerServiceName,
  env: EnvSource = process.env,
): ServiceStatusReport {
  const schema = SERVICE_SCHEMAS[service];
  const result = schema.safeParse(env);
  if (result.success) {
    return { service, configured: true, invalidOrMissingKeys: [] };
  }
  const err = formatSanitizedZodError(`server:${service}`, result.error);
  return {
    service,
    configured: false,
    invalidOrMissingKeys: err.invalidKeys,
  };
}

export function getAllServiceStatuses(
  env: EnvSource = process.env,
): ServiceStatusReport[] {
  return (Object.keys(SERVICE_SCHEMAS) as ServerServiceName[]).map((service) =>
    getServiceStatus(service, env),
  );
}

export {
  ConfigValidationError,
  type AuthConfig,
  type CloudinaryConfig,
  type DatabaseConfig,
  type EncryptionConfig,
  type RazorpayConfig,
} from "./schema";
