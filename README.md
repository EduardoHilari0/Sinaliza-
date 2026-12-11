# Sinalizaí 🤟

App web para **aprender Libras com a webcam**, no estilo Duolingo: você faz o sinal na frente da câmera e o app confere na hora.

- **O alfabeto inteiro**: de A a Z, mais o Ç. As letras com movimento (H, J, Z, Ç) também contam
- **10 palavras em sinal**: OI, TCHAU, SIM, NÃO, VEM, BRINCAR, AVIÃO, MAIS OU MENOS, EU TE AMO e JOIA/LEGAL
- **Soletrar**: dezenas de palavras para soletrar letra por letra (SOL, CASA, GATO, ESCOLA, BRASIL, PALHAÇO…) e um campo para soletrar qualquer palavra, como o seu nome
- **5 níveis com 12 lições cada** (60 no total), do fácil ao muito difícil. Cada nível termina com uma prova que libera o próximo:
  1. *Primeiros passos* (fácil): 2 sinais por lição, sempre com desenho
  2. *Avançando* (médio): letras difíceis e com movimento, dica só se pedir
  3. *Soletrando* (médio-difícil): animais, escola, comidas, cores, família, o seu nome…
  4. *Desafios* (difícil): sem desenho, contra o relógio, letras parecidas, países e cidades
  5. *Mestre* (muito difícil): 5 segundos por sinal, palavras enormes, frases e maratona
- Exercícios de *aprender* (com desenho e dica), *lembrar* (sem dica), *que sinal é este?* (múltipla escolha) e *soletrar*
- **Pontos**, **meta do dia**, **dias seguidos** (🔥) e **recorde**, tudo salvo no navegador
- **Treino livre**, **Desafio de 1 minuto** e **Dicionário** com o desenho de cada sinal
- **Mão virtual**: faz os sinais por você, para testar sem webcam
- A imagem da câmera **não sai do computador**: o reconhecimento roda dentro do navegador

## Site e instalação

- `index.html` é o **site de apresentação**, com o botão *Abrir o app*. O app em si fica em `app.html`.
- O app é **instalável** (PWA): no Chrome ou Edge aparece o botão *Instalar no aparelho*; no Android, menu ⋮ e depois *Instalar app*;
  no iPhone, Compartilhar e depois *Adicionar à Tela de Início*. Não precisa de loja de aplicativos.
- Para ter um endereço na internet de graça: suba a pasta para um repositório **público** no GitHub e ligue o
  **GitHub Pages** (Settings → Pages → Branch `main`). O site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Como rodar no seu computador

O navegador só libera a câmera em um endereço `http://localhost` ou `https://`, por isso não dá para abrir o `index.html` com dois cliques.

- **Windows:** dê dois cliques em `INICIAR.bat` (usa o Python que você já tem).
- **Mac:** o macOS bloqueia arquivos baixados da internet ("A Apple não pôde verificar…"). Use um destes jeitos:
  - **Pelo Terminal (mais fácil):** abra o app **Terminal**, digite `bash` e um espaço, arraste o arquivo `INICIAR.command` para dentro da janela e aperte **Enter**.
  - **Liberando o arquivo:** tente abrir o `INICIAR.command` uma vez e clique em **OK**. Depois vá em **Ajustes do Sistema > Privacidade e Segurança**, role até o fim e clique em **Abrir Mesmo Assim**.
  - Quando o navegador pedir a câmera, clique em **Permitir**. Se a câmera continuar bloqueada, o próprio app mostra o passo a passo para o Chrome e o Safari.
- **Qualquer sistema:** dentro da pasta, rode `python -m http.server 8000 --bind 127.0.0.1` e abra <http://localhost:8000>.
- **Sem webcam:** abra <http://localhost:8000/app.html?sim> ou clique em *Estou sem webcam* no rodapé.

Precisa de internet na primeira vez para baixar o MediaPipe (reconhecimento de mãos do Google).

## Como funciona

1. O **MediaPipe Hand Landmarker** encontra 21 pontos da mão em cada quadro da câmera.
2. `js/libras.js` mede cada dedo: distância da ponta até o pulso ÷ distância da base até o pulso.
   Esticado, curvo ou dobrado. Também mede toques do polegar, dedos cruzados e a inclinação da mão.
3. Uma tabela de regras transforma as medidas em um sinal (a mesma lógica do contador DÁCTILO, em JavaScript).
   A direção da mão também conta: deitada (H, JOIA) ou virada para baixo (M, N, P, Q).
4. Para os sinais com movimento, o app acompanha o caminho de um ponto da mão no último 1,2 s:
   aceno (OI), sobe e desce (SIM), vai e volta com o indicador (NÃO), desenho no ar (J, Z), tremidinha (Ç),
   balanço (BRINCAR), voo (AVIÃO) e gangorra (MAIS OU MENOS). Também conta quantas vezes a mão abre e fecha (TCHAU)
   e quantas vezes o indicador dobra (VEM).
5. O sinal só vale quando aparece na maior parte dos quadros recentes e é segurado por 0,8 s.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `index.html`, `css/site.css` | o site de apresentação |
| `app.html`, `css/estilo.css` | as telas do app e o visual |
| `manifest.webmanifest`, `sw.js`, `img/` | o que deixa o app instalável e funcionando com internet fraca |
| `js/app.js` | lições, pontos, progresso, treino e desafio |
| `js/libras.js` | reconhecimento dos sinais e mão sintética |
| `js/camera.js` | webcam + MediaPipe, e o simulador |
| `js/desenho.js` | desenho de cada sinal |
| `testes/teste_libras.mjs` | teste automático: `node testes/teste_libras.mjs` |

## Limites (por enquanto)

- Palavras da Libras que dependem de onde a mão fica no corpo (como OBRIGADO, perto do rosto) ainda não entram: o app só olha a mão.
- Letras parecidas (E e S, F e T, G e L) podem confundir dependendo da luz e do ângulo. Os limites ficam em `LIMITES`, no começo de `js/libras.js`.
- Os desenhos e as dicas foram feitos a partir do alfabeto manual da Libras, mas vale conferir cada sinal com um professor ou intérprete.
- Para ganhar dinheiro com isso de verdade, o próximo passo é validar os sinais com pessoas surdas e professores de Libras.
