No Sport Agora, organizadores enviam a **foto do evento** e usuários enviam **foto de perfil e banner**. Receber arquivos de desconhecidos é uma das partes mais delicadas de um back-end. Usei o **Multer**, o middleware padrão do Express para isso, e este artigo mostra como ficou e o que vale reforçar.

## O básico: guardar em disco

O Multer precisa saber **onde** salvar e **com que nome**:

```js
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, caminho),
  filename: (req, file, cb) => {
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
  },
});
```

O nome final fica como `foto-1733500000000.png`. Não usamos o nome original do arquivo, e isso é intencional: um nome enviado pelo usuário pode ter caracteres estranhos, ou sobrescrever outro arquivo.

## Limites e filtro

Duas configurações que não podem faltar:

```js
const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 }, // 3 MB
  fileFilter,
});
```

- **`limits.fileSize`** impede que alguém envie um arquivo de 2 GB e encha o disco.
- **`fileFilter`** decide o que aceitar. O nosso confere a **extensão e o tipo MIME**:

```js
const fileFilter = (req, file, cb) => {
  const permitidos = /jpeg|jpg|png|gif/;
  const extOk = permitidos.test(path.extname(file.originalname).toLowerCase());
  const mimeOk = permitidos.test(file.mimetype);

  if (extOk && mimeOk) return cb(null, true);
  cb(new Error('Apenas arquivos de imagem são permitidos!'));
};
```

## Uma fábrica de middlewares

Cada tela tem uma pasta e um limite diferente. Em vez de repetir tudo, o helper é uma **função que devolve a configuração**:

```js
module.exports = (caminho = null, tamanhoArq = 3) => { /* ... */ };
```

Chamada com `uploader('app/public/imagens/evento', 3)`, cria um upload específico. Mais flexível e sem código duplicado.

## Como mostrar o erro ao usuário

Quando o arquivo é recusado, o Multer dispara um erro no meio do envio. Para mostrar uma mensagem na tela, o erro é guardado na **sessão** e lido na próxima renderização, e depois removido:

```js
const erroMulter = req.session.erroMulter;
delete req.session.erroMulter;
```

Esse "recado pela sessão" é um padrão útil sempre que o erro acontece em uma requisição e a tela é montada em outra.

## Limpando arquivos antigos

Se o usuário troca a foto, a antiga fica no disco para sempre. Por isso existe um helper `removeImg`, chamado quando a imagem é substituída. Sem isso, o armazenamento enche aos poucos.

## O que reforçar

- **Extensão e MIME são informados pelo cliente.** Quem quer burlar muda os dois. Para segurança de verdade, confira o conteúdo real (os primeiros bytes do arquivo, os chamados *magic numbers*) com uma biblioteca de detecção.
- **Armazenamento em disco não escala bem em plataformas como Railway,** onde o disco pode ser apagado a cada deploy. Em produção, o recomendado é um serviço de objetos (como S3 ou Cloudinary).
- **Nunca execute nem sirva uploads como código.** Servir apenas como estáticos, de uma pasta separada.

## Resumo

1. Nome gerado pelo servidor, nunca o original.
2. Sempre defina limite de tamanho e filtro de tipo.
3. Limpe imagens antigas e pense em onde guardar em produção.
