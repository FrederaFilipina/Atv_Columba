# Columba

Aplicação web de correspondência entre amigos: os usuários podem se conectar, escrever cartas e acompanhar a viagem da ave mensageira escolhida.

O projeto é dividido em duas aplicações:

- `backend/`: API REST em Node.js, Express e MySQL.
- `frontend/`: interface em React, Vite e JavaScript.

## 1. Requisitos

Instale os seguintes programas antes de começar:

- **Node.js 22.12 ou superior** (ou Node.js 20.19 ou superior), com npm.
- **MySQL 8.0 ou superior**.
- Um editor de código, como Visual Studio Code.
- Navegador atualizado.

Confirme as instalações no terminal:

```bash
node --version
npm --version
mysql --version
```

## 2. Banco de dados

1. Inicie o serviço do MySQL.
2. Abra o MySQL Workbench ou um terminal conectado ao MySQL.
3. Execute o script `backend/database/columa.sql`.

Pelo terminal, a partir da pasta `Columba`, por exemplo:

```bash
mysql -u root -p < backend/database/columa.sql
```

O script cria o banco `columba`, suas tabelas, os estados brasileiros e os registros iniciais de aves.

> **Atenção:** o script contém `DROP DATABASE IF EXISTS columba` e recria o banco do zero. Executá-lo novamente apaga os dados que já estiverem nesse banco. Faça backup antes de executar em uma instalação que contenha dados importantes.

## 3. Configurar o backend

Abra um terminal na pasta `Columba/backend`:

```bash
cd backend
```

Crie o arquivo `.env` a partir do modelo:

**Windows PowerShell**
```powershell
Copy-Item .env.example .env
```

**Linux/macOS**
```bash
cp .env.example .env
```

Abra `backend/.env` e configure principalmente:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_NAME=columba
DB_PASSWORD=sua_senha_do_mysql

JWT_SECRET=coloque_aqui_uma_chave_aleatoria_forte
FRONTEND_URL=http://localhost:5173

SENHA_PADRAO_RECUPERACAO=defina_uma_senha_temporaria_forte
GEOCODING_USER_AGENT=ColumbaApp/1.0 (seu-email@exemplo.com)
```

Orientações:

- `DB_USER` e `DB_PASSWORD`: usuário e senha do MySQL.
- `JWT_SECRET`: substitua o valor de exemplo por uma chave aleatória, longa e privada. Não compartilhe nem envie o `.env` para o Git.
- `FRONTEND_URL`: endereço do frontend durante o desenvolvimento. Se usar outra porta, atualize esse valor.
- `SENHA_PADRAO_RECUPERACAO`: senha temporária usada pelo fluxo de recuperação em desenvolvimento.
- `GEOCODING_USER_AGENT`: informe um contato válido do responsável pelo projeto, conforme a política do serviço de geocodificação.

Instale as dependências e inicie a API:

```bash
npm install
npm run dev
```

A API ficará disponível em `http://localhost:3000`. Para verificar se iniciou, abra esse endereço no navegador. A resposta esperada é uma mensagem indicando que a API Columba está funcionando.

Para executar sem o modo de desenvolvimento, use `npm start`.

## 4. Configurar o frontend

**Mantenha o backend em execução** e abra um segundo terminal na pasta `Columba/frontend`:

```bash
cd frontend
npm install
npm run dev
```

O Vite exibirá o endereço local da aplicação, normalmente:

`http://localhost:5173`

Abra esse endereço no navegador.

O frontend usa `http://localhost:3000` como endereço padrão da API. Se a API estiver em outro endereço, crie `frontend/.env` com:

```env
VITE_API_URL=http://localhost:3000
```

Depois de alterar variáveis de ambiente do Vite, reinicie o servidor do frontend.

## 5. Executar o projeto no dia a dia

Sempre que for utilizar o Columba:

