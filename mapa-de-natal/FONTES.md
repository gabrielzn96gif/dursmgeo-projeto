# Fontes e conferência do Mapa de Natal

Referências consultadas em dezembro de 2026. As fontes de cada perfil, com URL e data dos dados ou da consulta, estão no campo `fontes` de [dados/bairros.json](dados/bairros.json).

## Perfil dos bairros

- As fichas municipais da publicação *Bairros de Natal*, 2ª edição, sustentam a história da ocupação e os aspectos territoriais dos 36 bairros históricos. [SEMURB, 2010](https://natal.rn.gov.br/media/sempla/Bairros_2010.pdf)
- O Anuário da SEMURB sustenta os indicadores de população, densidade, infraestrutura e licenciamento. Os valores de população por bairro marcados como 2022 são **estimativas do Anuário**. Os dados de drenagem e pavimentação têm referência de 2023. As unidades com Habite-se referem-se a 2017–2021. [Tabela de população e densidade](https://natal.rn.gov.br/media/semurb/publicacoes/Anuario_2023.pdf#page=29) · [Tabela de infraestrutura](https://natal.rn.gov.br/media/semurb/publicacoes/Anuario_2023.pdf#page=69) · [Licenciamento](https://natal.rn.gov.br/media/semurb/publicacoes/Anuario_2023.pdf#page=152)
- As características são sínteses das fontes. Os desafios identificam questões de planejamento para discussão no projeto. A redação considera dados do território e evita atribuir indicadores socioeconômicos aos moradores sem evidência.
- Parque das Colinas teve seu perfil escrito a partir da lei de criação. Os indicadores de Candelária anteriores ao desmembramento permanecem associados ao recorte histórico, sem transferência para o novo bairro. [Lei municipal 8.044/2026, art. 1º–2º e anexo I](https://www2.natal.rn.gov.br/_anexos/publicacao/dom/dom_20260129_extra_14468df3629fc2604915d88c0f85c332.pdf#page=6)

## Conferência geográfica

A verificação checou os 38 IDs e comparou os atributos `d` com o SVG identificado do kit. Todos os caminhos foram preservados. Os nomes e as posições foram comparados com o mapa de bairros da SEMURB e a cartografia de referência do estudo de Azevedo e Queiroz. [SEMURB, divisão administrativa](https://natal.rn.gov.br/media/sempla/Bairros_2010.pdf#page=4) · [Azevedo e Queiroz, 2013, figura 1](https://www.ub.edu/geocrit/b3w-1009.htm)

Também foi feito um cruzamento espacial com o shapefile de bairros do RN do Censo 2022, filtrado para Natal (`CD_MUN=2408102`) e projetado em SIRGAS 2000 / UTM 25S. Os caminhos do SVG foram alinhados a partir de centroides com ajuste afim. Depois, cada polígono foi comparado com todos os bairros do IBGE. A sobreposição da tabela é **interseção dividida pela união** e mede a semelhança entre contornos após o alinhamento. [IBGE, arquivo RN_bairros_CD2022.zip](https://geoftp.ibge.gov.br/organizacao_do_territorio/malhas_territoriais/malhas_de_setores_censitarios__divisoes_intramunicipais/censo_2022/bairros/shp/UF/RN_bairros_CD2022.zip)

Os 36 bairros históricos tiveram maior sobreposição com o bairro esperado. A mediana foi de 97,9%. Os desvios em Candelária, Cidade Nova, Mãe Luíza e Nova Descoberta são relevantes. Por exemplo, a sobreposição de Candelária ficou em 40,1%. Os dados exibidos são do bairro indicado no perfil, e sua geometria ilustrativa pode incluir ou deixar de fora áreas do recorte censitário. O alinhamento serve para conferir identidade e localização geral.

- **Parque das Colinas** já está no SVG de junho de 2026. Seu vetor tem a maior sobreposição com a Candelária do Censo 2022, compatível com a origem descrita na lei. A identificação foi confrontada com as referências do anexo legal. A malha de 2022 antecede a criação do bairro e não permite verificar a equivalência exata do seu contorno atual. [Lei 8.044/2026](https://www2.natal.rn.gov.br/_anexos/publicacao/dom/dom_20260129_extra_14468df3629fc2604915d88c0f85c332.pdf#page=6)
- **Morro Branco** foi criado em setembro de 2026 na porção norte de Nova Descoberta. Ele não tem vetor próprio na revisão de junho, fica fora do seletor e consta em `foraDaMalha` no JSON. O painel de Nova Descoberta sinaliza o desmembramento e o período da fonte. [Lei 8.197/2026](https://sapl.natal.rn.leg.br/media/sapl/public/normajuridica/2026/9378/lei_no_8.197_2026.pdf)
- **Parque das Dunas** é área protegida e fica fora da seleção. Sua localização na faixa costeira foi conferida no mapa municipal. Água e municípios vizinhos também ficam fora das interações. [SEMURB, ZPAs regulamentadas](https://natal.rn.gov.br/semurb/zpas-regulamentadas)

## Créditos cartográficos

*Mapa dos bairros de Natal (RN).svg*, de **Marcos Elias de Oliveira Júnior**, publicado no Wikimedia Commons sob [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/). Foi usada a revisão de 2 de junho de 2026 fornecida no kit. A adaptação do kit mudou enquadramento, cores, rótulos e identificadores. A página aplica estilos e interações sobre os caminhos do kit e mantém a geometria. [Arquivo e histórico no Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mapa_dos_bairros_de_Natal_(RN).svg)

## Correspondência por vetor

As grafias do IBGE nem sempre são as mesmas da SEMURB ou do kit. A página mantém a grafia exibida no kit e as chaves originais do SVG.

| ID do vetor | Correspondência no IBGE 2022 | Código IBGE | Sobreposição |
|---|---|---|---:|
| `Alecrim` | Alecrim | 2408102011 | 98,9% |
| `Areia_Preta` | Areia Preta | 2408102006 | 93,3% |
| `Barro_Vermelho` | Barro Vermelho | 2408102036 | 98,2% |
| `Bom_Pastor` | Bom Pastor | 2408102014 | 99,1% |
| `Candelaria` | Candelária | 2408102019 | 40,1% |
| `Capim_Macio` | Capim Macio | 2408102025 | 98,1% |
| `Cidade_Alta` | Cidade Alta | 2408102009 | 97,6% |
| `Cidade_da_Esperanca` | Cidade da Esperança | 2408102015 | 99,2% |
| `Cidade_Nova` | Cidade Nova | 2408102020 | 57,1% |
| `Dix_Sept_Rosado` | Dix-Sept Rosado | 2408102016 | 98,2% |
| `Felipe_Camarao` | Filipe Camarão | 2408102021 | 99,4% |
| `Guarapes` | Guarapés | 2408102022 | 98,7% |
| `Igapo` | Igapó | 2408102028 | 97,8% |
| `Lagoa_Azul` | Lagoa Azul | 2408102033 | 98,4% |
| `Lagoa_Nova` | Lagoa Nova | 2408102017 | 99,4% |
| `Lagoa_Seca` | Lagoa Seca | 2408102010 | 98,0% |
| `Mae_Luiza` | Mãe Luíza | 2408102007 | 72,4% |
| `Neopolis` | Neópolis | 2408102024 | 99,8% |
| `Nordeste` | Nordeste | 2408102013 | 98,9% |
| `Nossa_Senhora_da_Apresentacao` | Nossa Senhora da Apresentação | 2408102029 | 99,0% |
| `Nossa_Senhora_de_Nazare` | Nossa Senhora de Nazaré | 2408102037 | 98,9% |
| `Nova_Descoberta` | Nova Descoberta | 2408102018 | 75,2% |
| `Pajucara` | Pajuçara | 2408102034 | 98,6% |
| `Parque_das_Colinas` | Candelária no recorte pré-desmembramento | 2408102019 | 48,4% |
| `Parque_das_Dunas` | Área protegida fora da camada censitária de bairros | — | — |
| `Petropolis` | Petrópolis | 2408102005 | 96,4% |
| `Pitimbu` | Pitimbú | 2408102023 | 95,8% |
| `Planalto` | Planalto | 2408102038 | 97,1% |
| `Ponta_Negra` | Ponta Negra | 2408102026 | 99,4% |
| `Potengi` | Potengi | 2408102031 | 92,1% |
| `Praia_do_Meio` | Praia do Meio | 2408102002 | 95,3% |
| `Quintas` | Quintas | 2408102012 | 98,8% |
| `Redinha` | Redinha | 2408102035 | 97,8% |
| `Ribeira` | Ribeira | 2408102004 | 97,6% |
| `Rocas` | Rocas | 2408102003 | 93,2% |
| `Salinas` | Salinas | 2408102032 | 93,7% |
| `Santos_Reis` | Santos Reis | 2408102001 | 92,8% |
| `Tirol` | Tirol | 2408102008 | 94,4% |
