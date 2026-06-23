# task-api

Projeto de estudo focado em **comunicação entre containers Docker**, usando como exemplo prático uma API simples de gerenciamento de tarefas (CRUD) conectada a um banco MongoDB, cada um rodando no seu próprio container.

O objetivo aqui não é a API em si, mas entender **como containers conversam entre si e com o mundo fora do Docker**.

## Objetivo do estudo

Praticar os conceitos de rede (networking) no Docker explorando os diferentes cenários de comunicação:

1. Container → Internet (www)
2. Container → máquina local (host)
3. Container → outro container (via IP)
4. Container → outro container (via rede Docker + nome do container)

Este projeto implementa e demonstra o **cenário 4**, que é a abordagem recomendada quando se tem dois ou mais containers que precisam se comunicar.

## O que eu aprendi

### 1. Container → www
Requisições de um container para a internet funcionam **sem nenhuma configuração adicional**. O Docker já libera esse tipo de saída por padrão.

### 2. Container → máquina local (host)
Para um container acessar algo que está rodando na sua máquina (fora do Docker), em vez de `localhost`, usa-se:

```
host.docker.internal
```

Build e execução básica de um container:

```bash
docker build -t nome-da-imagem .
docker run --name nome-do-container -p 3000:3000 --rm nome-da-imagem
```

### 3. Container → Container (via IP)
É possível fazer um container se comunicar com outro referenciando diretamente o **endereço IP** do container de destino. Funciona, mas não é prático, já que esse IP pode mudar.

### 4. Container → Container (via rede Docker)
A forma recomendada de conectar dois ou mais containers é:

1. Criar uma rede Docker;
2. Colocar os containers nessa mesma rede;
3. Usar o **nome do container** no lugar do `localhost`/IP para fazer a conexão entre eles.

```bash
docker network create nome-da-network

docker run --name nome-do-container -p 3000:3000 --rm --network nome-da-network nome-da-imagem
```

Foi essa a estratégia usada neste projeto.

## Arquitetura do projeto

```
container ------> container
  api              mongo-db
(express)         (mongodb)
```

- **mongo-db**: container rodando o MongoDB, responsável por armazenar as tasks.
- **api**: container Node.js/Express, responsável por expor as rotas da aplicação e se conectar ao MongoDB usando o **nome do container** (`mongo-db`) como host de conexão, em vez de `localhost`.

String de conexão usada na API:

```js
const MONGO_URI = "mongodb://mongo-db:27017/tasks-db";
```

Aqui está o ponto-chave do aprendizado: `mongo-db` é o **nome do container** do MongoDB na rede Docker criada — é isso que permite a API "encontrar" o banco sem precisar saber o IP dele.

## Tecnologias utilizadas

- Node.js
- Express
- MongoDB
- Mongoose
- Docker

## Funcionalidades da API

CRUD simples de tarefas:

| Método | Rota       | Descrição                          |
|--------|------------|-------------------------------------|
| GET    | `/`        | Lista todas as tarefas              |
| POST   | `/`        | Cria uma nova tarefa                |
| PUT    | `/:id`     | Alterna o status `completed`        |
| DELETE | `/:id`     | Remove uma tarefa                   |

### Modelo de dados (Task)

```js
{
  title: String,
  completed: Boolean // default: false
}
```

## Como rodar o projeto

> Pré-requisito: Docker instalado.

### 1. Criar a rede Docker

```bash
docker network create task-network
```

### 2. Subir o container do MongoDB na rede criada

```bash
docker run --name mongo-db --network task-network -d mongo
```

### 3. Buildar a imagem da API

Dentro da pasta do projeto (onde está o `Dockerfile`):

```bash
docker build -t task-api .
```

### 4. Subir o container da API na mesma rede

```bash
docker run --name task-api-container -p 3000:3000 --rm --network task-network task-api
```

### 5. Testar

A API estará disponível em:

```
http://localhost:3000
```

---

Projeto de estudo pessoal, com foco em entender networking entre containers Docker na prática.
