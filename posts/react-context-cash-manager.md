No front-end do Cash Manager, várias partes da tela precisam do **saldo, das entradas e das saídas** do usuário: o cabeçalho, o gráfico de pizza, a lista de transações. Sempre que uma transação é criada, tudo isso precisa atualizar. Resolvi com a **Context API** do React e um **hook customizado**, em TypeScript.

## O problema

Sem Context, eu teria que passar `balance`, `entry` e `payment` de componente em componente (*prop drilling*), ou cada componente buscaria os dados por conta própria e eles ficariam dessincronizados.

## O Provider

Um componente guarda o estado e o oferece a todos os filhos:

```tsx
interface TransactionContextType {
  transactionTrigger: boolean;
  triggerRefresh: () => void;
  balance: number;
  entry: number;
  payment: number;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export function TransactionProvider({ children }: { children: ReactNode }) {
  const [transactionTrigger, setTransactionTrigger] = useState(false);
  const [balance, setBalance] = useState<number>(0);
  // ... entry e payment, no mesmo formato
}
```

A interface `TransactionContextType` é o **contrato**: qualquer componente sabe exatamente o que pode usar, e o TypeScript avisa se tentar usar algo que não existe.

## O truque do `triggerRefresh`

Como os componentes avisam que algo mudou? Com um valor booleano que **só serve para disparar** o `useEffect`:

```tsx
useEffect(() => {
  async function loadData() {
    const userBalance = await getUserBalance();
    setBalance(userBalance.balance || 0);
    // ...
  }
  loadData();
}, [transactionTrigger]);

const triggerRefresh = () => setTransactionTrigger((prev) => !prev);
```

Ao criar uma transação, o componente chama `triggerRefresh()`. O valor inverte, o efeito roda de novo e o saldo é rebuscado no servidor. É simples e funciona, e o saldo exibido sempre vem do back-end, não de uma conta feita no navegador.

## Plano B: o `localStorage`

Se a busca falhar (servidor fora do ar, rede instável), o `catch` usa o último valor guardado no navegador, em vez de mostrar tudo zerado:

```tsx
} catch (error) {
  console.error('Erro ao buscar o saldo do usuário:', error);
  setBalance(user.balance ?? 0);
}
```

## O hook customizado

Em vez de usar `useContext` diretamente em todo lugar, criei um hook que também **protege contra o uso errado**:

```tsx
export function useTransactionContext() {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransactionContext deve ser usado dentro de um TransactionProvider');
  }
  return context;
}
```

Sem essa checagem, esquecer o Provider daria um `undefined` silencioso e erros difíceis de rastrear. Com ela, a mensagem de erro diz exatamente o que fazer.

## Lendo o JWT no front-end

Outro utilitário importante: saber se o token ainda vale **antes** de chamar a API. O JWT é composto por três partes separadas por ponto, e a do meio (o *payload*) é só Base64 com o `exp`, o instante de expiração:

```ts
export const isTokenValid = (token: string | null): boolean => {
  if (!token) return false;
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload: JWTPayload = JSON.parse(window.atob(base64));
    return payload.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
};
```

Isso melhora a experiência (redirecionar ao login sem esperar um erro 401), mas **não é segurança**: quem protege os dados é a verificação da assinatura no servidor.

## Resumo

1. Context API evita prop drilling e mantém tudo sincronizado.
2. Um valor "gatilho" no `useEffect` é uma forma simples de pedir atualização.
3. Um hook customizado com erro claro evita bugs silenciosos.
4. Ler o `exp` do JWT melhora a experiência, mas a segurança continua no servidor.

Código no [repositório do Cash Manager](https://github.com/kaiquecerri/cashmanager).
