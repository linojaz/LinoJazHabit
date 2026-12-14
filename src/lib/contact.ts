// Datos de contacto de Lino Jaz (tomados del pie de su tienda actual, linojaz.com).
export const CONTACT = {
  whatsapp: "543518797578",
  phone: "+54 351 879 7578",
  email: "administracion@linojaz.com",
  instagram: "linojaz",
  city: "Córdoba, Argentina",
};

export const waLink = (text?: string) =>
  `https://wa.me/${CONTACT.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
export const igLink = `https://instagram.com/${CONTACT.instagram}`;
