# Atualização de ofertas
**Funciona só no front:** a cada 60 s o site relê `data/ofertas.json` e o `DATA_URL` (Firebase), e junta por `id`. O botão "Adicionar oferta de teste" salva apenas no navegador.

**Precisa de fonte externa:** o navegador não consegue ler as lojas (CORS e bloqueios). O `coletor/coletar.js` lê um feed JSON que você tenha autorização para usar (formato de `data/ofertas.exemplo.json`). Crie o secret `FEED_URL` no GitHub; o workflow roda de hora em hora. Ele não extrai dados de páginas de loja: o feed precisa vir de uma API, planilha ou backend seu.

## Shopee (ofertas reais com foto)
1. Entre no programa em affiliate.shopee.com.br e peça acesso à Open API.
2. No GitHub: Settings > Secrets and variables > Actions, crie `SHOPEE_APP_ID` e `SHOPEE_SECRET`.
3. Na aba Actions, rode o workflow `coletor`. Depois ele roda a cada 30 min (o GitHub pode atrasar).
Nunca coloque o segredo em arquivos do site. O "preço antigo" é calculado a partir do desconto informado.
