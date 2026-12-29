# Garimpando Ofertas (demonstração)
Abra `index.html` no navegador (o gráfico precisa de internet).

    index.html         estrutura
    css/style.css      temas
    js/mockData.js     lojas, produtos, cupons
    js/hardwareCalc.js score, compatibilidade, FPS, gargalo
    js/app.js          interface e atualização

## Conectar dados reais
Chaves de API nunca vão no front-end. Use um backend ou função agendada que consulta as APIs, grava um JSON (ou Firebase) no formato de `mockData.js`, e o site lê por polling.

- **Amazon:** a PA-API 5 foi descontinuada; use a **Creators API**. O acesso exige conta de Associado e, segundo relatos, 10 vendas qualificadas nos últimos 30 dias.
- **Mercado Livre:** developers.mercadolivre.com.br (OAuth). Confirme quais endpoints de busca e preço seu app pode usar.
- **AliExpress:** portals.aliexpress.com (programa de afiliados e API).
- **Shopee:** programa de afiliados Shopee; solicite acesso à Open API.
- **KaBuM!, Magalu, Pichau, Terabyte:** procure o programa de afiliados ou redes como Awin e Lomadee e peça um feed de produtos. Evite raspagem sem autorização.

APIs de afiliado costumam ser gratuitas, mas hospedagem e banco têm limites nos planos grátis.
Histórico: grave um preço por produto/loja por dia.
