# Frontend Columba

A interface do Columba utiliza React, Vite e JavaScript.

Consulte o [README principal](../README.md) para ver o passo a passo completo de instalação do MySQL, configuração do backend e execução da aplicação.

## Executar somente o frontend

Com o backend já configurado e em execução:

```bash
npm install
npm run dev
```

Acesse o endereço exibido pelo Vite, normalmente `http://localhost:5173`.

Por padrão, as chamadas à API são direcionadas para `http://localhost:3000`. Para alterar esse endereço, crie um arquivo `.env` nesta pasta:

```env
VITE_API_URL=http://localhost:3000
```

Após modificar variáveis de ambiente, reinicie o servidor do Vite.

## Outros comandos

```bash
npm run build
npm run preview
npm run lint
```

## Consulta de CEP

O frontend consulta `GET /api/cep/:cep` após o preenchimento dos oito dígitos. Rua, bairro, cidade e Estado são preenchidos automaticamente; Estado recebe a sigla da UF (ex.: SC).
