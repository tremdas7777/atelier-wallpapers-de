# Atelier Wallpapers — oferta Alemanha

Clone da landing [artelierwallpapers.com](https://artelierwallpapers.com/) adaptado para o mercado alemão:

- idioma: **alemão (de-DE)**
- moeda: **Euro (9,90 € e 19,90 €)**
- pagamento: Einmalzahlung, Klarna em 3x, PayPal, cartão, SEPA
- páginas legais: Impressum, Datenschutz, AGB, Widerruf (obrigatórias na Alemanha)

## Como ver

```bash
cd atelier-wallpapers-de
python3 -m http.server 8080
```

Abre http://localhost:8080

## Checkout real

1. Cria Payment Links no Stripe (moeda EUR) ou no PayPal/Digistore24.
2. Cola as URLs em `config.js`:

```js
checkoutEssential: "https://buy.stripe.com/...",
checkoutPremium: "https://buy.stripe.com/...",
```

Os botões da landing passam a ir direto para o pagamento. Sem esses links, abrem `kasse.html` (checkout visual em euro, para testes).

## Antes de publicar na Alemanha

- Preenche os dados reais em `impressum.html` (nome, endereço, USt-IdNr.).
- Confirma se vais usar § 19 UStG (Kleinunternehmer) ou IVA alemão.
- Liga um processador de pagamento europeu (Stripe, PayPal, Klarna).
- Troca o e-mail `kontakt@atelierwallpapers.de` pelo teu.
