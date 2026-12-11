O Sport Agora nasceu como projeto de equipe na faculdade: Node.js, Express, EJS e MySQL. Funcionava, mas eu queria duas coisas: aprender a colocar um sistema de verdade na AWS e dar uma nova vida à ideia. Em vez de remendar o código antigo, **reescrevi tudo do zero**. Neste texto conto o que mudou, as decisões que mais me ensinaram e o que ainda não verifiquei.

O resultado está no ar em [sportagora-cerri.duckdns.org](https://sportagora-cerri.duckdns.org) e o código está no [GitHub](https://github.com/kaiquecerri/sportagora-rewrite).

![Página de um evento no Sport Agora](posts/img/sport-agora-evento.png)

## O que é

Uma plataforma para encontrar, organizar e se inscrever em eventos esportivos. Quem participa busca eventos, reserva ingresso (grátis ou pago), recebe um QR code e entra na portaria. Quem organiza cria eventos, acompanha as inscrições e faz o check-in. Tem ainda lista de espera, cupons, mapa de quadras e parques, e o site inteiro em português, inglês e espanhol.

Os pagamentos rodam em **modo de teste**: ninguém é cobrado de verdade, e os eventos de demonstração são identificados como tais.

## A stack nova

| Antes | Depois |
|---|---|
| Node.js, Express, EJS | FastAPI (Python) |
| MySQL | PostgreSQL |
| Páginas renderizadas no servidor | Vue 3 + TypeScript + Tailwind, como SPA |
| Deploy no Railway | Docker + Caddy (HTTPS automático) na AWS |

O desenho final é simples: o Caddy recebe tudo, entrega o front estático, encaminha `/api/*` para o FastAPI e serve as imagens enviadas.

```
 navegador ──HTTPS──► Caddy ──┬─► /             front estático (Vue)
                              ├─► /api/*        FastAPI ──► PostgreSQL
                              └─► /uploads/*    volume de imagens
```

Uma escolha que me agradou: **só PostgreSQL, sem Redis**. Limite de tentativas de login, fila de e-mails e bloqueios de linha usam o próprio banco. Menos peças para subir, monitorar e consertar.

## Decisões que mais me ensinaram

### 1. Camadas com uma regra clara

A API tem três camadas: `routes` (HTTP), `services` (regras de negócio, sem nada de HTTP) e `models`. A regra: os serviços fazem `flush`, as rotas fazem `commit`. Assim a regra de negócio pode ser testada sem subir servidor, e quem decide quando a transação termina é sempre a borda da aplicação.

### 2. Nunca vender mais do que existe

Na versão antiga, dois cliques ao mesmo tempo no último ingresso eram um risco. Na nova, a reserva usa **bloqueio de linha no banco**: enquanto uma pessoa reserva, a outra espera. Junto com a regra de **uma inscrição por pessoa por evento**, o estoque nunca fica negativo.

### 3. Pagamento atrás de uma interface

Em um [texto anterior](#/artigo/mercado-pago-no-sport-agora) contei o susto que o webhook me ensinou. Dessa vez, o pagamento ficou atrás de uma interface com dois provedores:

- **`fake`**, usado em desenvolvimento e nos testes: uma página de checkout de mentira, que não custa nada.
- **`mercadopago`**: Checkout Pro pela Orders API, com credenciais de teste (`TEST-...`) ou de produção, **sem mudar o código**.

As regras que ficaram: a confirmação **sempre consulta o provedor** (o corpo do webhook não é confiável) e confere referência e valor; a reserva fica "segurada" por 30 minutos; se o pagamento aprovar depois de vencer, o sistema **estorna sozinho**; e no estorno o provedor é chamado primeiro, então se ele falhar nada muda no sistema.

### 4. Sessão em cookies, e não em localStorage

O token nunca fica visível para o JavaScript. A sessão usa cookies `httpOnly`: um token de acesso de 15 minutos e um **refresh token de 30 dias com rotação**. Se um refresh token já usado aparece de novo, o sistema entende que ele vazou e derruba a sessão inteira. Há ainda proteção CSRF por cabeçalho e senhas com argon2.

### 5. Tradução que não deixa frase para trás

O site fala português, inglês e espanhol. Em vez de arquivos de chaves, usei o próprio texto em português como chave: `tt('texto em português')`. Os dicionários de EN e ES ficam ao lado, com casamento por padrão para mensagens com variáveis. O que mais gostei: **um teste falha se alguma frase nova ficar sem tradução**. Não dá para esquecer.

## Testes e CI

São cerca de **640 testes no back-end, com cobertura acima de 95%**, e uns 60 no front, além de testes ponta a ponta com Playwright. O CI roda lint, testes com cobertura mínima de 95%, typecheck, build do front e build das imagens Docker. Passando tudo, o deploy acontece sozinho.

![Painel do organizador](posts/img/sport-agora-painel.png)

## O que eu não verifiquei

Faço questão de listar isso no README do projeto, e repito aqui. Foram verificados com testes automatizados, build e execução local. **Não foram testados contra serviços reais**: o checkout, o webhook e o estorno do Mercado Pago (só com transporte simulado e o provedor `fake`), o envio de e-mail de verdade (usei o Mailpit), a leitura de QR pela câmera em celular e o domínio de e-mail com SPF/DKIM.

Também há limitações assumidas: o "robô moderador" de fotos é uma **heurística simples de tom de pele, não inteligência artificial**, e os e-mails enviados pelo servidor existem só em português.

## O que eu levo disso

- Reescrever ensina mais do que remendar, porque você é obrigado a decidir tudo de novo.
- Testes e CI no começo custam pouco e deixam mudar o código sem medo.
- Escrever o que **não** foi verificado dá mais confiança ao projeto, não menos.

O que vem a seguir: renovação automática dos planos, e-mails traduzidos e um domínio próprio com SPF/DKIM.
