Programar é passar o dia alternando entre janelas: editor, terminal, navegador, documentação. Quanto menos você pega o mouse, mais rápido o dia flui. Estes são os atalhos do Windows e as ferramentas do PowerToys que mais uso.

## Atalhos nativos do Windows

**Janelas e áreas de trabalho**

- `Win + Setas`: encaixa a janela na metade ou no canto da tela.
- `Win + Ctrl + D`: cria uma nova área de trabalho virtual.
- `Win + Ctrl + Setas ← →`: alterna entre elas. Uma para o código, outra para comunicação, por exemplo.
- `Win + Tab`: visão geral de janelas e áreas de trabalho.

**Texto e captura**

- `Win + V`: **histórico da área de transferência**. Copiou três coisas seguidas? Todas estão lá. Precisa ser ativado na primeira vez.
- `Win + Shift + S`: captura uma região da tela e copia para a área de transferência.
- `Win + .` (ponto): painel de emojis e símbolos.

**Sistema**

- `Win + X`: menu rápido com Terminal, Gerenciador de Dispositivos e outros.
- `Ctrl + Shift + Esc`: abre o Gerenciador de Tarefas direto.
- `Win + Ctrl + Shift + B`: reinicia o driver de vídeo quando a tela trava ou fica preta.
- `Win + L`: bloqueia o computador.

## PowerToys: a caixa de ferramentas da Microsoft

Gratuito e mantido pela própria Microsoft:

```powershell
winget install --id Microsoft.PowerToys -e
```

As que mais me ajudam:

- **PowerToys Run** (`Alt + Espaço`): barra de busca rápida para abrir programas, arquivos e até fazer contas.
- **FancyZones:** monta layouts de tela personalizados (editor de um lado, terminal e navegador do outro) e encaixa as janelas.
- **Text Extractor** (`Win + Shift + T`): seleciona uma área da tela e copia o texto dela, mesmo de imagem ou vídeo.
- **Color Picker** (`Win + Shift + C`): pega a cor de qualquer pixel da tela, ótimo para CSS.
- **Always on Top** (`Win + Ctrl + T`): fixa uma janela por cima das outras, útil para documentação.
- **Keyboard Manager:** reconfigura teclas e atalhos.

## Windows Terminal

Se você ainda usa o CMD ou o PowerShell antigo em janela separada, o **Windows Terminal** (`winget install --id Microsoft.WindowsTerminal -e`) reúne PowerShell, CMD e WSL em abas, com painéis divididos e busca no histórico.

## Resumo

1. Dominar `Win + V`, `Win + Shift + S` e `Win + Setas` já muda o ritmo do dia.
2. PowerToys Run e FancyZones reduzem o vai e vem entre janelas.
3. Windows Terminal junta todos os seus shells em um lugar só.

Escolha dois atalhos, use por uma semana e só depois adicione outros. Atalho que não vira hábito não ajuda.
