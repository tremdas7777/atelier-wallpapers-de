# Atelier Wallpapers — Alemanha (DE)

Landing + checkout Stripe + download imediato na página de obrigado + painel admin.

## Resposta rápida: infoproduto e endereço

**Correto.** Como é um **produto digital** (wallpapers para download), o checkout **não precisa de endereço**. Coletamos apenas:

- **E-mail** (obrigatório — recibo Stripe e identificação do pedido)
- **Nome** (opcional)

O Stripe Checkout está configurado com `billing_address_collection: "never"`.

---

## Como correr

```bash
cp .env.example .env
# Edita SESSION_SECRET e BASE_URL no .env

npm install
npm start
```

- Site: http://localhost:3000  
- Admin: http://localhost:3000/admin/  
- Webhook Stripe: `https://teu-dominio.de/api/stripe/webhook`

---

## Configuração Stripe (painel admin)

1. Abre **Admin → Configurações**
2. Cola as chaves do [Stripe Dashboard](https://dashboard.stripe.com/apikeys):
   - **Publishable Key** (`pk_...`)
   - **Secret Key** (`sk_...`)
3. Cria um **Webhook** apontando para `/api/stripe/webhook` com o evento:
   - `checkout.session.completed`
4. Cola o **Webhook Secret** (`whsec_...`) no admin
5. Faz upload dos ZIPs em **Configurações → Produtos** (ou coloca em `products/`)

---

## Fluxo de pagamento

1. Cliente escolhe plano na landing → `kasse.html`
2. Preenche e-mail (+ nome opcional) → redirecionado ao **Stripe Checkout**
3. Após pagamento confirmado:
   - O **webhook** marca o pedido como `paid`
   - O cliente vê `success.html` com botão **Jetzt herunterladen**
4. O download usa um token válido por 7 dias (`/api/download/:token`)

---

## Painel admin (português)

Acesso: http://localhost:3000/admin/

| Secção | Função |
|--------|--------|
| **Dashboard** | Receita, pedidos hoje, visitas, status Stripe/produtos |
| **Live View** | Feed em tempo real (pedidos + visitas) |
| **Pedidos** | Lista de todos os pedidos |
| **Análises** | Gráficos de receita e tráfego (30 dias) |
| **Configurações** | Chaves Stripe, upload ZIP, preços |

---

## Produtos digitais

Coloca os ficheiros finais aqui:

- `products/essentiell/Atelier-Essential.zip`
- `products/premium/Atelier-Premium.zip`

(Existem ZIPs placeholder para testes.)

---

## Segurança

- Rotas sensíveis bloqueadas (`/data`, `/server`, `/products`, etc.)
- Chaves Stripe mascaradas no admin
- `SESSION_SECRET` obrigatório no `.env`
- Download só após pagamento confirmado + token com expiração

---

## i18n

Landing em alemão (DE) com inglês (EN) via `assets/i18n.js`.
