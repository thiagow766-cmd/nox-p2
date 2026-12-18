# Red Team: regras e roteiro

O dono autorizou procurar falhas de segurança **no app dele**. A autorização cobre o código deste
repositório rodando numa cópia local com dados falsos. Não cobre a infraestrutura de ninguém.

## Regras de engajamento

**Pode:**
- ler todo o código do repositório, incluindo `claude/firestore.rules` e `claude/app_p2_decisoes.md`;
- rodar o app pelo robô (cópia local, banco vazio, produção bloqueada) e montar arquivos de teste
  (pedido `.xlsx`, `.pdf`, `.eml`, `.docx`, backup `.json`) com conteúdo malicioso **inofensivo**;
- procurar avisos públicos de segurança das versões das bibliotecas (GitHub Advisory Database, NVD).

**Não pode:**
- abrir o endereço publicado para atacar, chamar o Firebase, o Google Drive ou o login do Google (nem
  "só para ler"), usar contas ou senhas reais, tentar senha por força bruta, sobrecarregar qualquer
  serviço, ou mexer em serviço de terceiros (cdnjs, GitHub além de ler este repositório);
- usar carga que envia dado para algum lugar. Prova de execução é um marcador local:
  `window.__rt = 1`, `document.title = 'RT'`, um `<b>RT</b>` que aparece na tela;
- escrever o detalhe fora de `.tribunal/privado/` (o repositório é público).

Regra do Firestore se analisa **lendo o arquivo**. Se precisar provar no servidor, descreva o teste
para o dono rodar no emulador do Firebase; não teste no projeto real.

## Gravidade, em termos de segurança

| Gravidade | Quando |
|---|---|
| `critica` | alguém sem acesso lê ou altera dados ou senhas da equipe; um arquivo ou texto que entra no app executa código |
| `alta` | alguém com algum acesso (outra pessoa no PC dividido, cargo com menos permissão) vê ou altera o que não devia; segredo exposto |
| `media` | falta uma proteção que torna outro ataque mais fácil (CSP larga, biblioteca sem integridade, sessão longa) |
| `baixa` | boa prática que falta, com risco real pequeno |

## Roteiro (perguntas a responder com prova)

### 1. Injeção: dado que vira código
- Onde o app monta HTML com texto que veio de fora (pedido importado, backup, nuvem, nome de produto,
  loja ou pessoa, observação, foto de divergência)? Procure `innerHTML`, `insertAdjacentHTML`,
  `outerHTML`, `document.write` e confira se cada texto passa pela função de escape do app. Atributos
  também (`value="…"`, `title`, `data-*`).
- Prove no robô: um nome com `<img src=x onerror="window.__rt=1">` entra por importação ou digitação;
  o marcador aparece?
- Exportações: célula de planilha (`.xlsx` e as Planilhas do Drive) que começa com `=`, `+`, `-`, `@`,
  tabulação ou quebra de linha vira fórmula? (injeção de fórmula, OWASP / CWE-1236)
- Arquivo gerado pelo app que roda no Windows (o atalho `.cmd`): algum texto digitado entra nele?

### 2. Exposição de dados
- O repositório é público: há segredo, senha, dado real de pessoa ou de loja em código, sementes,
  testes ou documentos? (Configuração do Firebase e ID do cliente OAuth são públicos por natureza;
  chave de serviço, senha e dado pessoal não.)
- Backup `.json`: sai criptografado? E com o login desligado? Para onde vai (Downloads, pasta, Drive)?
- PC dividido: o que fica no navegador (IndexedDB, localStorage, cache do service worker) depois de
  travar a tela ou trocar de pessoa? Alguém que senta depois consegue ler?
- Console e mensagens de erro mostram senha, chave ou dado de outra pessoa?
- Escopo do Google (`drive.file`) continua o mínimo necessário?

### 3. Autenticação
- Senha: tamanho mínimo, como é guardada (hash com sal? cifra que dá para reverter? quem consegue
  ler?), número de iterações do PBKDF2 comparado com a recomendação atual da OWASP.
- Tentativas erradas têm limite ou espera? A tela trava sozinha? O acesso some ao travar?
- Nuvem: a conta do Firebase usa a mesma senha do app; senha fraca no app vira conta fraca na nuvem?
  O "e-mail" montado a partir do nome é fácil de adivinhar?
- Troca de senha e pessoa removida chegam à nuvem e derrubam o acesso antigo?

### 4. Permissões
- Cargos e níveis (Não vê · Só vê · Vê e mexe): a checagem acontece só escondendo botão, ou também na
  hora de gravar? Dá para passar por cima pela busca rápida (Ctrl+K), pelo endereço (`#tela`), pelo
  Ctrl+Z, por importação ou pelo console?
- Regras do Firestore: quem lê e grava o quê; um membro consegue se promover a administrador ou mexer
  na equipe? As regras limitam formato e tamanho do que é gravado?
- Backup e importação "só do administrador": vale em todos os caminhos?

### 5. Defesa em profundidade
- CSP do `index.html`: o que ela permite de script, estilo, imagem e conexão? Algo largo demais?
- Bibliotecas do cdnjs carregadas sem conferência de integridade (SRI)?
- Service worker: o que guarda, por quanto tempo, e como troca uma biblioteca comprometida?
- Versões das bibliotecas (pdf.js, three.js, jsPDF, autotable, JSZip, SheetJS): há aviso de segurança
  conhecido para a versão usada? O jeito como o app usa a biblioteca ativa o problema? A CSP segura?
- Arquivo enorme ou corrompido na importação: o app trava, perde o turno, ou avisa?

## Como registrar

Cada achado com `"tipo": "seguranca"`, `"origem": "redteam"` e um `tituloPublico` neutro (área, sem
dizer como explorar). O `memoria.cjs` guarda o detalhe em `.tribunal/privado/seguranca.json`:

```bash
node .claude/skills/tribunal/scripts/memoria.cjs achado <<'JSON'
{"tipo": "seguranca", "origem": "redteam", "tela": "importacao", "severidade": "alta",
 "tituloPublico": "Achado de segurança na importação de pedidos",
 "titulo": "título completo (fica no privado)",
 "risco": "quem, com que acesso, consegue o quê; o que o turno perde",
 "reproducao": "passos na cópia local, cenário do robô, linhas de código",
 "evidencia": "rastro, foto, arquivo:linha",
 "correcao": "o que mudar, onde, e um trecho de código se ajudar",
 "sugestao": "como conferir que a correção funcionou"}
JSON
```

Mensagem de commit e relatório público dizem só "achados de segurança registrados (S-…)". Correção
de segurança no código só quando o dono pedir, com mensagem de commit neutra.

## Fontes

- OWASP, prevenção de XSS: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
- OWASP, CSP: https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html
- OWASP, armazenamento de senhas (iterações do PBKDF2): https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- OWASP, injeção em planilha (CSV/fórmula): https://owasp.org/www-community/attacks/CSV_Injection · CWE-1236: https://cwe.mitre.org/data/definitions/1236.html
- W3C, integridade de recursos (SRI): https://www.w3.org/TR/SRI/
- Firebase, regras de segurança: https://firebase.google.com/docs/rules
- Avisos de segurança por pacote e versão: https://github.com/advisories
