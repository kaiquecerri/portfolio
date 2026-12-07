Se você usa Git no Windows, já deve ter visto esta mensagem em todo `git add`:

```
warning: in the working copy of 'app.js', LF will be replaced by CRLF the next time Git touches it
```

Eu vi dezenas delas ao subir este próprio portfólio. Ela não é um erro, mas vale entender o que significa, porque ignorá-la pode quebrar um deploy.

## O problema: duas formas de quebrar linha

- **Windows** termina cada linha com dois caracteres invisíveis: CR + LF (`\r\n`).
- **Linux e macOS** usam só LF (`\n`).

Como seu código vai rodar em servidores Linux (Railway, Render, GitHub Actions, Docker), o ideal é que o **repositório guarde sempre LF**.

## O que o Git já faz por você

O instalador do Git para Windows ativa, por padrão, `core.autocrlf = true`. Dá para conferir:

```powershell
git config --get core.autocrlf
```

Com `true`, o Git converte para **CRLF ao baixar** os arquivos para o Windows e para **LF ao commitar**. O aviso só diz isso: "vou converter na próxima vez". O repositório continua limpo.

## Quando isso vira dor de cabeça

O caso clássico é o script de shell. Imagine um `build.sh` usado no deploy, como o do meu encurtador de URLs. Se ele chegar ao servidor com CRLF, o Linux tenta executar `/bin/bash\r` e falha com algo como:

```
/bin/bash^M: bad interpreter: No such file or directory
```

O erro parece misterioso porque o arquivo "está certo" no editor.

## A solução: um arquivo `.gitattributes`

Em vez de depender da configuração de cada máquina, deixe a regra **dentro do repositório**:

```
# normaliza texto automaticamente
* text=auto

# scripts de shell sempre com LF
*.sh text eol=lf
```

Se o repositório já tem arquivos com fim de linha misturado, renormalize uma vez:

```powershell
git add --renormalize .
git commit -m "Normaliza fins de linha"
```

## Extra: o editor também conta

No VS Code, o canto inferior direito mostra `CRLF` ou `LF`. Clique nele para trocar o arquivo atual. Para novos arquivos, use a configuração `files.eol` como `"\n"`.

## Resumo

- O aviso do Git é normal no Windows: ele está convertendo LF e CRLF.
- Scripts `.sh` com CRLF quebram em servidores Linux.
- Um `.gitattributes` no repositório resolve para todo mundo, em qualquer máquina.
