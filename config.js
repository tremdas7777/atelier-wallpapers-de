/**
 * Configuração da oferta Alemanha.
 * Cole aqui os links de pagamento (Stripe Payment Link, PayPal, Digistore24, etc.).
 * Se vazios, o botão abre a página de checkout local (kasse.html).
 */
window.ATELIER_CONFIG = {
  currency: "EUR",
  email: "kontakt@atelierwallpapers.de",
  checkoutEssential: "",
  checkoutPremium: "",
  prices: {
    essentiell: { amount: "9,90", cents: 990, name: "Essenzielle Kollektion" },
    premium: { amount: "19,90", cents: 1990, name: "Premium-Kollektion" }
  }
};
