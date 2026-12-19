# Game Arcade 3D — duEuler

Versão 0.3.0: plataforma original, responsiva, construída para Web e mobile. Não é um fork.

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

Modos: Cidade Aberta (personagem a pé, 20 pedestres procedurais, interação, pulo, gancho magnético, três grupos de missões e entrada/saída de veículo), Distrito Aurora, Rota Relâmpago e Modo Livre. Sem cadastro, servidor de jogos ou multiplayer nesta versão.

## Cloudflare Pages
Configure a integração Git com este repositório, branch main, build `npm run build`, diretório de saída `dist`. Ou depois de autenticar o Wrangler e criar o projeto Pages, execute `npm run deploy:cloudflare`. O projeto não contém credenciais.

## Evolução
Primeiro validar controles em Android/iOS reais; depois extrair/adaptar módulos licenciados individualmente, sem copiar visual, níveis ou arte de jogos existentes. Referências sem licença verificável não devem ser redistribuídas. Consulte THIRD_PARTY.md.

## Controles v0.2
- A pé: analógico esquerdo ou WASD para mover em relação à câmera; direito ou arraste para olhar; PULAR/Espaço; GANCHO/G; INTERAGIR/E; CORRER/Shift.
- Veículo: ACELERAR e TURBO agora aceleram sem depender da posição vertical do joystick; RÉ/FREIO separados. WASD e gamepad continuam disponíveis.
- O gancho usa uma travessia vertical seguida de aproximação do terraço, não uma simulação física de balanço. Personagem e NPCs são modelos procedurais originais.

A simulação usa subpassos limitados para preservar a velocidade de movimento mesmo quando o renderizador está lento.

## V0.3 — Controles e cidade
Layout touch independente sem sobreposição, câmera à direita, botões circulares e contextuais, diário de missões e torres de até 82 m. Consulte [a auditoria](docs/AUDITORIA-JOGOS-v0.3.md). O teste de layout fica em tests/layout-regression.html.
