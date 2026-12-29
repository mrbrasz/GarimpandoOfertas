# Bot do Telegram
1. No Telegram, abra **@BotFather**, envie `/newbot` e copie o token.
2. Crie um canal ou grupo e adicione o bot como administrador.
3. CHAT_ID: canal público usa `@nomedocanal`. Para privado, publique uma mensagem e abra `https://api.telegram.org/botSEU_TOKEN/getUpdates`; use o `chat.id`.
4. Nesta pasta: `cp .env.example .env`, preencha e rode `node --env-file=.env bot.js` (Node 20.6+).

Sem token, ou com dados de demonstração e `ENVIAR_DEMO=0`, o bot só mostra as mensagens no terminal.
Sem foto cadastrada, envia só texto. O bot precisa ficar rodando em um computador ou servidor.
Nunca publique o arquivo `.env`.
