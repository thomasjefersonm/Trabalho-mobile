<p align="center">
  <img src="assets/icon.png" alt="Ícone do app Luana Damazio" width="120" />
</p>

<h1 align="center">Luana Damazio · App Mobile</h1>

<p align="center">
  Aplicativo de agendamento e gestão para a clínica de <b>Fisioterapia e Pilates</b> da profissional Luana Damazio.
</p>

---

## 👥 Equipe

- Bruno Ghisi da Silva
- Karine de Abraham Louis
- Maria Luíza Arend da Silva
- Thomas Jeferson da Silva Maggi

## 🎯 Proposta

Hoje os agendamentos, exames e pagamentos da clínica passam por mensagens, papel e conferência manual. O **app Luana Damazio** reúne tudo no celular, com duas áreas:

**Paciente**
- Agendar fisioterapia, pilates ou ambos, escolhendo data e horário liberados pela profissional
- Acompanhar o status das consultas (pendente, confirmada, realizada)
- Enviar exames e receitas e ver as prescrições de exercícios
- Pagar por PIX ou informar pagamento em dinheiro

**Profissional**
- Painel do dia com consultas, pacientes e solicitações
- Aprovar, pedir informação ou recusar solicitações de agendamento
- Ficha e histórico de cada paciente
- Controle financeiro do mês
- **Copiloto clínico** com apoio de IA (Google Gemini)

Este repositório é o **projeto mobile**. Ele consome a mesma API do sistema web já existente
([Baah151/Projeto-integrador](https://github.com/Baah151/Projeto-integrador)), sem duplicar regra de negócio.

## 🎨 Protótipo

- **Figma (protótipo funcional):** https://www.figma.com/design/SN3kB45qVlDpfdsherNHVU
  - Botão **Apresentar ▶** → fluxos **App Paciente** e **App Profissional**
- **Nome do app:** Luana Damazio
- **Ícone:** `assets/icon.png` (monograma LD + assinatura da marca)

## 🛠️ Tecnologias

| Camada | Tecnologia |
| --- | --- |
| App mobile | React Native + **Expo SDK 58** |
| Linguagem | TypeScript |
| Navegação | Expo Router (rotas por arquivo, abas) |
| Sessão segura | expo-secure-store (token JWT) |
| Ícones | @expo/vector-icons (Ionicons) |
| API (reaproveitada) | Node.js + Express + TypeScript |
| Banco de dados | PostgreSQL no Supabase |
| IA | Google Gemini (Copiloto clínico, no backend) |
| Design e versionamento | Figma, Git e GitHub |

**Plataformas:** Android e iOS (Expo Go para testes; build com EAS). A API roda em servidor próprio publicado pelo Cloudflare Tunnel.

## 📁 Estrutura do projeto

```
Trabalho-mobile/
├─ assets/                 # ícone, ícone adaptativo do Android, splash
├─ src/
│  ├─ app/                 # telas (Expo Router: cada arquivo é uma rota)
│  │  ├─ _layout.tsx       # layout raiz + sessão
│  │  ├─ index.tsx         # redireciona para o login
│  │  ├─ login.tsx         # login de paciente e profissional
│  │  ├─ paciente/         # abas: início, agendar, documentos, financeiro, perfil
│  │  └─ profissional/     # abas: painel, agenda, solicitações, pacientes, financeiro
│  │     ├─ copiloto.tsx   # chat do Copiloto clínico
│  │     └─ paciente/[id].tsx  # ficha do paciente
│  ├─ components/          # Botão, Campo, Cartão, Opções, Selo de status, Tela
│  ├─ contexts/            # sessão do usuário logado
│  ├─ services/            # cliente da API e autenticação (JWT)
│  ├─ data/                # dados de demonstração (os mesmos do Figma)
│  ├─ theme/               # cores, espaçamentos e tipografia da marca
│  ├─ types/               # tipos do domínio (Agendamento, Pagamento…)
│  └─ utils/               # formatação de datas e valores
├─ app.json                # nome, ícone, splash e identificadores do app
├─ .env.example            # URL da API
└─ package.json
```

## ▶️ Como rodar

Pré-requisitos: Node.js (versão LTS) e o app **Expo Go** no celular.

```bash
npm install
cp .env.example .env    # opcional: preencha EXPO_PUBLIC_API_URL
npx expo start
```

Leia o QR Code com o Expo Go (Android) ou com a câmera (iOS).
Sem `EXPO_PUBLIC_API_URL`, o app abre em **modo demonstração**: é só tocar em **Entrar**.

Verificar tipos: `npm run typecheck`

## 🔌 Integração com a API

| Tela | Endpoint |
| --- | --- |
| Login paciente | `POST /api/paciente/auth/login` |
| Login profissional | `POST /api/auth/login` |
| Agendar | `GET /api/paciente/disponibilidade` · `POST /api/paciente/agendamentos` |
| Minhas consultas | `GET /api/paciente/agendamentos` |
| Documentos | `GET /api/paciente/documentos` |
| Financeiro (paciente) | `GET /api/paciente/financeiro` |
| Solicitações | `GET /api/solicitacoes` · `POST /api/agendamentos/:id/confirmar` |
| Copiloto | `POST /api/copiloto/conversas/mensagens` |

O login já chama a API quando `EXPO_PUBLIC_API_URL` está definida. As demais telas usam os dados de demonstração e estão marcadas com `TODO (Entrega 3)` no código.

## 📌 Status

- ✅ Proposta, protótipo funcional no Figma, nome e ícone do app
- ✅ Estrutura inicial do app: navegação, telas do paciente e da profissional, tema da marca
- ✅ Cliente da API com JWT e login integrado
- ⏳ Integrar as demais telas com a API (Entrega 3)
- ⏳ Upload de documentos, PIX copia e cola e notificações
