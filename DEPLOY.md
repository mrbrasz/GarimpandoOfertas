# Colocar no ar
**Atenção:** o plano Hobby (grátis) da Vercel é só para uso não comercial; site com links de afiliado pode exigir o plano Pro. Antes de monetizar, leia vercel.com/docs/limits/fair-use-guidelines ou avalie outra hospedagem estática (ex.: Cloudflare Pages), conferindo os termos.

1. **GitHub:** crie um repositório e envie o conteúdo desta pasta.
2. **Vercel:** Add New > Project > importe o repositório, preset "Other", sem build. Os IDs de afiliado ficam em `config/affiliates.js` (site estático não lê variáveis do painel).
3. **Firebase:** crie um Realtime Database, cole `data/database.rules.json` em Regras e importe suas ofertas no nó `ofertas` (formato de `data/ofertas.exemplo.json`). Coloque `https://SEU-BANCO/ofertas.json` em `CONFIG.DATA_URL` (`js/app.js`).
   Leitura é pública; escrita, só pelo console ou Admin SDK no seu backend.
4. **Telegram:** veja `bot-telegram/README-TELEGRAM.md`. Para rodar agendado, em Settings > Secrets and variables > Actions crie os secrets `BOT_TOKEN` e `CHAT_ID` e as variables `DATA_URL` e `SITE_URL`.

O GitHub Actions não é 24/7: roda em lotes, pode atrasar, tem cota de minutos em repositório privado e pode desativar agendamentos de repositórios parados.
A captura automática de ofertas nas lojas não está incluída: exige as APIs de afiliados.

## Estrutura
    index.html  vercel.json  DEPLOY.md  README.md
    css/  js/ (mockData, hardwareCalc, app)  config/affiliates.js
    data/ (regras e exemplo)  bot-telegram/  .github/workflows/bot.yml
