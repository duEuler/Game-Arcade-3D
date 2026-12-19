# Auditoria técnica — Game Arcade 3D v0.3
Data: 18/12/2026 (America/Sao_Paulo)

## Defeito observado no print do Android
O seletor genérico `.stick` definia left em viewport estreito, ultrapassando a regra anterior `.camera-stick`. Ambos os controles eram posicionados à esquerda. Correção: ancoragem independente por IDs, câmera exclusivamente à direita, ações redondas em grupo acima do analógico direito em retrato e ao lado em paisagem. Os controles são ocultados conforme o contexto do jogador. Também se libera captura de ponteiro no reset e remove estados de ações ocultas.

A página de regressão `tests/layout-regression.html` testa as caixas reais, dimensionamento circular, lado de cada stick e visibilidade: 320×568, 360×640, 390×844, 412×915, 667×375, 850×400, em caminhada e direção. Execute copiando temporariamente esse arquivo para `dist/qa-layout.html`, servindo a build via HTTP e abrindo /qa-layout.html. Não publique nem mantenha o arquivo em dist. Resultado no navegador de prévia: 12/12 aprovados. Este teste não substitui multitouch real no aparelho.

## Auditoria da biblioteca de referências
Revisão de README, estrutura e módulos relevantes dos snapshots locais, não homologação integral dos jogos importados.

| Projeto | Evidência / recurso identificado | Decisão |
| --- | --- | --- |
| OpenCity Basic | README: cidade 10×10, trabalhos, atividades, serviços, mapa, objetivos, progressão, vários veículos e exploração vertical | Referência funcional apenas, sem copiar código nem assets por ausência de licença verificada |
| OpenCity Godot | scripts/city.gd, player.gd, game.gd, traffic.gd, heli.gd, hud.gd; torres mais altas ao centro e condução/voo; objetivos listados como próximos passos no README | Base conceitual MIT; portar sistemas independentes, Godot não roda diretamente no runtime Three.js |
| Arcade 3D | README: cinco gêneros, catálogo, bots, economia e multiplayer dependente de backend | Separar jogos e componentes comuns; não confundir modos da cidade com jogos efetivamente integrados |
| Kart Rally | README e módulo touch: controles de kart, corridas, contrarrelógio | Refinar condução e controles contextuais; validar soltura de botões |
| Flight Sim | README: modelos de voo, anéis, pouso e altitude | Planejar módulo aéreo original e testes físicos separados |
| NippleJS | Joysticks independentes | Manter Pointer Events nativos até haver requisito que justifique troca; testar hardware |
| LittleJS Arcade | README: catálogo, filtros, gamepad e placares | Referência para coleção e ciclo de vida de módulos; evitar introduzir engine extra agora |
| Games Hub | README: 142 jogos declarados, Phaser/Three.js | Inventário por gênero e dependência; separar 2D de 3D |
| Mini Games / Neon Hub | README: catálogo e economia persistente | Avaliar camada de catálogo e progresso, não copiar interface |
| Match 3D JS | README: puzzle 3D mouse, teclado e touch | Futuro gênero independente |
| Web Shooter | README: bots, multiplayer dedicado Go, joysticks | Multiplayer depende de arquitetura de servidor; não incluir servidor sem autorização |
| Sky Isles | README: exploração vertical, plataformas e testes | Inspirar travessia e objetivos colecionáveis próprios |

## Implementado nesta versão
- Torre oeste 55 m, norte 82 m, leste 66 m, terraço inicial 38 m, edifícios variáveis de 22–82 m.
- Fachadas com subdivisões; mesma geometria lógica nos renderizadores GPU e CPU.
- Diário de missões, seta direcional, status contextual e três grupos: Operação Aurora (6), Rede de sinal (3) e Ronda de bairro (4).
- Gancho sobe até altura segura para cruzar obstáculos, atravessa e pousa. Ainda não é balanço físico.
- Manutenção dos quatro modos existentes, aceleração e freio.

## Próxima prioridade
1. Homologar multitouch Android/iOS e desempenho WebGL; evitar câmera presa em fachada.
2. Integrar tráfego, mais veículos, atividades independentes e rota de missão no mapa.
3. Adaptar gêneros adicionais a módulos, cada um com objetivos e perfis de controle específicos.
4. Estado persistente por missão, inventário, placar e progressão.

Não foram portados jogos completos, artes ou níveis de referência; esta revisão não afirma que os projetos arquivados foram executados.
