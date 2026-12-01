<p align="center">
  <img src="mobile/assets/icon.png" alt="Logo do app Luana Damazio" width="140">
</p>

<h1 align="center">Luana Damazio — Fisioterapia e Pilates</h1>

<p align="center">
  Aplicativo mobile para <b>pacientes</b> e para a <b>profissional</b> de uma clínica de Fisioterapia e Pilates:<br>
  agendamento de consultas, acompanhamento dos atendimentos, documentos, financeiro e um copiloto de IA para apoio clínico.
</p>

<p align="center">
  Projeto da disciplina <b>Soluções Mobile</b> (ABP) — Engenharia de Software, Unisatc, 5º semestre.<br>
  Professora: Mariane Joaquim Melo
</p>

## Integrantes

- BRUNO GHISI DA SILVA
- KARINE DE ABRAHAM LOUIS
- MARIA LUÍZA AREND DA SILVA
- THOMAS JEFERSON DA SILVA MAGGI

---

## O que o app faz

### Paciente
- Cadastro, login (com token) e recuperação de senha
- **Agendar** consultas escolhendo entre as datas e horários realmente disponíveis na agenda
- Acompanhar o status de cada solicitação (pendente, aprovada, ajuste solicitado, negada), conversar com a profissional e reenviar pedidos
- Enviar e consultar **documentos** (exames, receitas), com visualização de imagens dentro do app
- Consultar o **financeiro** (cobranças e pagamentos) e o histórico de atendimentos
- Dados pessoais protegidos por senha e contatos da clínica

### Profissional
- Cadastro, login e perfil protegido
- **Gerenciar agenda:** define o *expediente* (dias, horários, intervalos, duração e vagas) e **bloqueia** dias, períodos ou horários específicos
- **Solicitações:** aprovar, pedir ajuste ou negar, sempre com motivo
- **Pacientes (CRUD completo):** cadastrar, buscar, editar, excluir e abrir a ficha
- **Nova consulta** com busca de paciente e datas disponíveis
- Registrar sessões e controlar o **financeiro** (valor da sessão, recebimento, forma de pagamento)
- **Relatórios**, plano do paciente e **Copiloto IA** (Google Gemini) para apoio ao raciocínio clínico
- Abrir imagens e documentos enviados pelos pacientes

---

## Tecnologias

| Camada | Tecnologia |
|---|---|
| App | React Native 0.88 + Expo SDK 58, JavaScript, componentes funcionais |
| Navegação | React Navigation (native-stack e bottom-tabs) |
| Armazenamento local | AsyncStorage (token de login) |
| Back-end | Node.js + Express 5 + TypeScript |
| Autenticação | JWT (jsonwebtoken) + bcryptjs |
| Banco de dados | PostgreSQL (Supabase), driver `pg` |
| IA | Google Gemini (opcional, chave no `.env` do back-end) |

## Requisitos da disciplina

| Requisito | Onde está |
|---|---|
| Persistência de dados via back-end | `backend/` (Express) + PostgreSQL (`database/schema.sql`) |
| Mínimo de 6 telas | cerca de 30 telas entre paciente e profissional (`mobile/src/screens`) |
| UX amigável | abas, filtros, validações e mensagens de erro claras, indicadores de carregamento |
| Login e senha com token | JWT no back-end, token guardado com AsyncStorage |
| React Native + Expo | `mobile/package.json` e `mobile/app.json` |
| Nome e ícone personalizados | `mobile/app.json` e `mobile/assets/` |
| CRUD completo | Pacientes (criar, listar/buscar, editar, excluir) |
| Código em Git | este repositório |

---

## Estrutura do repositório

```
backend/    API Express + TypeScript (migrations automáticas ao iniciar)
database/   schema.sql (estrutura base, sem nenhum dado)
mobile/     App Expo (src/screens, components, services, utils, navigation)
```

---

## Como rodar

### Requisitos
- [Node.js](https://nodejs.org) LTS
- Emulador Android (Android Studio) **ou** o app Expo Go no celular
- Um banco PostgreSQL (por exemplo, um projeto grátis no [Supabase](https://supabase.com))

### Passo a passo

**1. Banco de dados.** No Supabase, crie um projeto e copie a connection string em *Connect → Session pooler* (troque `[YOUR-PASSWORD]` pela senha do banco).

**2. Back-end** (terminal 1)

```bash
cd backend
npm install
cp .env.example .env     # no Windows: copy .env.example .env
```

Edite o `.env`: preencha `DATABASE_URL` e `JWT_SECRET` (um texto longo e aleatório). Para a IA, preencha também `GEMINI_API_KEY` (chave grátis em https://aistudio.google.com/apikey). Depois:

```bash
npm run banco            # cria as tabelas (vazias)
npm run dev              # servidor em http://localhost:3000
```

Teste em `http://localhost:3000/api/health`.

**3. App** (terminal 2)

```bash
cd mobile
npm install
cp .env.example .env     # no Windows: copy .env.example .env
```

Em `EXPO_PUBLIC_API_URL` coloque:
- **Emulador Android:** `http://localhost:3000`
- **Celular (mesmo Wi-Fi do computador):** `http://IP-DO-COMPUTADOR:3000` (veja o IP com `ipconfig`)

```bash
npx expo start -c
```

**4. Abrir o app**
- **Emulador:** com o emulador aberto, rode `adb reverse tcp:3000 tcp:3000` e aperte **`a`** no terminal do Expo. (O `adb` fica em `%LOCALAPPDATA%\Android\Sdk\platform-tools\`.) Repita o `adb reverse` sempre que reiniciar o emulador.
- **Celular:** abra o Expo Go e escaneie o QR code. Se o Windows bloquear a conexão, libere a porta 3000 no firewall.

### Primeiro acesso
Na tela de login, toque em **Criar conta** e escolha *Paciente* ou *Profissional*. Como profissional, cadastre o expediente em **Agenda → Gerenciar agenda → Expediente**; a partir daí os pacientes veem as datas disponíveis em **Agendar**.

Também é possível criar a profissional pelo terminal:

```bash
cd backend
npm run criar-profissional -- "Nome Completo" CPF email senha
```

### Variáveis de ambiente

| Arquivo | Variável | Descrição |
|---|---|---|
| `backend/.env` | `DATABASE_URL` | connection string do PostgreSQL |
| | `JWT_SECRET` | segredo para assinar os tokens |
| | `SERVER_PORT` / `SERVER_HOST` | porta (3000) e host (0.0.0.0) |
| | `COPILOTO_IA_HABILITADA` / `GEMINI_API_KEY` | liga a IA e informa a chave |
| | `EMAIL_USER` / `EMAIL_PASS` | opcional, e-mail de recuperação de senha |
| `mobile/.env` | `EXPO_PUBLIC_API_URL` | endereço do back-end |

Os arquivos `.env` estão no `.gitignore` e **nunca** devem ser enviados ao repositório.

---

## Observações
- A IA é um apoio: a decisão clínica é sempre da profissional. No plano gratuito do Gemini, use apenas dados de teste.
- O cadastro de profissional é aberto, como na versão web do sistema.
