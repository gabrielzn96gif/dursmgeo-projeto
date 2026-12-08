# Participação Social | Natal em Foco

Página estática com HTML, CSS, JavaScript, Tailwind CSS 4 e daisyUI 5. As fontes Manrope e Inter e os ícones ficam em `assets/`.

## Abrir a página

Extraia a pasta inteira e abra `index.html` no navegador. O CSS já está compilado e a página funciona offline. Os links para serviços da Prefeitura exigem internet.

## Editar e compilar

Use Node.js 20 ou superior e npm.

1. Rode `npm ci`.
2. Edite o HTML em `index.html`, o CSS em `src/styles.css` e o JavaScript em `src/main.js`.
3. Rode `npm run build` para gerar `assets/styles.css` e a versão estática em `dist/`.
4. Rode `npm run dev` para abrir a versão de `dist/` em `http://localhost:3000`. Rode o build de novo após mudanças.

Para hospedar, use `dist/` como diretório público. O conteúdo da seção começa em `main#participacao-social`.

## Formulário de depoimentos

O formulário valida o relato e a autorização de uso acadêmico e permite baixar um rascunho em `.txt`. O processamento ocorre no navegador. A página não transmite o relato nem usa cookies ou armazenamento local. O envio online pode ser implementado quando a equipe definir o serviço de recebimento.

O e-mail, o WhatsApp e o atalho para o Fala Natal seguem a página da [Ouvidoria Geral do Município](https://natal.rn.gov.br/ouvidoria).
