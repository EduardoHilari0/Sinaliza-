#!/bin/bash
# Sinalizaí - iniciador para Mac. Dê dois cliques neste arquivo.
cd "$(dirname "$0")" || exit 1
PORTA=8000
while lsof -nP -iTCP:$PORTA -sTCP:LISTEN >/dev/null 2>&1; do PORTA=$((PORTA+1)); done
if ! command -v python3 >/dev/null 2>&1; then
  echo "Este Mac ainda não tem o Python 3."
  echo "Se aparecer uma janela pedindo para instalar as ferramentas, clique em Instalar e depois abra este arquivo de novo."
  xcode-select --install 2>/dev/null
  read -n 1 -s -r -p "Aperte qualquer tecla para fechar."
  exit 1
fi
echo "Abrindo o Sinalizaí em http://localhost:$PORTA"
echo "Deixe esta janela aberta enquanto usa o app. Para fechar, aperte Ctrl+C."
(sleep 2; open "http://localhost:$PORTA") &
python3 -m http.server $PORTA --bind 127.0.0.1
