import { envSchema } from './env-schema';

export interface AppConfig {
  port: number;
  host: string;
  corsOrigin: string;
  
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
  
  temporalAddress: string;
  temporalNamespace: string;
  temporalTaskQueue: string;
  
  googleClientIdRef?: string;
  googleClientSecretRef?: string;
  googleRedirectUri?: string;
  
  outlookClientIdRef?: string;
  outlookClientSecretRef?: string;
  outlookRedirectUri?: string;
}

export function loadAppConfig(): AppConfig {
  const validatedEnv = envSchema.validate(process.env).value;
  
  return {
    port: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_PORT,
    host: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_HOST,
    corsOrigin: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_CORS_ORIGIN,
    
    dbHost: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_DB_HOST,
    dbPort: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_DB_PORT,
    dbName: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_DB_NAME,
    dbUser: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_DB_USER,
    dbPasswordRef: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_DB_PASSWORD_REF,
    
    redisUrl: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_REDIS_URL,
    redisPasswordRef: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_REDIS_PASSWORD_REF,
    
    kafkaBrokers: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_KAFKA_BROKERS,
    kafkaUsernameRef: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_KAFKA_USERNAME_REF,
    kafkaPasswordRef: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_KAFKA_PASSWORD_REF,
    
    jwtAlg: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_JWT_ALG,
    jwtPrivateKeyRef: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_JWT_PRIVATE_KEY_REF,
    
    temporalAddress: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_TEMPORAL_ADDRESS,
    temporalNamespace: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_TEMPORAL_NAMESPACE,
    temporalTaskQueue: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_TEMPORAL_TASK_QUEUE,
    
    googleClientIdRef: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_GOOGLE_CLIENT_ID_REF,
    googleClientSecretRef: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_GOOGLE_CLIENT_SECRET_REF,
    googleRedirectUri: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_GOOGLE_REDIRECT_URI,
    
    outlookClientIdRef: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_OUTLOOK_CLIENT_ID_REF,
    outlookClientSecretRef: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_OUTLOOK_CLIENT_SECRET_REF,
    outlookRedirectUri: validatedEnv.NEXLIOX_EVENTS_SCHEDULING_OUTLOOK_REDIRECT_URI,
  };
}