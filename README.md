# Agri-Tech API

Esta é uma API RESTful para gerenciar empresas, campanhas, técnicos e produtores em um sistema de agri-tech.

## Configuração

### Pré-requisitos

- Node.js (>= 18)
- Docker e Docker Compose
- Express

### Instalação

1. Clone o repositório:
   ```bash
   git clone <URL_DO_REPOSITORIO>
   cd agri-tech
   ```

2. Instale as dependências do Node.js:
   ```bash
   npm install
   ```

3. Crie um arquivo `.env` na raiz do projeto com as seguintes configurações:
   ```env
   DB_USER=agri_user
   DB_HOST=localhost
   DB_DATABASE=database_name
   DB_PASSWORD=database_password
   DB_PORT=5432
   ```

4. Inicie o serviço do PostgreSQL com Docker Compose:
   ```bash
   docker compose up -d
   ```

4. Inicialize o banco de dados:
   ```bash
   bash scripts/init_db.sh
   ```

5. Inicie o servidor:
   ```bash
   npm start
   ```

## Endpoints da API

### Cadastro de Empresa
- **POST /empresas**
- Exemplo de uso com cURL:
  ```bash
  curl -X POST http://localhost:3000/empresas -H "Content-Type: application/json" -d '{"nome": "Empresa X", "cnpj": "12345678000195", "telefone": "123456789", "email": "contato@empresax.com"}'
  ```

### Cadastro de Campanha
- **POST /campanhas**
- Exemplo de uso com cURL:
  ```bash
  curl -X POST http://localhost:3000/campanhas -H "Content-Type: application/json" -d '{"nome": "Campanha Y", "empresa_id": 1, "data_inicio": "2025-01-01", "data_fim": "2025-12-31"}'
  ```

### Cadastro de Técnico
- **POST /tecnicos**
- Exemplo de uso com cURL:
  ```bash
  curl -X POST http://localhost:3000/tecnicos -H "Content-Type: application/json" -d '{"nome": "Técnico Z", "campanha_id": 1}'
  ```

### Cadastro de Produtor
- **POST /produtores**
- Exemplo de uso com cURL:
  ```bash
  curl -X POST http://localhost:3000/produtores -H "Content-Type: application/json" -d '{"nome": "Produtor A", "localizacao": "Local A"}'
  ```

### Atribuir Produtor a Técnico
- **POST /produtores/atribuir**
- Exemplo de uso com cURL:
  ```bash
  curl -X POST http://localhost:3000/produtores/atribuir -H "Content-Type: application/json" -d '{"produtor_id": 1, "tecnico_id": 1, "campanha_id": 1}'
  ```

### Transferir Produtor de Técnico
- **PUT /produtores/transferir**
- Exemplo de uso com cURL:
  ```bash
  curl -X PUT http://localhost:3000/produtores/transferir -H "Content-Type: application/json" -d '{"produtor_id": 1, "tecnico_antigo_id": 1, "tecnico_novo_id": 2, "campanha_id": 1}'
  ```

### Listar Produtores de um Técnico
- **GET /tecnicos/:id/produtores**
- Exemplo de uso com cURL:
  ```bash
  curl -X GET http://localhost:3000/tecnicos/1/produtores
  ```

## Otimizações SQL

- **Índices**: Foram criados índices para melhorar o desempenho das consultas.
- **Stored Procedures**: Implementada uma stored procedure para obter produtores por técnico.
- **Triggers**: Criado um trigger para atualizar automaticamente a data de transferência de produtores.

## Documentação da API

A documentação interativa da API está disponível através do Swagger. Você pode acessá-la em [http://localhost:3000/api-docs](http://localhost:3000/api-docs).

![Swagger UI](![alt text](image.png))


Para testar a API, você pode usar as instruções de cURL fornecidas acima ou importar as requisições para o Postman.
