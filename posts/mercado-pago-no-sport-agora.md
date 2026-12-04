No Sport Agora, plataforma de busca e gestão de arenas esportivas que construí em equipe, os organizadores podem assinar um **plano premium** para criar eventos. Isso significava aceitar pagamento de verdade, e a primeira pergunta foi: como fazer isso sem nunca encostar em dado de cartão?

A resposta foi o **Checkout Pro** do Mercado Pago: o usuário paga na página deles e volta para o nosso site. Neste texto conto como ficou o fluxo, o que eu aprendi e o que melhoraria hoje.

## O fluxo em quatro passos

1. O usuário clica em "Assinar" e o back-end cria uma *preference* (a "ordem de pagamento") no Mercado Pago.
2. Redirecionamos o usuário para a página de pagamento que o Mercado Pago devolve.
3. Pago o valor, ele volta para uma URL nossa (sucesso, erro ou pendente).
4. **Antes de liberar qualquer coisa, o back-end pergunta ao Mercado Pago se o pagamento foi mesmo aprovado.**

O passo 4 é o mais importante. A URL de retorno é só um link: qualquer pessoa poderia digitar `/assinatura/sucesso?payment_id=123` na barra do navegador. Nunca confie no que chega pelo navegador.

## Criando a preference

```js
const { MercadoPagoConfig, Preference } = require('mercadopago');

const mp = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN,
});

const preference = await new Preference(mp).create({
  body: {
    items: [{ title: 'SportAgora - Assinatura Premium', unit_price: 29.9, quantity: 1 }],
    back_urls: {
      success: `${process.env.URL_BASE}/assinatura/sucesso`,
      failure: `${process.env.URL_BASE}/assinatura/erro`,
      pending: `${process.env.URL_BASE}/assinatura/pending`,
    },
    auto_return: 'approved',
  },
});

res.redirect(preference.init_point);
```

Duas coisas que valem destacar: o token de acesso fica numa **variável de ambiente**, nunca no código, e o `auto_return: 'approved'` faz o usuário voltar sozinho ao site quando o pagamento é aprovado.

## Confirmando no servidor

Na rota de sucesso, uso o `payment_id` que veio na URL só como uma *pista*. Quem decide é a API do Mercado Pago:

```js
const payment = await new Payment(mp).get({ id: payment_id });

if (payment.status === 'approved') {
  await UsuarioModel.ativarPlano(req.session.usuario.id);
  return res.redirect('/perfil');
}

res.redirect('/assinatura/erro');
```

## E se o usuário fechar a aba?

Esse foi o susto que me ensinou o valor do **webhook**. Se a pessoa paga e fecha o navegador antes de voltar ao site, a rota de sucesso nunca é chamada, e ela fica com o dinheiro debitado e sem o plano.

O webhook resolve isso: o Mercado Pago chama uma rota nossa sempre que o pagamento muda de estado, independentemente do usuário.

```js
webhook: async (req, res) => {
  const { type, data } = req.body;

  if (type === 'payment') {
    const payment = await new Payment(mp).get({ id: data.id });
    if (payment.status === 'approved') {
      // ativa o plano do usuário correspondente
    }
  }

  res.sendStatus(200); // responder rápido, senão o MP tenta de novo
},
```

## O que eu melhoraria hoje

- **Identificar o usuário pelo `external_reference`**, que dá para enviar na preference e volta na notificação, em vez de procurar a pessoa pelo e-mail do pagador. O e-mail usado para pagar nem sempre é o da conta no site.
- **Tornar a ativação idempotente**: o webhook pode chegar mais de uma vez, e ativar o plano duas vezes não pode causar problema.
- **Validar a assinatura** da notificação, para garantir que ela veio mesmo do Mercado Pago.

## O que ficou

Integrar pagamento não é difícil pela API; difícil é pensar nos caminhos em que algo dá errado. Hoje, ao ver qualquer fluxo de pagamento, a pergunta que faço primeiro é: *"e se o usuário fechar a aba agora?"*

O código completo está no [repositório do Sport Agora](https://github.com/SportAgora/SportAgoraWebSite).
