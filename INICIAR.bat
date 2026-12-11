@echo off
cd /d "%~dp0"
echo Abrindo o Sinalizai em http://localhost:8000
echo Para fechar, feche esta janela.
start "" http://localhost:8000
py -3.12 -m http.server 8000 || python -m http.server 8000
