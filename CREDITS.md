# Credits and terms

The code and the original artwork (ground textures and little models) are under the [MIT licence](LICENSE). Everything below belongs to its authors and keeps their terms. Check those terms before you reuse the data elsewhere.

## Data

| What | Producer | How it was read |
| --- | --- | --- |
| Population 2026; crops, herds, fish and forest products 2025 (PAM, PPM, PEVS), 121 products in all municipalities; GDP 2023; wages, companies and other organisations 2024 (CEMPRE, tables 9509 and 9528) | IBGE | [IBGE's own services](https://sidra.ibge.gov.br/) |
| Census 2022 | IBGE | Final results on income, schooling, work and moves, from [SIDRA](https://sidra.ibge.gov.br/); address register, [CNEFE](https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/); census tracts and population grid, through IPEA's [censobr](https://github.com/ipeaGIT/censobr) and [geobr](https://github.com/ipeaGIT/geobr) |
| GDP by sector 2021 | IBGE | Copy in [financas_municipais](https://github.com/cleitonfranco74/financas_municipais) |
| Roads and railways; names of rivers; districts and villages | IBGE | [Continuous maps](https://www.ibge.gov.br/geociencias/cartas-e-mapas/bases-cartograficas-continuas/15759-brasil.html) of 1:250,000, edition of 2025, and of 1:1,000,000; places of the 2022 census |
| Altitude of the towns | IBGE | [Register of places of 2010](https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/localidades/cadastro_de_localidades_selecionadas_2010/) |
| Infant mortality, names of the people, inequality of the states | IBGE | [IBGE Cidades](https://cidades.ibge.gov.br/) and SIDRA |
| Mining titles in force and exploration permits, December 2026: outlines, substances and holders | National Mining Agency (ANM), SIGMINE | [ANM's own map service](https://geo.anm.gov.br/arcgis/rest/services/SIGMINE/dados_anm/MapServer) |
| Mining dams, December 2026; mines of critical and strategic minerals, 2025; royalties, 2025 | ANM | ANM's map services: [dams](https://geo.anm.gov.br/arcgis/rest/services/Producao/Barragens_Dashboard_Publico/MapServer), [mines](https://geo.anm.gov.br/arcgis/rest/services/PEM_Minas_MinCriticos2025_v1/MapServer); CFEM |
| Power plants, 23 December 2026 | ANEEL | [Generation register, SIGA](https://dadosabertos.aneel.gov.br/dataset/siga-sistema-de-informacoes-de-geracao-da-aneel), open data |
| Ethanol and biodiesel plants, refineries | EPE, with data of ANP | [EPE's web map](https://gisepeprd2.epe.gov.br/WebMapEPE/) |
| Oil and gas fields, October 2026 | ANP | Monthly bulletin; outlines from GeoANP |
| Oil and gas of the wells on land by town, September 2026; royalties paid to each town, 2025 | ANP | [Royalties and other payments](https://www.gov.br/anp/pt-br/assuntos/royalties-e-outras-participacoes) |
| Accounts of the town halls, 2025 | National Treasury, Siconfi | [Treasury's open service](https://siconfi.tesouro.gov.br/) |
| Protected places, archaeological sites and living traditions, 2026 | Iphan | [Iphan's map service](https://geoserver.iphan.gov.br/geoserver/web/); archaeological sites only by hexagon |
| Products with a name of their own, November 2026 | INPI | [Lists of geographical indications](https://www.gov.br/inpi/pt-br/servicos/indicacoes-geograficas/pedidos-de-indicacao-geografica-no-brasil), PDF files |
| Museums 2026, with address, subject and entrance | Ibram, MuseusBR | [National museum register](https://cadastro.museus.gov.br/) |
| Caves and geological sites | Geological Survey of Brazil | [Map services of the survey](https://geoportal.sgb.gov.br/geosgb/), with the caves of ICMBio's CANIE |
| School scores, IDEB 2025 | INEP | IBGE Cidades |
| Students, higher education census 2025 | INEP | Copy in [observatorio-educacao-superior](https://github.com/esidiao/observatorio-educacao-superior) |
| Master's and doctoral students 2024 | CAPES | [CAPES open data](https://dadosabertos.capes.gov.br/) |
| Municipal development index (IFDM) 2023 | Firjan | [IFDM](https://www.firjan.com.br/ifdm/), edition of 2025 |
| Human development and life expectancy 2010 | UNDP, IPEA, Fundação João Pinheiro: Atlas Brasil | Copy in [IDHM](https://github.com/mauriciocramos/IDHM) |
| Temperature and rainfall, 1981 to 2010 | CHELSA V2.1, Swiss Federal Research Institute WSL (Karger and others, 2017) | [Global grids of 1 km](https://doi.org/10.16904/envidat.228), averaged by hexagon and by municipality |
| Land cover 1985 to 2025 | MapBiomas, Collection 11 | Totals by municipality by Marcos Cardoso, in [dashboard-mapbiomas-solo](https://github.com/CardosoMvs/dashboard-mapbiomas-solo) |
| Rivers and the way of the water | HydroSHEDS, WWF | [HydroSHEDS](https://www.hydrosheds.org/): flow directions (version 1) |
| Limits, biomes, conservation units, Indigenous lands, Quilombola areas | IBGE, MMA, FUNAI, INCRA | IPEA's [geobr](https://github.com/ipeaGIT/geobr) |
| Airports, ports, stadiums, World Heritage | ANAC through Hórus, ANTAQ and the ministry, CBF, UNESCO | The producers' lists; airport positions from [OurAirports](https://ourairports.com/data/) (public domain); four port figures through the press |
| Country borders | [Natural Earth](https://www.naturalearthdata.com/) (public domain) | |

Every place on the map names its own source page. The whole list is in [data/sources.json](data/sources.json) and in the map, under **Sources and method**.

MapBiomas data are under [CC BY](https://brasil.mapbiomas.org/en/termos-de-uso/) and ask for this citation: MapBiomas – Collection 11 of the annual series of Maps of Land Cover and Use of Brazil, accessed on 22 December 2026 through the link: https://github.com/CardosoMvs/dashboard-mapbiomas-solo

This product, Pindorama, incorporates data from the HydroSHEDS version 1 database which is © World Wildlife Fund, Inc. (2006-2022) and has been used herein under license. WWF has not evaluated the data as altered and incorporated within Pindorama, and therefore gives no warranty regarding its accuracy, completeness, currency or suitability for any particular purpose. Portions of the HydroSHEDS v1 database incorporate data which are the intellectual property rights of © USGS (2006-2008), NASA (2000-2005), ESRI (1992-1998), CIAT (2004-2006), UNEP-WCMC (1993), WWF (2004), Commonwealth of Australia (2007), and Her Royal Majesty and the British Crown and are used under license. The HydroSHEDS v1 database and more information are available at https://www.hydrosheds.org. The rivers in `data/lines.json` and the way of the water in `data/hexa.json` were made from it: pass them on only as part of this map, with these words and under the [licence of HydroSHEDS](https://www.hydrosheds.org/products/hydrosheds).

## Pictures

- Land colours outside Brazil: NASA Blue Marble.
- Relief: NASA Earth Observatory / Jesse Allen, using GEBCO data.
- Sea depth: NOAA ETOPO.

## Icons and letters

- Icons by Delapouite, Lorc, Skoll, Caro Asercion, Rihlsul, Sbed, Lord Berandas, Carl Olsen, Badges, Pierre Leducq, Quoting, John Redman, Cathelineau, Faithtoken, Zeromancer, DarkZaitzev and Various Artists, from [game-icons.net](https://game-icons.net), under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). They were turned into single paths and recoloured, and some were changed. Others were drawn for this map.
- Interface icons: [Phosphor Icons](https://phosphoricons.com), MIT licence (same wording as in [LICENSE](LICENSE)), copyright (c) 2023 Phosphor Icons.
- Letters: Alegreya Sans and Alegreya Sans SC, SIL Open Font License, in [fonts/LICENSE.txt](fonts/LICENSE.txt).
