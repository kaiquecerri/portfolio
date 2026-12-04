Texto de exemplo: substitua pelo seu. A ideia é mostrar como um artigo com sumário fica.

## 1. Reproduza o erro

Sem reproduzir, você está adivinhando. Descubra os passos mínimos que fazem o bug aparecer.

## 2. Leia a mensagem inteira

A stack trace geralmente aponta a linha. Leia de baixo para cima até achar **seu** código.

## 3. Reduza o problema

Comente metade do código. O erro continua? Então ele está na outra metade. Repita.

## 4. Explique em voz alta

Conversar com um patinho de borracha funciona de verdade.

## 5. Escreva o teste antes de corrigir

```java
@Test
void naoDeveDividirPorZero() {
    assertThrows(ArithmeticException.class, () -> calc.dividir(1, 0));
}
```

> Bug corrigido sem teste é bug que volta.
