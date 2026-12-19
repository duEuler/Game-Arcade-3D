# Game Arcade 3D — duEuler

Versão inicial 0.1.0: plataforma original, responsiva, construída para Web e mobile. Não é um fork.

## Execução
Node.js 20+:
```sh
npm test
npm run build
npm start
```

Abra http://localhost:8080 (ou a porta informada pelo servidor). Não execute index.html por file://, use HTTP. O artefato estático completo está em dist/.

## Arquitetura
- dist/assets/input.js: entrada de teclado, joysticks virtuais independentes, toque e gamepad.
- dist/assets/sim.js: simulação e movimentação independentes de renderização.
- dist/assets/game.js: cena 3D procedural original e gameplay com Three.js.
- dist/assets/software.js: alternativa CPU/Canvas quando WebGL não está disponível.
- dist/assets/app.js: navegação, HUD, configurações e recordes locais.
- sources/: snapshots de fontes MIT selecionadas; manifest.json registra origem, commit e SHA-256. Não são dependências em tempo de execução.
- tests/: testes unitários da simulação/entrada.

Modos: Distrito Aurora, Rota Relâmpago e Modo Livre. Sem cadastro, servidor de jogos ou multiplayer nesta versão.

## Cloudflare Pages
Configure a integração Git com este repositório, branch main, build `npm run build`, diretório de saída `dist`. Ou depois de autenticar o Wrangler e criar o projeto Pages, execute `npm run deploy:cloudflare`. O projeto não contém credenciais.

## Evolução
Primeiro validar controles em Android/iOS reais; depois extrair/adaptar módulos licenciados individualmente, sem copiar visual, níveis ou arte de jogos existentes. Referências sem licença verificável não devem ser redistribuídas. Consulte THIRD_PARTY.md.
