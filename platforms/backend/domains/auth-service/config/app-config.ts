import { envSchema } from "./env-schema";

export interface AppConfig {
  port: number;
  host: string;
  dbHost: string;
  dbPort: number;
  dbName: string;
  dbUser: string;
  dbPasswordRef: string;
  redisUrl: string;
  redisPasswordRef?: string;
  kafkaBrokers: string;
  kafkaUsernameRef?: string;
  kafkaPasswordRef?: string;
  jwtAlg: string;
  jwtPrivateKeyRef: string;
  jwtSecretRef?: string;
  twilioAccountSidRef?: string;
  twilioAuthTokenRef?: string;
  googleClientSecretRef?: string;
  facebookClientSecretRef?: string;
  encryptionKeyRef?: string;
  aiGatewayUrl?: string;
  aiGatewayApiKey?: string;
}

export function loadAppConfig(): AppConfig {
  const validatedEnv = envSchema.validate(process.env).value;

  return {
    port: validatedEnv.NEXLIOX_AUTH_PORT,
    host: validatedEnv.NEXLIOX_AUTH_HOST,
    dbHost: validatedEnv.NEXLIOX_AUTH_DB_HOST,
    dbPort: validatedEnv.NEXLIOX_AUTH_DB_PORT,
    dbName: validatedEnv.NEXLIOX_AUTH_DB_NAME,
    dbUser: validatedEnv.NEXLIOX_AUTH_DB_USER,
    dbPasswordRef: validatedEnv.NEXLIOX_AUTH_DB_PASSWORD_REF,
    redisUrl: validatedEnv.NEXLIOX_AUTH_REDIS_URL,
    redisPasswordRef: validatedEnv.NEXLIOX_AUTH_REDIS_PASSWORD_REF,
    kafkaBrokers: validatedEnv.NEXLIOX_AUTH_KAFKA_BROKERS,
    kafkaUsernameRef: validatedEnv.NEXLIOX_AUTH_KAFKA_USERNAME_REF,
    kafkaPasswordRef: validatedEnv.NEXLIOX_AUTH_KAFKA_PASSWORD_REF,
    jwtAlg: validatedEnv.NEXLIOX_AUTH_JWT_ALG,
    jwtPrivateKeyRef: validatedEnv.NEXLIOX_AUTH_JWT_PRIVATE_KEY_REF,
    jwtSecretRef: validatedEnv.NEXLIOX_AUTH_JWT_SECRET_REF,
    twilioAccountSidRef: validatedEnv.NEXLIOX_AUTH_TWILIO_ACCOUNT_SID_REF,
    twilioAuthTokenRef: validatedEnv.NEXLIOX_AUTH_TWILIO_AUTH_TOKEN_REF,
    googleClientSecretRef: validatedEnv.NEXLIOX_AUTH_GOOGLE_CLIENT_SECRET_REF,
    facebookClientSecretRef:
      validatedEnv.NEXLIOX_AUTH_FACEBOOK_CLIENT_SECRET_REF,
    encryptionKeyRef: validatedEnv.NEXLIOX_AUTH_ENCRYPTION_KEY_REF,
    aiGatewayUrl: validatedEnv.NEXLIOX_AUTH_AI_GATEWAY_URL,
    aiGatewayApiKey: validatedEnv.NEXLIOX_AUTH_AI_GATEWAY_API_KEY,
  };
}
