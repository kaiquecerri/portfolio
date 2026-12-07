No Sport Agora, quem se cadastra recebe um e-mail com um botão para **ativar a conta**, e quem esquece a senha recebe outro para redefini-la. Neste artigo explico como montamos isso com o **Nodemailer** e um **token JWT** dentro do link, e o que eu ajustaria hoje.

## O fluxo de ativação

1. O usuário preenche o cadastro.
2. O servidor salva o usuário com `status: 0` (ainda inativo) e a senha já com hash.
3. O servidor gera um **token JWT** com o id do usuário.
4. Um e-mail é enviado com um link contendo esse token.
5. Ao clicar, uma rota valida o token e ativa a conta.

A vantagem do JWT aqui: o servidor não precisa guardar uma tabela de "tokens de ativação". O próprio token carrega o id e uma assinatura que prova que foi o servidor quem o criou.

```js
const token = jwt.sign({ userId: novoUsuario }, process.env.SECRET_KEY);

const html = require('../helpers/email-ativar-conta')(process.env.URL_BASE, token, nome);
enviarEmail(email, 'Cadastro no site SportAgora', null, html, callback);
```

E, na rota de ativação, o token é verificado:

```js
const token = req.query.token;
const decoded = jwt.verify(token, process.env.SECRET_KEY);
// com o id em decoded.userId, a conta é ativada no banco
```

## Enviando com o Nodemailer

O envio fica em um helper reutilizável. A configuração usa o Gmail:

```js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.SECRET_KEY, // senha de app, não a senha da conta
  },
});
```

Dois detalhes importantes:

- **Senha de app.** O Gmail não aceita mais a senha normal da conta para esse uso. Você ativa a verificação em duas etapas e gera uma "senha de app" só para o sistema. Se ela vazar, você revoga só ela.
- **Credenciais em variáveis de ambiente,** nunca no código.

## O e-mail em HTML

O corpo do e-mail é uma função que recebe o nome, o link e o token e devolve uma string de HTML:

```js
module.exports = (url, token, nome) => {
  return `<!DOCTYPE html> ... <h1>Bem-vindo(a) ${nome}!</h1> ...`;
};
```

E-mail HTML é uma época anterior da web: usa **tabelas** para o layout e **estilos inline**, porque muitos clientes de e-mail ignoram CSS externo. O visual segue as cores do site, com um botão destacado para a ação.

## O que eu melhoraria hoje

Revisando o código com mais calma, vejo três pontos:

1. **O token não expira.** `jwt.sign` sem `expiresIn` gera um link de ativação válido para sempre. O ideal é algo como `{ expiresIn: '1d' }`. Para redefinir senha, o prazo deve ser ainda menor, como 1 hora.
2. **Erros de envio ficam invisíveis para o usuário.** A função `enviarEmail` usa callback e só o chama em caso de **sucesso**. Quando o envio falha, ela apenas registra no console, e a tela nunca mostra "erro ao enviar". Com `async/await` fica melhor:

```js
try {
  await transporter.sendMail(mailOptions);
} catch (erro) {
  // aqui dá para avisar o usuário e registrar o problema
}
```

3. **Desligar a verificação do certificado só em desenvolvimento.** O transporte tinha `rejectUnauthorized: false`, com um comentário avisando que era "apenas em desenvolvimento". Esse tipo de opção precisa estar **fora** da versão que vai para produção.

## Resumo

- Token JWT no link evita guardar tokens no banco.
- Senha de app e variáveis de ambiente protegem o e-mail de envio.
- Tokens de link precisam **expirar**, e falhas de envio precisam chegar ao usuário.

Código no [repositório do Sport Agora](https://github.com/SportAgora/SportAgoraWebSite).