1. Inicie o MySQL.
2. Abra um terminal em `Columba/backend` e execute `npm run dev`.
3. Abra outro terminal em `Columba/frontend` e execute `npm run dev`.
4. Acesse `http://localhost:5173`.

Deixe os dois terminais abertos enquanto estiver usando a aplicação. Para encerrar cada servidor, pressione `Ctrl + C` no terminal correspondente.

## 6. Primeiro acesso e administrador

Crie uma conta pela tela de cadastro do Columba. Para conceder permissões administrativas a uma conta, execute no MySQL:

```sql
USE columba;
UPDATE usuarios
SET tipo = 'ADMIN'
WHERE email = 'seu-email@exemplo.com';
```

Substitua o e-mail pelo endereço da conta cadastrada. Depois, saia da aplicação e entre novamente para renovar o token com as permissões atualizadas.

## 7. Cartas e aves mensageiras

1. Cadastre-se e entre na aplicação.
2. Adicione amigos e aguarde que a amizade seja aceita.
3. Acesse a opção de escrever uma carta.
4. Selecione o destinatário. O sistema consulta as aves cadastradas para o estado informado no perfil dele.
5. Escolha uma ave nos cards horizontais. Cada card apresenta imagem, velocidade média, resistência e orientação.
6. Escreva a mensagem e envie a carta.

A compatibilidade por estado também é validada pelo backend no envio da carta. Portanto, a seleção visual não substitui a validação da API.

As imagens de aves são servidas pela pasta `backend/uploads/aves`. Para cadastrar ou atualizar imagens, utilize a administração de aves. O banco armazena o caminho público relativo da imagem. Se uma ave não tiver imagem cadastrada ou o arquivo não existir, a interface apresenta um espaço reservado.

## 8. Comandos úteis

### Backend

```bash
npm install
npm run dev
npm start
```

### Frontend

```bash
npm install
npm run dev
npm run build
npm run preview
npm run lint
```

## 9. Problemas comuns

**A API não conecta ao MySQL**

- Confirme se o serviço MySQL está iniciado.
- Verifique `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` e `DB_NAME` no `backend/.env`.
- Confirme se o banco `columba` foi criado executando o script SQL.

**O navegador não consegue acessar a API**

- Confirme se o backend está rodando na porta configurada em `PORT`.
- Verifique se `VITE_API_URL` aponta para o endereço correto.
- Confira `FRONTEND_URL` no backend e reinicie os servidores após mudar configurações.

**Não aparecem amigos para selecionar**

- É necessário que exista uma amizade com status aceito.
- Confira a área de amizades e conclua a aceitação do pedido.

**Não aparecem aves depois de selecionar o destinatário**

- Confira se o estado está preenchido corretamente no perfil do destinatário.
- A lista mostra apenas aves com ocorrência cadastrada para a sigla daquele estado na tabela `aves_estados`.
- Verifique se existem aves disponíveis e relacionadas ao estado.

**A imagem de uma ave não carrega**

- Confirme se o caminho salvo em `aves.imagem` corresponde a um arquivo existente em `backend/uploads/aves`.
- Confira se o caminho público começa com `/uploads/aves/`.
- Verifique se o backend está em execução.

**A porta já está em uso**

Feche o processo que está utilizando a porta ou configure outra porta no backend e ajuste `FRONTEND_URL` e `VITE_API_URL` de acordo.

## 10. Cuidados antes de publicar

- Não publique arquivos `.env`, senhas ou chaves privadas.
- Não utilize credenciais de desenvolvimento em produção.
- Configure HTTPS, armazenamento persistente para uploads e uma estratégia segura de recuperação de senha.
- Faça backup do banco de dados e da pasta `backend/uploads`.
- A recuperação de senha descrita no backend é voltada ao ambiente de desenvolvimento; antes de publicar, integre um canal seguro de verificação e entrega.
- A estimativa de viagem é uma simulação baseada nos parâmetros cadastrados, não uma previsão de rota real de voo.
