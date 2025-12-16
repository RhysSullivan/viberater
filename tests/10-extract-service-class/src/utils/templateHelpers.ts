export function getTemplate(name: string): string {
  return `Template: ${name}`;
}

export function renderTemplate(name: string, data: Record<string, string>): string {
  let template = getTemplate(name);
  Object.entries(data).forEach(([key, value]) => {
    template = template.replace(`{{${key}}}`, value);
  });
  return template;
}
