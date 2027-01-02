# NOX P2

Aplicativo da expedição noturna (CDP): Triagem, Pedidos de atacado, Empilhador, Separação das lojas, Pesagem, Memória de cálculo, Pallets 3D, Folhas e PDFs, Expedição, Painel da expedição, Controle de pedidos e Divergências.

- Roda no navegador (abra `index.html` ou o endereço do GitHub Pages).
- Os dados ficam só no navegador do PC (faça backup em Cadastros). Nenhum dado vai para o GitHub.
- Funciona sem internet (PWA): depois de abrir uma vez com internet, o app abre e funciona mesmo com a conexão caída. No Chrome, use "Instalar app" (ícone na barra de endereço) para abrir em janela própria.
- Backup automático: cópia por dia dentro do navegador e, se escolher uma pasta em Cadastros → Backup e importação, um arquivo `.json` por dia nessa pasta.
- Decisões do projeto: `claude/app_p2_decisoes.md`.
- Bibliotecas na pasta `lib/` (cópias dos pacotes do npm, guardadas pelo `sw.js` para uso sem internet): pdf.js 3.11.174, three.js r128, jsPDF 2.5.1 + autotable 3.8.2, JSZip 3.10.1, SheetJS 0.18.5.

Endereço: https://thiagow766-cmd.github.io/nox-p2
