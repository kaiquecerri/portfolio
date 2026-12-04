O Cash Manager é uma aplicação de gestão financeira com front-end em React + TypeScript e back-end em Node.js + Express, separados e conversando por uma API REST. Quando dois lados são independentes, surge a pergunta: **como o servidor sabe quem está fazendo cada requisição?**

Resolvi com **JWT** (JSON Web Token) e senhas protegidas com **bcrypt**. Aqui vai o que eu fiz e por quê.

## Senha nunca é guardada como senha

No cadastro, a senha é transformada em um *hash* antes de ir para o MySQL:

```js
const hashedPassword = await bcrypt.hash(password, 10);
const newUser = await userModel.createUser(name, email, hashedPassword);
```

O `10` é o custo do algoritmo: quanto maior, mais lento calcular o hash, o que atrapalha quem tenta adivinhar senhas em massa. E o hash não tem volta: nem eu consigo descobrir a senha de ninguém olhando o banco.

Antes disso, o back-end valida o que chega: formato do e-mail, e-mail já cadastrado, complexidade da senha e nome. **Validar só no front-end não basta**, porque qualquer pessoa pode chamar a API direto, sem passar pela tela.

## Login: conferir e entregar um token

No login, comparo a senha digitada com o hash salvo e, se bater, assino um token:

```js
const isPasswordValid = await bcrypt.compare(password, user.password_hash);
if (!isPasswordValid) {
  throw validation.createError('Password incorrect', 404);
}

const token = jwt.sign(
  { id: user.id, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: '7d' },
);

return res.json({ token, user: { id: user.id, username: user.username } });
```

O token carrega o `id` e o e-mail, é **assinado** com um segredo que só o servidor conhece e expira em 7 dias. Importante: o conteúdo do JWT é apenas *codificado*, não criptografado. Qualquer um consegue ler o que há dentro, então **nunca ponha senha ou dado sensível nele**. O que o segredo garante é que ninguém consegue alterá-lo sem o servidor perceber.

## Um middleware para proteger as rotas

Em vez de verificar o token em cada controlador, criei um middleware que roda antes das rotas protegidas:

```js
const loginRequired = (req, res, next) => {
  const { authorization } = req.headers;
  if (!authorization) {
    return res.status(401).json({ error: 'Token is required' });
  }

  const token = authorization.split(' ')[1]; // "Bearer <token>"

  try {
    const data = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: data.id, email: data.email };
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};
```

Daí em diante, os controladores usam `req.user.id` para buscar **apenas os dados daquele usuário**. Assim, o saldo, as transações e as categorias nunca vazam para outra conta.

## CORS: a pegadinha de front e back separados

Como o React roda em uma origem (porta) e a API em outra, o navegador bloqueia as chamadas por padrão. A solução foi habilitar o CORS no Express:

```js
app.use(cors());
app.use(express.json());
```

Em produção vale restringir o `cors()` para aceitar **apenas o domínio do front-end**, em vez de liberar para todo mundo.

## Tratamento de erros em um lugar só

Todos os controladores chamam `next(error)`, e um middleware final transforma em resposta HTTP com o status certo. Isso deixa as respostas de erro consistentes e evita repetir `try/catch` com `res.status(...)` em todo lugar.

## O que eu faria diferente

- **Não deixar valor padrão para o segredo do JWT.** Usei um fallback de desenvolvimento no código; em produção, se a variável faltar, a aplicação deveria **recusar iniciar** em vez de assinar tokens com um segredo conhecido.
- **Guardar o token com cuidado no front-end.** `localStorage` é simples, mas fica exposto a XSS. Cookies `HttpOnly` são uma alternativa mais segura.
- **Considerar *refresh tokens*** para expirar o acesso mais rápido sem forçar login toda hora.

## Resumo

Hash na senha, token assinado com validade, middleware para proteger rotas e validação no servidor. Com essas quatro peças, uma API simples já tem uma base de autenticação sólida, desde que os detalhes acima sejam levados a sério.

Código no [repositório do Cash Manager](https://github.com/kaiquecerri/cashmanager).
