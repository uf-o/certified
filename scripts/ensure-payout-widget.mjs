import fs from 'node:fs';

const payHubPath = 'src/components/pay/CertifiedPayHub.tsx';
const appPath = 'src/App.tsx';
const serverPath = 'server.ts';

if (fs.existsSync(payHubPath)) {
  let source = fs.readFileSync(payHubPath, 'utf8');

  if (!source.includes("GlobalPayoutWidgetManager.js")) {
    source = source.replace(
      "import { SwanBankingHub } from './SwanBankingHub.js';",
      "import { SwanBankingHub } from './SwanBankingHub.js';\nimport { GlobalPayoutWidgetManager } from './GlobalPayoutWidgetManager.js';"
    );
  }

  if (!source.includes("id: 'payout_widget'")) {
    source = source.replace(
      "{ id: 'transfer', label: isFr ? 'Virement P2P' : 'P2P Transfer', icon: Send },",
      "{ id: 'transfer', label: isFr ? 'Virement P2P' : 'P2P Transfer', icon: Send },\n              { id: 'payout_widget', label: isFr ? 'Retrait In-App' : 'In-App Payout', icon: ArrowDownLeft, highlight: true },"
    );
  }

  if (!source.includes("payTab === 'payout_widget'")) {
    source = source.replace(
      "          {payTab === 'transfer' && (",
      "          {payTab === 'payout_widget' && (\n            <div className=\"py-2\">\n              <GlobalPayoutWidgetManager />\n            </div>\n          )}\n\n          {payTab === 'transfer' && ("
    );
  }

  fs.writeFileSync(payHubPath, source);
}

// Remove the requested Campus France Cameroon footer partner if it exists in a future/current build.
if (fs.existsSync(appPath)) {
  let app = fs.readFileSync(appPath, 'utf8');
  app = app.replace(/\n\s*<PartnerSchoolsSection \/>/g, '\n');
  fs.writeFileSync(appPath, app);
}

// Secure server-side creation of a payout-widget session. No provider secret is exposed to the browser.
if (fs.existsSync(serverPath)) {
  let server = fs.readFileSync(serverPath, 'utf8');
  if (!server.includes("/api/pay/payout-widget/session")) {
    const marker = "  app.post('/api/admin/verify-password', (req, res) => {";
    const route = `  app.post('/api/pay/payout-widget/session', (req, res) => {\n    try {\n      const { provider, amount, currency } = req.body || {};\n      const numericAmount = Number(amount);\n      if (!['SWAN', 'MOMO'].includes(String(provider)) || !Number.isFinite(numericAmount) || numericAmount <= 0) {\n        return res.status(400).json({ error: 'Paramètres de payout invalides.' });\n      }\n\n      const configuredUrl = provider === 'SWAN'\n        ? process.env.SWAN_PAYOUT_EMBED_URL\n        : process.env.MOMO_PAYOUT_EMBED_URL;\n\n      if (!configuredUrl) {\n        return res.status(503).json({\n          error: provider === 'SWAN'\n            ? 'Le widget Swan n’est pas encore configuré côté serveur.'\n            : 'Le widget Mobile Money n’est pas encore configuré côté serveur.'\n        });\n      }\n\n      const url = new URL(configuredUrl);\n      url.searchParams.set('amount', numericAmount.toString());\n      url.searchParams.set('currency', String(currency || (provider === 'SWAN' ? 'EUR' : 'XAF')));\n      url.searchParams.set('source', 'certified-pay-hub');\n      const payoutId = 'payout_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);\n\n      return res.json({ success: true, payoutId, provider, amount: numericAmount, url: url.toString() });\n    } catch (error) {\n      console.error('[PAYOUT_WIDGET_SESSION]', error);\n      return res.status(500).json({ error: 'Impossible d’initialiser le widget de payout.' });\n    }\n  });\n\n`;
    if (server.includes(marker)) {
      server = server.replace(marker, route + marker);
    }
  }
  fs.writeFileSync(serverPath, server);
}
