# Nômade

**O próximo capítulo é lá fora.** Um planejador de viagens para dar lugar às pequenas descobertas: roteiro por dia, mapa ilustrado, orçamento e bagagem em um único espaço.

[Explorar demonstração](https://gustapaz.github.io/nomade/)

![Visão geral do Nômade](docs/inicio.png)

## O que dá para fazer

- Criar, editar e excluir viagens; escolher entre seis destinos, de 1 a 7 dias e até 10 viajantes.
- Começar com experiências de exemplo ou um roteiro em branco e adicionar novos dias.
- Explorar destinos por região e busca sem acentos, guardar experiências nos favoritos e incluí-las numa viagem compatível.
- Criar e editar experiências, ajustar horário, duração, notas, custo por pessoa, transferir entre dias e reorganizar com controles acessíveis por teclado.
- Identificar horários sobrepostos e marcar experiências como concluídas.
- Selecionar paradas no mapa ilustrado e abrir sua visualização ampliada.
- Acompanhar o orçamento: experiências multiplicadas pelo número de viajantes, estimativas extras do grupo, totais por categoria e saldo previsto.
- Organizar a bagagem com filtros, itens próprios e progresso da lista.
- Exportar roteiro e bagagem em arquivo de texto e restaurar o exemplo quando quiser.

![Roteiro e mapa ilustrado](docs/roteiro.png)

## Stack e decisões

React 19, TypeScript em modo estrito e Vite 8. Context, hooks e funções puras separam estado, regras de cálculo e apresentação. Valores monetários usam centavos inteiros. Páginas são carregadas sob demanda, a navegação usa fragmentos de URL compatíveis com refresh no GitHub Pages e o build configura a base `/nomade/`.

CSS responsivo, fonte DM Sans variável hospedada localmente e ilustrações SVG criadas no projeto. O mapa é um SVG esquemático com marcadores ligados ao roteiro: não há SDK, tiles remotos nem API de mapas. Diálogos nativos têm nomes acessíveis, foco inicial, ciclo de Tab e retorno ao controle de origem. Links de salto, rótulos, estados vazios e movimento reduzido estão implementados.

Títulos, idioma, descrição e canonical estão configurados. Como é um app interativo, requer JavaScript; não há pré-renderização das telas de viagens nem promessa de indexação do estado pessoal.

## Executar

Requer Node.js 24 ou superior e npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

O endereço inclui `/nomade/`; a saída está em `dist/`. O build verifica os tipos, gera as ilustrações e empacota os arquivos estáticos. O workflow testa e publica no Pages sem criar commits. A abordagem de app com build local segue a [documentação do React](https://react.dev/learn/build-a-react-app-from-scratch).

## Mock, privacidade e limites

Destinos são reais; experiências, preços, roteiros, referências de localização e mapas são fictícios. Lia Costa é um perfil de demonstração. Não há reservas, compras, previsão do tempo, câmbio, localização do visitante nem navegação geográfica real. Não use as ilustrações para se orientar ou os valores para tomar decisões de viagem.

Todos os custos estão em reais, sem conversão cambial. Custos de experiências são por pessoa; estimativas extras são do grupo. O total previsto inclui experiências concluídas e pendentes. Setas alteram a ordem visual e não os horários. A bagagem é apenas um exemplo editável.

Viagens, favoritos, notas e bagagem ficam na chave `nomade-workspace` do localStorage. Limpar os dados do site apaga alterações. Não há sincronização entre dispositivos ou abas, autenticação, backend, banco, APIs de aplicação, analytics ou mensagens. Use apenas conteúdo fictício. O arquivo exportado é local e não realiza reservas. A hospedagem estática segue a [política de privacidade do GitHub](https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement).

## Validação

Dez testes com o runner nativo do Node cobrem criação de roteiros, custos por viajante e do grupo, saldo negativo, conflitos de horário, reordenação imutável, edição sem mudança de posição, transferência entre dias, datas locais, recuperação de dados inválidos e exportação. Build e checagem estrita do TypeScript validados.

Inspeção manual em 320, 390, 768 e 1440 pixels: criação/edição/exclusão de viagem, experiência própria, inclusão a partir da exploração, alertas de sobreposição, mapa e ampliação, orçamento com centavos, bagagem, busca, favoritos, persistência após refresh, download do roteiro e restauração. Teclado: ciclo de Tab, Escape e retorno de foco no menu e nos diálogos. Não foram medidos escores Lighthouse nem realizada auditoria completa com leitores de tela.

## Licenças

Código, ícones e ilustrações: [MIT](LICENSE), Gustavo Paz. Fonte DM Sans: [SIL Open Font License 1.1](docs/DM-SANS-OFL.txt). Licenças também acompanham a distribuição estática em `public/licenses/`.
