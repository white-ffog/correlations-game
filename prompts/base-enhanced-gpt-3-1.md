Atue como um Desenvolvedor Front-end Sênior especialista em React, TypeScript e UX/UI.
Sua tarefa é criar a arquitetura, a lógica e os componentes para um Web App offline chamado "Correlations Game".

# Requisitos Técnicos
- O app deve ser feito em React (preferencialmente usando Vite + TypeScript).
- **Sem backend:** Toda a persistência de dados deve ser feita no client-side. Utilize `IndexedDB` (pode usar bibliotecas como `Dexie.js` ou `localForage`) para suportar armazenamento de imagens de perfil e grandes volumes de estatísticas sem estourar o limite do LocalStorage.
- Para gerenciamento de estado global, utilize `Zustand` ou `Context API`.
- Para roteamento, utilize `React Router Dom`.
- Fique livre para utilizar bibliotecas modernas para UI, como `Tailwind CSS`, `Lucide React` (para ícones), `framer-motion` (para animações simples) e `Fuse.js` ou similar (para a comparação Fuzzy).
- O design deve ser responsivo (Mobile-first).

# Ideia Principal
É um jogo de perguntas e respostas baseado em flashcards (correlações entre termos).
Exemplo de correlações:
- "água" -> "water"
- "3*3" -> "9"
- "mês 12" -> "dezembro"

## Notação do Arquivo e Parser (.txt)
Os jogos serão importados/exportados via arquivos `.txt` planos com a seguinte estrutura:
```plain
"word1" -> "word2"
"word3" -> "word4"
"word5" <-> "word6"
```
- `->` (Unidirecional): Pergunta "word1", resposta "word2". O inverso nunca acontece.
- `<->` (Bidirecional): Gera duas perguntas no banco de dados do jogo ("word5" -> "word6" E "word6" -> "word5").
- **Edge Case:** O parser deve ignorar linhas em branco e lidar com possíveis espaços extras fora das aspas. Linhas fora do padrão devem ser ignoradas com um aviso silencioso no console.

# Páginas do Aplicativo

### 1. Home (Página Principal)
- **Perfil do Usuário (Header/Sidebar):**
  - Imagem do usuário, Nome de usuário, Pequena bio.
  - Tempo total de uso do app.
  - Quantidade de acertos e erros globais (somando todos os jogos).
  - Botão para ir à "Página de Edição de Perfil".
- **Lista de Correlation Games:**
  - Botão para Importar jogo (.txt).
  - Cada item da lista representa um jogo e deve conter:
    - Nome do jogo.
    - Botões de ação: Editar (abre um modal ou tela com um textarea para editar o TXT cru), Deletar e Baixar (.txt).
    - Botão de "Informações/Estatísticas" (Leva para a página 2).
    - Botões para Iniciar o Jogo:
      - **Modo Insertion:** Usuário digita a resposta.
      - **Modo Selection:** Múltipla escolha (5 opções).

### 2. Informações do Game e Configurações (Acessado via Home)
- Botão voltar para Home.
- **Configuração de Comparação (Apenas Modo Insertion):**
  - Salvar a preferência do usuário para este jogo específico.
  - *Trim e Case Insensitive:* Ignora maiúsculas/minúsculas e remove espaços das bordas (Ex: " Water " == "water").
  - *Estrito (Padrão):* Comparação exata (Ex: "Water" != "water").
  - *Fuzzy:* Comparação aproximada que tolera pequenos erros de digitação (Use um algoritmo como Levenshtein distance ou Fuse.js).
- **Estatísticas Globais do Jogo:**
  - Tempo total gasto (HH:MM:SS).
  - Número total de acertos e erros.
  - Tempo médio de resposta, Tempo máximo e Tempo mínimo (MM:SS).
- **Estatísticas por Correlação (Lista):**
  - Exibe a "word1" e o tempo mínimo recorde para respondê-la.
  - No caso de `<->`, mostrar registros separados para ambos os lados.
- Botão "Zerar Estatísticas" (limpa o progresso deste jogo específico).

### 3. Edição de Perfil
- Formulário simples: Alterar Nome, Alterar Foto (salvar base64/Blob no IndexedDB) e Bio.
- Botão Salvar e Botão Voltar para Home.

### 4. Gameplay (A Tela do Jogo em si)
- **Header do Jogo:**
  - Tempo da sessão atual / Tempo total gasto neste jogo.
  - Acertos e Erros da sessão atual / Acertos e Erros históricos deste jogo.
  - Botão "Encerrar Sessão" (Volta para Home).
- **Lógica de Sorteio (Round):**
  - Se a lista estiver vazia ou todos os itens já tiverem sido respondidos, recarregue a lista completa (inicia novo ciclo).
  - Sorteio **sem reposição** (remoção dos elementos sorteados para evitar repetição no mesmo ciclo).
- **Modo Insertion:**
  - Exibe a Pergunta. Foca no input text automaticamente.
  - Usuário digita e confirma (via botão ou tecla `Enter`).
- **Modo Selection:**
  - Exibe a Pergunta. Exibe 5 opções (1 correta e 4 erradas sorteadas do próprio banco de palavras do jogo atual).
  - *Edge case:* Se o jogo tiver menos de 5 correlações cadastradas, desative o modo selection ou preencha o restante das opções com variações/palavras genéricas.
  - Confirmação via clique do mouse, ou atalhos do teclado (`1, 2, 3, 4, 5` e `Enter` para confirmar).
- **Feedback após resposta:**
  - O app deve informar claramente se o usuário Acertou ou Errou (ex: cor verde/vermelha e mostrar a resposta correta em caso de erro).
  - Deve haver um pequeno delay (ex: 1.5 segundos) ou um botão "Próxima" antes de pular para a etapa 1 do loop do jogo, permitindo que o usuário veja o resultado.

# Entregáveis
Por favor, forneça:
1. Uma sugestão de estrutura de pastas para o projeto.
2. O código do Parser que lê e transforma o `.txt` em estado global.
3. O código principal da lógica do Jogo (Store do Zustand para gerenciar sorteios, pontuação e temporizadores).
4. O componente da tela de Gameplay (Modo Insertion e Selection integrados com a lógica e os atalhos de teclado).
Comece explicando a estrutura do estado global e em seguida passe para o código.