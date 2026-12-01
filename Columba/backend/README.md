# Backend Columba

## Instalação
1. Para uma instalação nova, execute `database/columa.sql`. **Atenção:** o script começa com `DROP DATABASE IF EXISTS columba`; ele apaga a base anterior e recria tudo. Faça backup antes de executar.
2. O script cria todas as tabelas e popula os estados e as aves migratórias; para dados antigos, não execute diretamente sem planejar uma migração e preservar os dados.
3. Copie `.env.example` para `.env` e preencha as credenciais.
4. Instale dependências com `npm install`.
5. Inicie com `npm run dev`.


## Recuperação e alteração de senha
- `POST /api/auth/recuperar-senha` recebe `{ "email": "..." }`.
- Em ambiente diferente de `production`, redefine a senha para `SENHA_PADRAO_RECUPERACAO` configurada no `.env` e marca `deve_trocar_senha = TRUE`.
- Para fins de desenvolvimento, a resposta inclui a senha temporária para que o fluxo possa ser testado. Não exponha esse comportamento em produção.
- `POST /api/auth/login` retorna JWT com a indicação de troca obrigatória.
- Enquanto a troca for obrigatória, as rotas privadas retornam HTTP 403, exceto `PATCH /api/auth/alterar-senha`, que recebe `{ "novaSenha": "..." }`.
- Após a alteração, o usuário deve fazer login novamente.
- Em produção, a rota de recuperação retorna HTTP 503 até que seja integrado um canal seguro de verificação/entrega (e-mail, SMS ou suporte autenticado). Uma senha padrão compartilhada não é segura para recuperação pública.

A senha normal e a nova senha devem ter pelo menos 12 caracteres, uma letra maiúscula, um número e um caractere especial.


## Exclusão de usuários
As FKs de cartas, postagens, amizades, notificações, bloqueios e controle de login definem como os registros relacionados são tratados na exclusão de um usuário. Excluir um usuário remove os dados dependentes, inclusive cartas e postagens relacionadas. Essa operação é definitiva e não possui recuperação; confirme a intenção antes de disponibilizá-la na interface.

## Estados, aves migratórias e seleção para cartas
- `estados` contém as 27 Unidades Federativas; o campo `usuarios.estado` guarda somente a sigla de duas letras (ex.: `SC`).
- `aves_estados` relaciona cada ave aos estados de ocorrência informados na tabela de referência do projeto.
- `GET /api/aves/destinatario/:id_usuario` lista somente aves com ocorrência cadastrada no estado do destinatário.
- A mesma regra é validada novamente no backend durante `POST /api/cartas`, portanto não depende apenas do filtro visual do frontend.
- Resistência e orientação usam a escala do anexo: 2 = Média, 3 = Alta e 4 = Muito alta. O valor 1 fica reservado para baixa. São estimativas de simulação.

## Consulta de CEP
- `GET /api/cep/:cep` consulta o ViaCEP e retorna `rua`, `bairro`, `cidade` e `estado` (sigla da UF).
- O formulário mantém o rótulo **Estado**, mas preenche o valor com a sigla retornada, como `SC`.

## Aves e chat
Não foi implementado chat em tempo real. As variações de aves são representadas pelos registros cadastrados na tabela `aves`; o backend mantém a consulta e a administração desses registros.

## Geolocalização e distância
No cadastro e na alteração do endereço, `geolocalizacaoService.js` consulta o Nominatim (OpenStreetMap) e salva latitude/longitude no registro do usuário. A distância usa Haversine (linha reta sobre a superfície terrestre), não uma rota real de voo. Respeite a política do Nominatim; para produção, implemente cache/filas ou contrate um provedor com condições adequadas de privacidade.

## Estimativa de tempo
A velocidade da tabela `aves` é interpretada em km/h. Como o questionário e o SQL não definem uma fórmula quantitativa para resistência e orientação, foi adotada uma regra inicial:
- fator de resistência: classificação 1 = `0.80`, 2 = `0.88`, 3 = `0.94`, 4 = `1.00`;
- fator de orientação: classificação 1 = `0.85`, 2 = `0.90`, 3 = `0.95`, 4 = `1.00`;
- velocidade efetiva = `velocidade * fator_resistencia * fator_orientacao`;
- minutos = `ceil(distancia_km / velocidade_efetiva * 60)`, mínimo de 1 minuto.

Os coeficientes são parâmetros de negócio sugeridos e devem ser validados com o responsável pelo projeto. A estimativa não considera clima, vento, pausas reais ou rotas de voo.

## Autenticação e administração
JWT com validade de 2 horas; senha bcrypt; após cinco tentativas inválidas, o e-mail fica bloqueado por dez minutos. A promoção de administrador é manual via SQL:

```sql
UPDATE usuarios SET tipo='ADMIN' WHERE email='seu-email@exemplo.com';
```

`GET /api/usuarios` é administrativo e retorna somente dados básicos, sem senha ou hash.

## Rotas principais
- `POST /api/auth/cadastro`, `POST /api/auth/login`, `POST /api/auth/recuperar-senha`, `PATCH /api/auth/alterar-senha`
- `GET/PUT/DELETE /api/usuarios/perfil`; `GET /api/usuarios` (ADMIN)
- `GET /api/aves`; `POST/PUT /api/aves` (ADMIN)
- `POST/GET /api/cartas` (GET aceita `?tipo=enviadas` ou `?tipo=recebidas`)
- `GET /api/postagens/:id/acompanhar`
- `GET/POST /api/amizades`; `POST /api/amizades/:id/bloquear`; `DELETE /api/amizades/:id/bloquear`
- `GET /api/notificacoes`; `PATCH /api/notificacoes/:id/lida`
- `POST /api/postagens/processar-entregas` (ADMIN; também executado automaticamente pelo servidor)

Todas as rotas privadas exigem `Authorization: Bearer <token>`.


## Armazenamento de imagens

O backend cria automaticamente as pastas `uploads/usuarios` e `uploads/aves` ao iniciar.
As imagens são enviadas por `multipart/form-data` e o MySQL armazena somente o caminho
público relativo (por exemplo, `/uploads/usuarios/arquivo.jpg`). O Express disponibiliza
os arquivos pela rota `/uploads`.

- Cadastro: campo `foto_perfil` na rota `POST /api/auth/cadastro`.
- Atualização de perfil: campo `foto_perfil` na rota `PUT /api/usuarios/perfil`.
- Cadastro/edição de ave (ADMIN): campo `imagem` nas rotas `POST /api/aves` e `PUT /api/aves/:id`.
- Formatos aceitos: JPG, PNG, WEBP e GIF; limite de 5 MB por imagem.

Faça backup da pasta `uploads` junto com o banco de dados. Se o backend for hospedado em
um ambiente com sistema de arquivos efêmero, configure armazenamento persistente antes
de colocar a aplicação em produção.

- Exclusão da própria conta: `DELETE /api/usuarios/perfil` (usuário autenticado).
- Exclusão de outro usuário: `DELETE /api/usuarios/:id` (somente ADMIN).
