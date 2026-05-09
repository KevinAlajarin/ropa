const DEFAULT_MESSAGE = "Hola, quiero consultar por un producto.";

function cleanPhoneNumber(value: string): string {
  return value.replace(/[^\d]/g, "");
}

export function getWhatsAppNumber(): string {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  return cleanPhoneNumber(raw);
}

export function buildWhatsAppUrl(message: string = DEFAULT_MESSAGE): string | null {
  const phone = getWhatsAppNumber();
  if (!phone) return null;

  const text = message.trim() || DEFAULT_MESSAGE;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
