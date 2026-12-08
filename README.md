



criação e desenvolvimento da janela 2 
urbanização e conceito de desigualdade / segregação socioespacial
# Mapa de Natal

Página do Observatório da Desigualdade Socioespacial de Natal. A tela abre com a cidade inteira enquadrada e sem bairro selecionado. O painel de Ponta Negra é a referência visual para os demais perfis.

## Executar

Com Node.js 22.12 ou posterior, abra o terminal na pasta do projeto:

```sh
npm ci
npm run dev
```

A página estará em [localhost:5173/mapa.html](http://localhost:5173/mapa.html). O Vite abre o navegador automaticamente.

Para rodar a versão de produção:

```sh
npm run build
npm run preview
```

O ZIP também vem com uma versão compilada em `dist/`. Para testar essa versão **sem npm e sem internet**, use Python 3 na pasta do projeto:

```sh
python3 -m http.server 8000 --directory dist
```

Acesse [localhost:8000/mapa.html](http://localhost:8000/mapa.html). No Windows, use `py` se `python3` não estiver disponível. Use um servidor HTTP local para abrir os módulos do navegador.

## Como o mapa funciona

- O arquivo `mapa.html` tem o HTML e o template Vue. O Tailwind monta o layout. `css/style.css` guarda os tokens de cor e tipografia e os estilos específicos do mapa. Inter e Manrope são servidas localmente.
- Em `js/mapa.js`, a Options API do Vue guarda a seleção em `bairroSelecionadoId`. Clicar em um polígono ou escolher um resultado chama `selecionarBairro()`. O mesmo ID atualiza a cor do vetor, o campo, o marcador e o perfil.
- A busca aceita acentos e maiúsculas ou minúsculas. Use **↑**, **↓**, **Enter** e **Esc** no campo. O botão **×** limpa a seleção e volta ao mapa inicial.
- A câmera altera o `viewBox` do SVG. O zoom automático considera o tamanho do bairro. Use **+** e **−** para variar a escala entre 1× e 2,75×. Arraste o mapa com o mouse ou com o dedo quando ampliado. O botão de restaurar volta ao enquadramento inicial e mantém o perfil aberto.
- O painel usa rolagem interna quando o conteúdo ultrapassa a altura do mapa no desktop. Abaixo de 1024 px, o mapa e o painel ficam empilhados. As transições respeitam a preferência do sistema por movimento reduzido.

## Editar os dados e integrar ao projeto

Cada objeto em `dados/bairros.json` tem o ID original do SVG, o nome exibido, a zona, os textos, as etiquetas, os desafios e as fontes com datas. Ao corrigir um perfil, mantenha o ID igual ao do atributo `id` dentro do grupo `RN_NATAL_bairros`. O SVG de exibição é `assets/mapa-natal.svg`. A cópia identificada de origem está em `assets/mapa-original-identificado.svg`.

A página usa HTML, Vue 3, Tailwind e Vite. O campo pesquisável e os controles têm estilos próprios para reproduzir o Figma, por isso a instalação não inclui daisyUI. Os itens de navegação do cabeçalho são demonstrativos. O projeto é independente, pois os arquivos dos demais integrantes não foram fornecidos.

Consulte [FONTES.md](FONTES.md) para a auditoria geográfica, critérios editoriais e atribuição.

## Verificação

A versão compilada foi exercitada no Chromium em 1366 × 768, 1440 × 900, 1920 × 1080, 834 × 1112 e 390 × 844. Foram conferidos cliques nos 37 polígonos selecionáveis e seleção dos 37 perfis pelo campo, incluindo os dados exibidos, busca com e sem acento, navegação por teclado, limpeza, tooltip, zoom, arraste e restauração. A revisão visual de Ponta Negra usou o enquadramento inicial com seleção ativa para comparar com o Figma.

O mapa é ilustrativo. A correspondência dos IDs foi verificada, mas há diferenças de contorno em relação ao IBGE e uma mudança legal posterior à revisão do SVG. Veja os detalhes em [FONTES.md](FONTES.md).
