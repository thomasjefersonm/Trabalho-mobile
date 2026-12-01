# Luana Damazio — App Mobile (ABP Soluções Mobile)

App para pacientes e para a profissional da clínica de Fisioterapia e Pilates da Luana Damazio.
React Native + Expo (JavaScript), com back-end próprio (Node/Express) e banco PostgreSQL.

**Grupo:** Bruno Ghisi da Silva, Karine de Abraham Louis, Maria Luíza Arend da Silva, Thomas Jeferson da Silva Maggi — Unisatc, Engenharia de Software, 5º semestre. Prof.ª Mariane Joaquim Melo.

## Requisitos da disciplina

| Requisito | Onde está |
|---|---|
| Persistência de dados via back-end | `../backend` (Express) + PostgreSQL (`../database/schema.sql`) |
| Mínimo 6 telas | Login, Cadastro, Recuperar senha, Início, Agendar, Documentos, Financeiro, Dados pessoais (paciente); Painel, Agenda, Pacientes, Solicitações, Nova consulta, Gerenciar agenda, Relatórios, Copiloto IA… (profissional) |
| UX amigável | Navegação por abas, filtros, mensagens de erro claras, indicadores de carregamento |
| Login/senha + token | JWT no back-end; token guardado com AsyncStorage |
| React Native + Expo | `package.json` / `app.json` |
| Nome e ícone personalizados | `app.json` + `assets/` |
| CRUD completo | Pacientes (criar, listar/buscar, editar, excluir); também agendamentos, documentos, bloqueios e expediente |
| Código em Git | ver "Git" abaixo |

## Correções pedidas pela professora

1. **Dados fora do código / banco de dados:** não há dados fictícios; tudo vem do PostgreSQL. As tabelas nascem vazias (`npm run banco`).
2. **Abrir imagens e documentos do paciente:** imagens abrem dentro do app (com compartilhar); PDFs e outros arquivos abrem pelo compartilhamento do celular.
3. **Tudo funcionando:** cadastro e login para paciente e profissional, agenda, solicitações, financeiro, documentos, relatórios e IA.
4. **Somente bloquear horários:** a agenda funciona por *expediente* (regras semanais) e a profissional **bloqueia** dia, período ou horário (tela *Gerenciar agenda*). Não existe mais "liberar horário".
5. **Nova consulta sem pacientes na busca:** a lista só aparece depois de digitar ao menos 2 letras.
6. **Datas da nova consulta:** vêm da disponibilidade real da agenda (todas as datas com vaga, em rolagem horizontal).
7. **Regras de caracteres:** nome, e-mail, CPF (com dígitos verificadores), telefone, CEP, UF, endereço, datas e senha são validados no app com os mesmos limites do back-end.

## Como rodar

### 1) Banco de dados (escolha um)
- **Supabase (grátis):** crie um projeto e copie a *Connection string* (URI) em *Project Settings → Database*.
- **Postgres local:** crie um banco vazio, ex.: `createdb luana`.

### 2) Back-end
```bash
cd backend
npm install
cp .env.example .env      # preencha DATABASE_URL, JWT_SECRET e (opcional) GEMINI_API_KEY
npm run banco             # cria as tabelas (vazias)
npm run dev               # sobe em http://localhost:3000
```
Teste: abra `http://localhost:3000/api/health`.

A **IA (Copiloto)** usa o Gemini: gere uma chave grátis em https://aistudio.google.com/apikey e coloque em `GEMINI_API_KEY` no `.env` do back-end (nunca no app nem no Git).

### 3) App
```bash
cd mobile
npm install
npm run deps              # instala as bibliotecas do Expo nas versões corretas
cp .env.example .env      # EXPO_PUBLIC_API_URL=http://IP-DO-PC:3000
npx expo start
```
Abra no celular com o app **Expo Go** (celular e PC na mesma rede Wi-Fi). Se a rede bloquear, use um túnel (ngrok/cloudflared) e coloque a URL pública em `EXPO_PUBLIC_API_URL`.

### 4) Primeiro acesso
- Na tela de login, toque em **Criar conta** e escolha *Paciente* ou *Profissional*.
- Alternativa para criar a profissional pelo terminal:
  `npm run criar-profissional -- "Nome Completo" CPF email senha` (dentro de `backend`).
- Como profissional: em **Agenda → Gerenciar agenda → Expediente**, cadastre os dias/horários de atendimento. Os pacientes passam a ver as datas disponíveis em **Agendar**.

## Git
```bash
git init
git add .
git commit -m "App mobile Luana Damazio v3"
git branch -M main
git remote add origin <URL-DO-REPOSITORIO>
git push -u origin main
```
Os arquivos `.env` já estão no `.gitignore`.

## Estrutura
```
backend/   API Express + TypeScript (migrations automáticas ao iniciar)
database/  schema.sql (estrutura base, sem dados)
mobile/    App Expo (src/screens, components, services, utils, navigation)
```
