Todo formulário que chega ao servidor precisa ser tratado como **não confiável**. No Sport Agora usamos o **express-validator** para validar o cadastro de usuários e a criação de eventos. Aqui mostro como funciona, com exemplos reais, e uma armadilha clássica no cálculo de idade.

## A ideia: regras declarativas

Em vez de `if` espalhado pelo controlador, você descreve as regras de cada campo em uma lista e depois pergunta ao `validationResult` se algo falhou:

```js
const { body, validationResult } = require('express-validator');

regrasValidacao: [
  body('nome').isLength({ min: 3, max: 30 }).withMessage('Insira um nome válido.'),
  body('email').isEmail().withMessage('Email inválido.'),
  body('senha').isStrongPassword().withMessage('Senha muito fraca!'),
  body('repsenha')
    .custom((valor, { req }) => valor === req.body.senha)
    .withMessage('Senhas estão diferentes'),
],
```

A lista entra como middleware na rota, e o controlador começa assim:

```js
const erros = validationResult(req);
if (!erros.isEmpty()) {
  return res.render('pages/registro', { dados: req.body, erros });
}
```

Repare que devolvemos `dados: req.body` para a tela. Assim o formulário reaparece **preenchido**, e o usuário só corrige o que errou.

## Validadores prontos e personalizados

- `isEmail()` e `isStrongPassword()` já trazem regras prontas. A segunda exige tamanho mínimo, maiúsculas, minúsculas, números e símbolos.
- `custom()` recebe uma função sua, e vale para tudo que a biblioteca não cobre, como "as duas senhas são iguais?".

No cadastro de eventos, o mesmo recurso garante que a data seja **no futuro**:

```js
body('data').custom((valor, { req }) => {
  const hora = req.body.hora_evento || '00:00';
  const evento = new Date(`${valor}T${hora}`);
  if (evento.getTime() <= Date.now()) {
    throw new Error('A data e hora do evento precisa ser posterior a hoje.');
  }
  return true;
}),
```

Também validamos CEP (8 ou 9 caracteres), UF (2 letras) e cidade (apenas letras e espaços, com `isAlpha('pt-BR', { ignore: ' ' })`, que aceita acentos).

## A armadilha da idade mínima

O site exige **18 anos** para se cadastrar. A primeira versão calculava assim:

```js
return dataAtual.getFullYear() - dataNascimento.getFullYear() >= 18;
```

Parece certo, mas só compara o **ano**. Quem nasceu em dezembro de 2008 passa em janeiro de 2026, mesmo tendo 17 anos. O cálculo correto olha também mês e dia:

```js
function calcularIdade(nascimento) {
  const hoje = new Date();
  const nasc = new Date(nascimento);
  let idade = hoje.getFullYear() - nasc.getFullYear();

  const jaFezAniversario =
    hoje.getMonth() > nasc.getMonth() ||
    (hoje.getMonth() === nasc.getMonth() && hoje.getDate() >= nasc.getDate());

  return jaFezAniversario ? idade : idade - 1;
}
```

Esse é o tipo de erro que nenhum teste "do caminho feliz" encontra, e que só aparece com uma data de borda.

## Por que validar no servidor?

A tela já impede muita coisa com atributos do HTML. Mas isso é só conforto: qualquer pessoa consegue enviar uma requisição direta, sem passar pelo formulário. **A validação do servidor é a que protege**, e a da tela é a que ajuda.

## Resumo

1. Descreva as regras por campo com o express-validator.
2. Devolva os dados digitados para a tela junto com os erros.
3. Use `custom()` para regras de negócio, mas teste os casos de borda, como idade e datas.
