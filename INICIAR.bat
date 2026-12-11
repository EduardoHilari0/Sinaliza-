@echo off
rem Sinalizai - iniciador para Windows. De dois cliques neste arquivo.
cd /d "%~dp0"
set PORTA=8000
:procurar
netstat -an | findstr /r /c:":%PORTA% .*LISTENING" >nul && (set /a PORTA+=1 & goto procurar)
echo Abrindo o Sinalizai em http://localhost:%PORTA%
echo Deixe esta janela aberta enquanto usa o app. Para fechar, feche esta janela.
start "" /b cmd /c "timeout /t 2 >nul & start http://localhost:%PORTA%"
py -m http.server %PORTA% --bind 127.0.0.1 || python -m http.server %PORTA% --bind 127.0.0.1
