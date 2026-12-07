O meu **URL Shortener** é um encurtador de links feito com Django: cada usuário tem sua própria área, cria links com nome e endereço curto personalizado, e quem acessa o endereço curto é redirecionado para o destino. É um projeto pequeno que cobre muito de Django. Neste artigo passo pelo modelo, pelas views, pelo deploy e por um erro de segurança que encontrei revisando.

## O modelo

Uma tabela guarda tudo:

```python
class Url(models.Model):
    name = models.CharField(max_length=30)
    original_url = models.CharField(max_length=2048)
    shortned_url = models.CharField(max_length=30, unique=True)
    date_added = models.DateTimeField(auto_now_add=True)
    owner = models.ForeignKey(User, on_delete=models.CASCADE)
```

Três decisões que valem destacar:

- **`unique=True` no endereço curto:** dois links não podem ter o mesmo "apelido", senão o redirecionamento seria ambíguo. O próprio banco garante isso.
- **`owner` como chave estrangeira** para o usuário do Django. Se o usuário é apagado, seus links vão junto (`CASCADE`).
- **2048 caracteres** no endereço original, que é um limite prático de tamanho de URL.

## As views

Cada ação é uma função, e as que mexem em dados são protegidas com `@login_required`:

```python
@login_required
def home(request):
    context = {'urls': Url.objects.filter(owner=request.user)}
    return render(request, 'shortner/home.html', context)
```

Repare no `filter(owner=request.user)`: a listagem mostra **só os links de quem está logado**.

## O redirecionamento

A parte mais importante do produto é pequena:

```python
def acess_url(request, shortned_url):
    url = Url.objects.get(shortned_url=shortned_url)
    destination = url.original_url.strip()
    if not destination.startswith(('http://', 'https://')):
        destination = f'https://{destination}'
    return HttpResponseRedirect(destination)
```

O detalhe do `startswith` resolve um problema real: se o usuário cadastrar `meusite.com` sem o `https://`, o navegador trataria como um caminho **dentro do seu próprio site** e o link quebraria. Colocando o esquema na frente, o redirecionamento sai do domínio.

## O que eu corrigiria hoje

Revisando o código, encontrei dois problemas nas views de **editar** e **excluir**:

```python
url = Url.objects.get(shortned_url=shortned_url)
```

1. **Qualquer usuário logado pode editar ou apagar o link de outra pessoa.** A busca não filtra pelo dono, só pelo endereço curto. Isso é uma falha de controle de acesso (conhecida como IDOR). A listagem filtrava por dono, mas as ações não.
2. **Link inexistente gera erro 500, não 404.** O `.get()` lança `DoesNotExist` quando não acha nada, nunca devolve `None`. O `if url: ... else: raise Http404` depois dele nunca chega ao `else`.

A correção resolve os dois de uma vez:

```python
from django.shortcuts import get_object_or_404

url = get_object_or_404(Url, shortned_url=shortned_url, owner=request.user)
```

Se o link não existe **ou não é seu**, o resultado é um 404. Sem vazar nem que o link existe.

## Do código ao ar

O deploy usa um script que a plataforma executa a cada publicação:

```bash
#!/usr/bin/env bash
set -o errexit

pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate
```

- **`set -o errexit`** interrompe tudo se qualquer comando falhar, em vez de publicar algo pela metade.
- **`collectstatic`** junta os arquivos estáticos em um só lugar.
- **`migrate`** aplica as mudanças de banco.

No `requirements.txt`, quatro pacotes fazem a ponte com produção: o **gunicorn** (servidor de aplicação), o **whitenoise** (serve os estáticos sem precisar de outro servidor), o **dj-database-url** (lê a conexão do banco de uma variável de ambiente) e o **psycopg** (driver do PostgreSQL). Em desenvolvimento uso SQLite, e em produção um banco PostgreSQL.

E um lembrete do artigo sobre o Git no Windows: esse `build.sh` precisa ter quebras de linha **LF**. Com CRLF, o Linux da plataforma falha ao executá-lo.

## Resumo

1. Modelo simples, com `unique` e chave estrangeira, já sustenta o produto.
2. Normalize a URL de destino antes de redirecionar.
3. Em views que alteram dados, **sempre filtre pelo dono** e use `get_object_or_404`.
4. Um `build.sh` com `errexit` evita deploys quebrados pela metade.

Código no [repositório do URL Shortener](https://github.com/kaiquecerri/url-shortner).
