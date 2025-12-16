import { EmailService } from '../services/emailService';

export async function handleUserRegistration(
  emailService: EmailService,
  user: { name: string; email: string },
  templates: { welcomeEmail: string }
) {
  if (!emailService.validateEmail(user.email)) {
    throw new Error('Invalid email');
  }
  const to = emailService.formatAddress(user.name, user.email);
  await emailService.sendTemplate(to, 'Welcome!', templates.welcomeEmail, {
    name: user.name,
  });
}

export async function handlePasswordReset(
  emailService: EmailService,
  email: string,
  templates: { passwordReset: string }
) {
  if (!emailService.validateEmail(email)) {
    throw new Error('Invalid email');
  }
  await emailService.sendTemplate(email, 'Password Reset', templates.passwordReset, {
    email,
  });
}
