-- ============================================================
-- BANCO DE DADOS COLUMBA - INSTALAÇÃO DO ZERO
-- MySQL 8.0+
-- ============================================================
DROP DATABASE IF EXISTS columba;
CREATE DATABASE columba CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE columba;

CREATE TABLE estados (
    sigla CHAR(2) PRIMARY KEY,
    nome VARCHAR(30) NOT NULL UNIQUE
) ENGINE=InnoDB;

INSERT INTO estados (sigla, nome) VALUES
('AC','Acre'),('AL','Alagoas'),('AP','Amapá'),('AM','Amazonas'),('BA','Bahia'),
('CE','Ceará'),('DF','Distrito Federal'),('ES','Espírito Santo'),('GO','Goiás'),
('MA','Maranhão'),('MT','Mato Grosso'),('MS','Mato Grosso do Sul'),('MG','Minas Gerais'),
('PA','Pará'),('PB','Paraíba'),('PR','Paraná'),('PE','Pernambuco'),('PI','Piauí'),
('RJ','Rio de Janeiro'),('RN','Rio Grande do Norte'),('RS','Rio Grande do Sul'),
('RO','Rondônia'),('RR','Roraima'),('SC','Santa Catarina'),('SP','São Paulo'),
('SE','Sergipe'),('TO','Tocantins');

CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    deve_trocar_senha BOOLEAN NOT NULL DEFAULT FALSE,
    foto_perfil VARCHAR(255),
    tipo ENUM('USER','ADMIN') NOT NULL DEFAULT 'USER',
    cep VARCHAR(9), rua VARCHAR(150), numero VARCHAR(20), bairro VARCHAR(100),
    cidade VARCHAR(100), estado CHAR(2), pais VARCHAR(100) DEFAULT 'Brasil',
    latitude DECIMAL(10,7), longitude DECIMAL(10,7),
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuarios_estado FOREIGN KEY (estado) REFERENCES estados(sigla)
) ENGINE=InnoDB;

CREATE TABLE controle_login (
    email VARCHAR(150) PRIMARY KEY,
    tentativas INT NOT NULL DEFAULT 0,
    bloqueado_ate DATETIME NULL
) ENGINE=InnoDB;

