No Sport Agora, o cadastro de organizadores e a parte de pagamento pedem o **CPF** do usuário. Existem bibliotecas prontas para validar, mas na equipe decidimos escrever o algoritmo nós mesmos, para entender o que acontece por baixo. Neste artigo mostro como o CPF funciona e como ficou a validação.

## Um CPF tem 11 dígitos, mas só 9 são "livres"

Em `529.982.247-25`:

- Os **9 primeiros** dígitos (`529982247`) são o número base.
- Os **2 últimos** (`25`) são os **dígitos verificadores**, calculados a partir dos anteriores.

Ou seja: validar um CPF é **recalcular os dois dígitos finais** e conferir se batem.

## O cálculo do primeiro dígito

1. Multiplique cada um dos 9 primeiros dígitos por pesos de **10 até 2**.
2. Some tudo.
3. Multiplique a soma por 10 e pegue o **resto da divisão por 11**.
4. Se o resultado for 10, o dígito é 0.

Com o exemplo: `5×10 + 2×9 + 9×8 + 9×7 + 8×6 + 2×5 + 2×4 + 4×3 + 7×2 = 295`. Depois, `(295 × 10) % 11 = 2`, e o primeiro dígito verificador é 2. ✓

O segundo dígito segue a mesma regra, mas usando os **10 primeiros** dígitos (incluindo o verificador que acabamos de achar) e pesos de **11 até 2**.

## O código

No projeto, a função faz exatamente esses passos: limpa o texto, confere o tamanho e calcula cada dígito. Uma versão mais enxuta do mesmo raciocínio:

```js
function validarCPF(cpf) {
  cpf = cpf.replace(/\D/g, ''); // tira pontos e traço

  // precisa ter 11 dígitos e não pode ser tudo repetido (111.111.111-11)
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  const calcularDigito = (qtd) => {
    let soma = 0;
    for (let i = 0; i < qtd; i++) {
      soma += Number(cpf[i]) * (qtd + 1 - i); // pesos decrescentes
    }
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  return (
    calcularDigito(9) === Number(cpf[9]) &&
    calcularDigito(10) === Number(cpf[10])
  );
}
```

## O detalhe dos CPFs repetidos

`111.111.111-11` passa no cálculo matemático dos dígitos, mas **não é um CPF válido**. Por isso a validação rejeita explicitamente sequências em que todos os dígitos são iguais. Na primeira versão, listei `00000000000`, `11111111111` e assim por diante, um por um. A expressão regular `/^(\d)\1{10}$/` faz o mesmo em uma linha: "um dígito seguido do mesmo dígito 10 vezes".

## Lições

- **Validar formato não é validar existência.** Um CPF "válido" no cálculo pode não pertencer a ninguém. O algoritmo só descarta erros de digitação.
- **Limpe a entrada antes.** Usuários digitam com e sem pontuação. `replace(/\D/g, '')` resolve os dois casos.
- **Valide no servidor.** Mesmo que a tela já confira, o back-end precisa conferir de novo.
- **Teste com valores conhecidos:** um CPF válido, um com dígito trocado, um repetido e um com tamanho errado.

## Resumo

Um CPF é um número base mais dois dígitos calculados com pesos decrescentes e resto da divisão por 11. Entender isso transforma uma "caixa preta" em uma função de 10 linhas.

Código completo no [repositório do Sport Agora](https://github.com/SportAgora/SportAgoraWebSite).
