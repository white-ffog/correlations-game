# Correlations Game

- Web app offline feito utilizando React.
- Não tem backend, utilizar tecnologias do front-end como local storage e outros para guardar informações.
- Fique livre para utilizar bibliotecas de icons, cores, estilos.
- A ideia principal é jogo de perguntas e respostas baseado em correlações entre termos.
  - Exemplo de correlações:
    - água -> water.
    - 3*3 -> 9.
    - mês 12 -> dezembro.
- Esses jogos de correlação irão ser passados pelo usuário utilizando uma notação padrão em um arquivo plano txt.

## Notação dos correlations games

A notação das correlações vai funcionar na seguinte estrutura:

```plain
"word1" -> "word2"
"word3" -> "word4"
"word5" <-> "word6"
"word7" -> "word8"
...
```

- `->` representa uma relação unidirecional
  - Exemplo: `"2^4" -> "16"`
    - No jogo vai aparecer perguntando qual valor é correlacionado a "2^4". Porém, o contrário, ou seja, qual valor é correlacionado com "16", nunca vai aparecer
- `<->` representa uma relação bidirecional
  - Exemplo: `"pedra" <-> "rock"`
    - No jogo vai aparecer perguntando qual valor é correlacionado com "pedra". 
    - No jogo vai aparecer perguntando qual valor é correlacionado com "rock".
    - É como se existisse duas relações: `"pedra" -> "rock"` e `"rock" -> "pedra"`

## Páginas do aplicativo

### Home

- Pagina principal 
  - Deve mostrar uma lista de games de correlação que podem ser carregados por arquivos txt.
    - Deve permitir o usuário importar um correlation game em um arquivo plano .txt
    - Deve permitir o usuário editar textualmente um correlation ao game existente.
    - Deve permitir o usuário deletar correlation ao game existente.
    - Deve permitir o usuário baixar o correlation game no format txt.
    - Deve permitir o usuário começar um jogo usando dois modos
      - Insertion Mode: o valor é inserido em um input.
      - Selection Mode: 5 valores aparecem e o usuário precisa selecionar o correto.
    - Cada game de correlação tem que ter um botão para ir para a página de informações de pontuação (essas informações devem ficar em uma página separada).
  - Informações de perfil de usuário 
    - nome de usuário
    - imagem de usuário
    - tempo total no app.
    - quantidade de acertos e erros, considerando todos os jogos de correlação.

### Página de informações do correlation game (chegar aqui apertando em um botão de informações em algum item da lista de correlation games da home)

- Informações que deve estar presentes:
    - Deve permitir o usuário selecionar os tipos de comparação no caso de insertion game:
      - Essa vai ser a forma de comparar no caso de uma correlação `"word1" -> "word2"` quando a entrada do usuário for `input1` então utilizar esse método para comparar se `input1 == "word2"` 
      - Trim e Case Insensitive: Ignorar diferenças entre letras maiúsculas e minúsculas. Remover espaço do começo e do fim do input do usuário.
      - Estrito (Padrão): esse aqui a comparação tem que ser estritamente igual.
      - Fuzzy: Uma comparação aproximada entre o input do usuário e o `"word2"`.
    - Tempo total gasto (horas e minutos).
    - Número de acertos.
    - Número de errors.
    - Tempo médio de resposta (corretas e erradas) (minutos e segundos).
    - Tempo máximo de acerto (minutos e segundos).
    - Tempo mínimo de acerto (minutos e segundos).
- Tempo de acerto para cada correlação (minutos e segundos).
  - Aqui deve ser uma lista e ter a primeira parte da correlação ou seja `"word1" -> "word2"` aqui deve aparecer "word1" e o tempo mínimo para responder essa correlação.
    - No caso de "word5" <-> "word6", mostrar tanto "word5" quanto "word6".
- Botão para restar as informações.
- Botão para voltar para o home.
- Por padrão mostrar tempo 0 

### Edição de Perfil 

- Página de adição de perfil, que permite o usuário trocar o nome dele, mudar a imagem, colocar uma pequena bio.
- Botão para voltar para o home

### Página do correlation game em sí (entra aqui clicando em algum correlation game presente na lista mostrada na home)

- Aqui é o que o jogo vai funcionar de verdade
- Mostra tempo da sessão atual
- Mostra tempo total no correlation game em questão
- Mostra acertos e erros da sessão atual
- Mostra acerto e erros considerando todas as seções
- O jogo funciona assim:
    - Para o modo insertion:
        1. Se a lista de correlações tiver acabado (ou vazia), carregar todas as correlações.
        2. Sorteia uma valor da lista de correlações.
           - Nesse caso vamos fazer um sorteio com remoção dos elementos sorteados para evitar a repetição.
        3. Mostra para o usuário o valor e pede para ele inserir textualmente a correlação.
        4. Usuário insere a correlação e confirma.
        5. O jogo diz se ele acertou ou errou.
        6. Volta para a etapa 1.
    - Para o modo selection:
        1. Se a lista de correlações tiver acabado (ou vazia), carregar todas as correlações.
        2. Sorteia uma valor da lista de correlações.
           - Nesse caso vamos fazer um sorteio com remoção dos elementos sorteados para evitar a repetição.
        3. Mostra para o usuário o valor. Mostra 5 correlações, sendo que 1 das 5 é a correta.
        4. Usuário seleciona a correlação e confirma.
        5. O jogo diz se ele acertou ou errou.
        6. Volta para a etapa 1.
- Essa tela deve ter alguns atalhos
  - selection mode:
    - números 1, 2, 3, 4, 5 do teclado selecionam as opções
    - tecla enter confirma escolha
  - insertion mode
    - tecla enter confirma a escrita completa da correlação
- Botão para encerrar a sessão do correlation game e voltar para home.

