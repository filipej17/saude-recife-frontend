# Entrega individual: Area do profissional

Aplicacao Django pequena para demonstrar a tela profissional. O model
`Disponibilidade` grava os horarios no SQLite do Django; a tela lista os
registros e permite desativar um horario sem apagar seu historico.

Esta entrega nao precisa de Firebase, credenciais, Node.js nem do backend da
API. O banco SQLite e criado localmente pelo Django.

No PowerShell:

```powershell
cd "C:\Users\filip\Nova pasta\saude-recife-frontend\django_app"
& "$env:LOCALAPPDATA\Programs\Python\Python313\python.exe" manage.py migrate
& .\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

Abra `http://127.0.0.1:8000/profissional/`. Use a aba "Cadastrar horarios"
para inserir um registro e "Minha agenda" para conferir o que foi salvo no
banco. A data usa `dd/mm/aaaa` e os horarios usam 24 horas (`HH:MM`).

Para validar a tela:

```powershell
& .\.venv\Scripts\python.exe manage.py test profissional
```
