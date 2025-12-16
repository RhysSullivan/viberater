import { sendEmail, validateEmail, formatEmailAddress } from '../utils/emailHelpers';
import { renderTemplate } from '../utils/templateHelpers';
import { config } from '../config';

export async function handleUserRegistration(user: { name: string; email: string }) {
  if (!validateEmail(user.email)) {
    throw new Error('Invalid email');
  }
  const body = renderTemplate(config.templates.welcomeEmail, { name: user.name });
  const to = formatEmailAddress(user.name, user.email);
  await sendEmail(to, 'Welcome!', body);
}

export async function handlePasswordReset(email: string) {
  if (!validateEmail(email)) {
    throw new Error('Invalid email');
  }
  const body = renderTemplate(config.templates.passwordReset, { email });
  await sendEmail(email, 'Password Reset', body);
}
