export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
}

export interface TemplatesConfig {
  welcomeEmail: string;
  orderConfirmation: string;
  passwordReset: string;
}

export const config = {
  smtp: {
    host: 'smtp.example.com',
    port: 587,
    user: 'noreply@example.com',
  } satisfies SmtpConfig,
  templates: {
    welcomeEmail: 'welcome',
    orderConfirmation: 'order-confirm',
    passwordReset: 'password-reset',
  } satisfies TemplatesConfig,
};
