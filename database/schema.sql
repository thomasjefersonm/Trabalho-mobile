-- ============================================================
-- Banco de dados do sistema Luana Damazio (PostgreSQL)
-- Estrutura BASE, sem nenhum dado: as tabelas nascem vazias.
-- O backend completa o restante (sessões, faturamento, bloqueios,
-- trâmites, copiloto...) sozinho ao iniciar (src/config/migrations.ts).
-- Para criar tudo de uma vez:  cd backend && npm run banco
-- ============================================================

CREATE TABLE paciente (
    id_paciente     SERIAL PRIMARY KEY,
    nome            VARCHAR(100) NOT NULL,
    cpf             VARCHAR(14)  UNIQUE NOT NULL,
    nascimento      DATE         NOT NULL,
    email           VARCHAR(120) UNIQUE NOT NULL,
    telefone        VARCHAR(20)  NOT NULL,
    senha           VARCHAR(255) NOT NULL,
    cep             VARCHAR(9),
    logradouro      VARCHAR(120),
    numero          VARCHAR(10),
    bairro          VARCHAR(80),
    complemento     VARCHAR(120),
    cidade          VARCHAR(80),
    estado          CHAR(2)
);

CREATE TABLE profissional (
    id_profissional SERIAL PRIMARY KEY,
    nome            VARCHAR(100) NOT NULL,
    cpf             VARCHAR(14)  UNIQUE NOT NULL,
    nascimento      DATE         NOT NULL,
    email           VARCHAR(120) UNIQUE NOT NULL,
    telefone        VARCHAR(20)  NOT NULL,
    senha           VARCHAR(255) NOT NULL,
    cep             VARCHAR(9),
    logradouro      VARCHAR(120),
    numero          VARCHAR(10),
    bairro          VARCHAR(80),
    complemento     VARCHAR(120),
    cidade          VARCHAR(80),
    estado          CHAR(2)
);

CREATE TABLE agendamento (
    id_agendamento  SERIAL PRIMARY KEY,
    id_paciente     INT NOT NULL,
    id_profissional INT NOT NULL,
    data_consulta   DATE NOT NULL,
    horario         TIME NOT NULL,
    status          VARCHAR(30),
    observacoes     TEXT,
    exame_anexo     VARCHAR(255),
    CONSTRAINT fk_agendamento_paciente
        FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente),
    CONSTRAINT fk_agendamento_profissional
        FOREIGN KEY (id_profissional) REFERENCES profissional(id_profissional)
);

CREATE TABLE consulta (
    id_consulta      SERIAL PRIMARY KEY,
    id_agendamento   INT NOT NULL,
    diagnostico      TEXT,
    prescricao       TEXT,
    observacoes      TEXT,
    data_finalizacao TIMESTAMP,
    CONSTRAINT fk_consulta_agendamento
        FOREIGN KEY (id_agendamento) REFERENCES agendamento(id_agendamento)
);

CREATE TABLE documento (
    id_documento  SERIAL PRIMARY KEY,
    id_paciente   INT NOT NULL,
    nome_arquivo  VARCHAR(255),
    tipo_arquivo  VARCHAR(50),
    data_upload   TIMESTAMP,
    arquivo       VARCHAR(255),
    CONSTRAINT fk_documento_paciente
        FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente)
);

CREATE TABLE financeiro (
    id_financeiro    SERIAL PRIMARY KEY,
    id_consulta      INT NOT NULL,
    valor            DECIMAL(10,2),
    forma_pagamento  VARCHAR(50),
    status_pagamento VARCHAR(30),
    data_pagamento   TIMESTAMP,
    CONSTRAINT fk_financeiro_consulta
        FOREIGN KEY (id_consulta) REFERENCES consulta(id_consulta)
);

CREATE TABLE historico (
    id_historico  SERIAL PRIMARY KEY,
    id_paciente   INT NOT NULL,
    id_consulta   INT NOT NULL,
    descricao     TEXT,
    data_registro TIMESTAMP,
    CONSTRAINT fk_historico_paciente
        FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente),
    CONSTRAINT fk_historico_consulta
        FOREIGN KEY (id_consulta) REFERENCES consulta(id_consulta)
);

CREATE TABLE solicitacao (
    id_solicitacao  SERIAL PRIMARY KEY,
    id_profissional INT NOT NULL,
    id_paciente     INT,
    titulo          VARCHAR(200) NOT NULL,
    descricao       TEXT,
    status          VARCHAR(30) DEFAULT 'Pendente',
    resposta        TEXT,
    data_criacao    TIMESTAMP DEFAULT NOW(),
    data_resposta   TIMESTAMP,
    CONSTRAINT fk_solicitacao_profissional
        FOREIGN KEY (id_profissional) REFERENCES profissional(id_profissional),
    CONSTRAINT fk_solicitacao_paciente
        FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente)
);

CREATE TABLE disponibilidade_agenda (
    id_disponibilidade SERIAL PRIMARY KEY,
    id_profissional    INT NOT NULL,
    data_disponivel    DATE,
    horario            TIME,
    vagas              INT,
    CONSTRAINT fk_disponibilidade_profissional
        FOREIGN KEY (id_profissional) REFERENCES profissional(id_profissional)
);
