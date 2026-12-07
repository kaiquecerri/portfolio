Meus projetos de back-end (Cash Manager e Sport Agora) usam MySQL. Instalar o MySQL no Windows, com serviço, instalador e configurações, funciona, mas deixa o computador cheio de coisa. Hoje prefiro rodar o banco em um **contêiner Docker**: sobe em segundos, some sem deixar rastro e fica igual ao ambiente de produção.

## Pré-requisito

Docker Desktop instalado, usando o backend WSL 2:

```powershell
winget install --id Docker.DockerDesktop -e
```

Abra o Docker Desktop uma vez e espere o ícone indicar que está rodando.

## Subindo o MySQL

```powershell
docker run --name mysql-dev `
  -e MYSQL_ROOT_PASSWORD=senha-de-dev `
  -p 3306:3306 `
  -v mysql-data:/var/lib/mysql `
  -d mysql:8
```

O que cada parte faz:

- `--name mysql-dev`: nome para você achar o contêiner depois.
- `-e MYSQL_ROOT_PASSWORD`: senha do usuário `root`.
- `-p 3306:3306`: expõe a porta do banco para o seu computador.
- `-v mysql-data:/var/lib/mysql`: guarda os dados em um **volume**. Sem isso, apagar o contêiner apaga o banco.
- `-d`: roda em segundo plano.

Se você já tem um MySQL instalado usando a 3306, troque para `-p 3307:3306` e conecte na 3307.

## Criando as tabelas

O Cash Manager tem um `script.sql` que cria o banco e as tabelas. Copie para dentro do contêiner e execute:

```powershell
docker cp backend\config\script.sql mysql-dev:/script.sql
docker exec -i mysql-dev sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" < /script.sql'
```

Copiar o arquivo antes evita problemas de codificação ao redirecionar texto pelo PowerShell.

## Duas lições do esquema do Cash Manager

Ao modelar, aprendi duas coisas que valem para qualquer sistema financeiro:

- **Dinheiro em `DECIMAL`, nunca em `FLOAT`.** Usei `DECIMAL(10, 2)` nos valores das transações. `FLOAT` acumula erros de arredondamento, e `0.1 + 0.2` não dá `0.3`.
- **Escolha o que acontece ao apagar.** As transações do usuário usam `ON DELETE CASCADE` (apagou o usuário, apaga o que é dele), enquanto a categoria da transação usa `ON DELETE SET NULL` (apagou a categoria, a transação continua existindo, sem categoria).

## Comandos do dia a dia

```powershell
docker ps                    # contêineres rodando
docker stop mysql-dev        # para
docker start mysql-dev       # liga de novo, com os dados
docker exec -it mysql-dev mysql -uroot -p   # abre o cliente MySQL
```

## Conectando o back-end

Use as variáveis de ambiente do projeto:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=senha-de-dev
```

Essa senha é só de desenvolvimento. Em produção, use um usuário com permissões limitadas e uma senha forte, guardada nas variáveis de ambiente da plataforma.

## Resumo

1. `docker run` com volume sobe o MySQL em segundos.
2. Rode o `script.sql` copiando-o para o contêiner.
3. Valores monetários em `DECIMAL` e regras de `ON DELETE` pensadas com cuidado.
