export enum TemplateType {
  WELCOME = 'welcome',
  VERIFICATION = 'verification',
  PASSWORD_RESET = 'password_reset',
  TRANSACTIONAL = 'transactional'
}

export interface NotificationTemplate {
  id: string;
  name: string;
  type: TemplateType;
  subject?: string;
  content: string;
  variables: string[];
  createdAt: Date;
  updatedAt: Date;
}