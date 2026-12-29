# Como usar
1. Extraia o zip e abra `index.html`: o site já mostra os exemplos.
2. Para testar o Firebase (opcional), no console do Realtime Database:
   - **Regras:** cole o conteúdo de `data/database.rules.json` e publique.
   - **Dados > três pontos > Importar JSON:** escolha `data/teste.json`. Importar na raiz substitui o que houver no banco.
3. Recarregue o site: aparece só a air fryer de teste. Para voltar aos exemplos, apague o nó `ofertas`.

Para colocar no ar, veja `DEPLOY.md`.
**Bot:** com esse endereço no `.env`, as ofertas do Firebase são tratadas como reais. Com token e CHAT_ID preenchidos, ele envia inclusive a de teste: use um grupo só seu.
