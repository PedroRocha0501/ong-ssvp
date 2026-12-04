# ONG SSVP

Aplicação web desenvolvida para gerenciamento de voluntários, famílias assistidas, doações, estoque e assistências da ONG SSVP.

O projeto utiliza Vite+ no frontend, Node.js com Express no backend e MySQL para armazenamento dos dados.

## Pré-requisitos

- Node.js instalado
- pnpm instalado
- Git instalado
- MySQL Server 8.0 ou superior

## Instalação

1. Clone o repositório:

```bash
git clone https://github.com/PedroRocha0501/ong-ssvp.git
```

2. Acesse a pasta:

```bash
cd ong-ssvp
```

3. Instale as dependências:

```bash
pnpm install
```

4. Configure o banco de dados MySQL utilizando o arquivo `database/schema.sql` em uma instalação inicial.

Atenção: esse arquivo recria o banco de dados. Não execute novamente em um banco que já contenha dados importantes.

5. Cadastre o usuário de demonstração executando o arquivo `database/seed.sql` no MySQL Workbench, após criar o banco de dados.

**Credenciais para acessar o sistema:**

- E-mail: `demo@ssvp.com`
- Senha: `DemoSSVP2026!`

6. Crie o arquivo `.env` na raiz do projeto, utilizando o `.env.example` como referência.

Configure as variáveis de ambiente:

```env
PORT=3001
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha_do_mysql
DB_NAME=ong_ssvp
JWT_SECRET=sua_chave_secreta
```

A variável `JWT_SECRET` deve conter uma chave aleatória forte e privada. Não compartilhe esse valor nem envie o arquivo `.env` ao GitHub.

## Como executar

Abra dois terminais na pasta do projeto.

**Terminal 1 — Backend (API):**

```bash
pnpm run api
```

**Terminal 2 — Frontend:**

```bash
pnpm run dev
```

Acesse o endereço apresentado pelo Vite+ no navegador, normalmente:

http://localhost:5173

## Autenticação

O sistema utiliza autenticação com JSON Web Token (JWT).

- O acesso é realizado com e-mail e senha de um voluntário cadastrado.
- As senhas são armazenadas com hash utilizando bcrypt.
- Após o login, a API gera um token JWT com validade de uma hora.
- As rotas protegidas exigem o envio do token no cabeçalho `Authorization`, no formato `Bearer`.
- O botão Sair encerra a sessão removendo o token armazenado no navegador.

## Teste da API

Acesse:

http://localhost:3001/api/health

A resposta esperada é semelhante a:

```json
{
  "status": "ok",
  "app": "ONG SSVP",
  "hora": "2026-11-17T00:02:21.298Z"
}
```

## Tecnologias utilizadas

- Vite+
- HTML
- CSS
- JavaScript
- Node.js
- Express
- MySQL
- mysql2
- bcryptjs
- jsonwebtoken
- dotenv
- Git e GitHub
