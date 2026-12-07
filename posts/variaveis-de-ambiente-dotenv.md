Em quase todo projeto que fiz, há valores que **não podem ir para o GitHub**: o segredo do JWT no Cash Manager, o token do Mercado Pago no Sport Agora, a senha do banco. A solução padrão são as **variáveis de ambiente**. Neste artigo mostro como usá-las no Windows, onde o jeito de definir é diferente do tutorial típico de Linux.

## O jeito mais simples: arquivo `.env`

Com a biblioteca `dotenv` no Node.js, você cria um arquivo `.env` na raiz do back-end:

```
JWT_SECRET=um-valor-longo-e-aleatorio
DB_PASSWORD=minha-senha
MP_ACCESS_TOKEN=token-do-mercado-pago
```

E carrega no começo do `app.js`:

```js
require('dotenv').config();

const secret = process.env.JWT_SECRET;
```

O Cash Manager faz exatamente isso. A regra mais importante vem agora:

## O `.env` NUNCA vai para o Git

Adicione ao `.gitignore`:

```
.env
```

E crie um `.env.example`, com os nomes das variáveis e **valores falsos**, para quem clonar saber o que precisa preencher:

```
JWT_SECRET=troque-isto
DB_PASSWORD=troque-isto
```

Se um segredo já foi commitado, apagá-lo em um commit novo **não basta**, porque o histórico guarda tudo. Considere o valor vazado e **gere um novo**.

## Gerando um segredo forte

Em vez de digitar qualquer coisa, deixe o Node gerar:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Definindo variáveis no Windows

No bash você escreve `export NOME=valor`. No PowerShell, é diferente:

**Só para o terminal atual** (some ao fechá-lo):

```powershell
$env:JWT_SECRET = "valor"
node app.js
```

**Permanente para o seu usuário:**

```powershell
[Environment]::SetEnvironmentVariable("JWT_SECRET", "valor", "User")
```

O comando antigo `setx NOME valor` faz o mesmo. Em ambos os casos, a variável só aparece em terminais **abertos depois**.

Para ler no próprio PowerShell: `$env:JWT_SECRET`.

## Em produção

Nenhum arquivo `.env` sobe para o servidor. Plataformas como **Railway** e **Vercel** têm um painel de variáveis de ambiente: você cadastra os mesmos nomes lá, e o seu código continua lendo `process.env.NOME`.

## Falhe rápido se faltar algo

Um erro que cometi: deixar um valor padrão para o segredo. Se a variável faltar em produção, o app funciona com um segredo conhecido. O melhor é recusar a iniciar:

```js
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET não definido');
}
```

## Resumo

1. Segredos em `.env`, lido com `dotenv`.
2. `.env` no `.gitignore`, `.env.example` no repositório.
3. No Windows: `$env:NOME` ou `[Environment]::SetEnvironmentVariable`.
4. Em produção, use o painel da plataforma e recuse iniciar sem as variáveis.