CREATE TABLE bloqueios (
    id_bloqueio INT AUTO_INCREMENT PRIMARY KEY,
    id_bloqueador INT NOT NULL,
    id_bloqueado INT NOT NULL,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_bloqueio (id_bloqueador,id_bloqueado),
    CONSTRAINT fk_bloqueador FOREIGN KEY (id_bloqueador) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_bloqueado FOREIGN KEY (id_bloqueado) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE aves (
    id_ave INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL UNIQUE,
    regiao_migracao VARCHAR(150) NOT NULL,
    imagem VARCHAR(255),
    velocidade DECIMAL(5,2) NOT NULL,
    resistencia TINYINT UNSIGNED NOT NULL,
    orientacao TINYINT UNSIGNED NOT NULL,
    disponivel BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT chk_aves_velocidade CHECK (velocidade > 0),
    CONSTRAINT chk_aves_resistencia CHECK (resistencia BETWEEN 1 AND 4),
    CONSTRAINT chk_aves_orientacao CHECK (orientacao BETWEEN 1 AND 4)
) ENGINE=InnoDB;

CREATE TABLE aves_estados (
    id_ave INT NOT NULL,
    sigla_estado CHAR(2) NOT NULL,
    PRIMARY KEY (id_ave,sigla_estado),
    CONSTRAINT fk_aves_estados_ave FOREIGN KEY (id_ave) REFERENCES aves(id_ave) ON DELETE CASCADE,
    CONSTRAINT fk_aves_estados_estado FOREIGN KEY (sigla_estado) REFERENCES estados(sigla)
) ENGINE=InnoDB;

-- Dados de referência fornecidos no arquivo aves_migratorias_florianopolis_columba.md.
-- Resistência e orientação são classificações estimadas para simulação.
INSERT INTO aves (nome,regiao_migracao,imagem,velocidade,resistencia,orientacao,disponivel) VALUES
('Suiriri Melancholicus','Norte','backend/uploads/aves/suiriri1.png',30.00,3,3,TRUE),
('Suiriri Albogularis','Norte','backend/uploads/aves/suiriri2.png',35.00,3,3,TRUE),
('Suiriri Rixosa','Norte','backend/uploads/aves/suiriri3.png',40.00,3,3,TRUE),
('Gavião-tesoura','Norte e Centro-Oeste','backend/uploads/aves/gaviaotesoura.png',45.00,4,4,TRUE),
('Juruviara','Norte','backend/uploads/aves/juruviara.png',25.00,2,3,TRUE),
('Bem-te-vi-rajado Maculatus','Norte e Centro-Oeste','backend/uploads/aves/bemtevirajado1.png',20.00,2,3,TRUE),
('Bem-te-vi-rajado Solitarius','Norte e Centro-Oeste','backend/uploads/aves/bemtevirajado2.png',35.00,2,3,TRUE),
('Batuíra-de-bando','Norte, Nordeste e litoral brasileiro','backend/uploads/aves/batuiradebando.png',45.00,4,4,TRUE),
('Maçarico-de-perna-amarela','Norte, Nordeste e litoral brasileiro','backend/uploads/aves/macaricodepernaamarela.png',50.00,4,4,TRUE),
('Maçarico-galego','Norte, Nordeste e litoral brasileiro','backend/uploads/aves/macaricogalego.png',50.00,4,4,TRUE),
('Maçarico-pintado','Norte, Nordeste e litoral brasileiro','backend/uploads/aves/macaricopintado.png',40.00,3,4,TRUE),
('Trinta-réis-de-bando','Norte, Nordeste e litoral brasileiro','backend/uploads/aves/trintareisdebando.png',40.00,3,3,TRUE);

INSERT INTO aves_estados (id_ave,sigla_estado)
SELECT a.id_ave, e.sigla_estado
FROM aves a
JOIN (
 SELECT 'Suiriri Melancholicus' ave,'AC,AM,AP,PA,RO,RR,TO' estados UNION ALL
 SELECT 'Suiriri Albogularis' ave,'AC,AM,AP,PA,RO,RR,TO' estados UNION ALL
 SELECT 'Suiriri Rixosa' ave,'AC,AM,AP,PA,RO,RR,TO' estados UNION ALL
 SELECT 'Gavião-tesoura','AC,AM,PA,RO,MT,MS,GO,DF' UNION ALL
 SELECT 'Juruviara','AC,AM,AP,PA,RO,RR' UNION ALL
 SELECT 'Bem-te-vi-rajado Maculatus','AC,AM,PA,RO,MT,MS,GO' UNION ALL
 SELECT 'Bem-te-vi-rajado Solitarius','AC,AM,PA,RO,MT,MS,GO' UNION ALL
 SELECT 'Batuíra-de-bando','AP,PA,MA,PI,CE,RN,PB,PE,AL,SE,BA,ES,RJ,SP,PR,SC,RS' UNION ALL
 SELECT 'Maçarico-de-perna-amarela','AP,PA,MA,PI,CE,RN,PB,PE,BA,ES,RJ,SP,PR,SC,RS' UNION ALL
 SELECT 'Maçarico-galego','AP,PA,MA,PI,CE,RN,PB,PE,BA,ES,RJ,SP,SC' UNION ALL
 SELECT 'Maçarico-pintado','AP,PA,MA,PI,CE,RN,PB,PE,BA,ES,RJ,SP,PR,SC,RS' UNION ALL
 SELECT 'Trinta-réis-de-bando','AP,PA,MA,PI,CE,RN,PB,PE,BA,ES,RJ,SP,PR,SC,RS'
) mapa ON mapa.ave=a.nome
JOIN JSON_TABLE(CONCAT('["',REPLACE(mapa.estados,',','","'),'"]'),'$[*]' COLUMNS(sigla_estado CHAR(2) PATH '$')) e;

CREATE TABLE cartas (
    id_carta INT AUTO_INCREMENT PRIMARY KEY,
    id_remetente INT NOT NULL,
    id_destinatario INT NOT NULL,
    id_carta_resposta INT NULL,
    conteudo TEXT NOT NULL,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cartas_remetente FOREIGN KEY (id_remetente) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_cartas_destinatario FOREIGN KEY (id_destinatario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_cartas_resposta FOREIGN KEY (id_carta_resposta) REFERENCES cartas(id_carta) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE postagens (
    id_postagem INT AUTO_INCREMENT PRIMARY KEY,
    id_carta INT NOT NULL UNIQUE,
    id_ave INT NOT NULL,
    status VARCHAR(30) DEFAULT 'AGUARDANDO',
    distancia_km DECIMAL(10,2), tempo_estimado_min INT,
    data_envio DATETIME DEFAULT CURRENT_TIMESTAMP,
    previsao_entrega DATETIME, data_entrega DATETIME,
    CONSTRAINT fk_postagens_carta FOREIGN KEY (id_carta) REFERENCES cartas(id_carta) ON DELETE CASCADE,
    CONSTRAINT fk_postagens_ave FOREIGN KEY (id_ave) REFERENCES aves(id_ave)
) ENGINE=InnoDB;

CREATE TABLE amizades (
    id_amizade INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL, id_amigo INT NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDENTE', data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_amizade (id_usuario,id_amigo),
    CONSTRAINT fk_amizades_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_amizades_amigo FOREIGN KEY (id_amigo) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE notificacoes (
    id_notificacao INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL, id_carta INT NULL, id_postagem INT NULL,
    titulo VARCHAR(100) NOT NULL, mensagem TEXT NOT NULL,
    lida BOOLEAN DEFAULT FALSE, data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notificacoes_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_notificacoes_carta FOREIGN KEY (id_carta) REFERENCES cartas(id_carta) ON DELETE CASCADE,
    CONSTRAINT fk_notificacoes_postagem FOREIGN KEY (id_postagem) REFERENCES postagens(id_postagem) ON DELETE CASCADE
) ENGINE=InnoDB;

