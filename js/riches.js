/* Pindorama: the resources of Brazil. Crops, vegetables, fruit, herds, fish, forests, metals, rocks, gems and energy: their names, colours, figures and maps. */
(function(){
'use strict';
const P=window.P=window.P||{},T=P.T;
/* categories: icon, colour, name, short name, ramp of the maps by municipality, IBGE survey */
P.RCAT=[
 {id:'lav',ic:'soy',c:'#557A18',n:['Crops','Lavouras'],r:'campo',s:'PAM'},
 {id:'hor',ic:'carrot',c:'#A8481C',n:['Vegetables','Hortaliças'],r:'industria',s:'PAM'},
 {id:'fru',ic:'orange',c:'#B9501F',n:['Fruit','Frutas'],r:'industria',s:'PAM'},
 {id:'cri',ic:'cattle',c:'#7A4E2D',n:['Livestock','Criação'],r:'gente',s:'PPM'},
 {id:'pes',ic:'tilapia',c:'#2C6AA8',n:['Fish and seafood','Peixes e mariscos'],s_:['Fish','Peixes'],r:'gente',s:'PPM'},
 {id:'sil',ic:'birch',c:'#2B7D3F',n:['Planted forests','Florestas plantadas'],s_:['Planted','Plantadas'],r:'natureza',s:'PEVS'},
 {id:'ext',ic:'acai',c:'#5B2A86',n:['Gifts of the forest','Frutos da mata'],s_:['Forest','Da mata'],r:'natureza',s:'PEVS'},
 {id:'met',ic:'mine',c:'#8F3B2B',n:['Metals','Metais']},
 {id:'roc',ic:'rock',c:'#59627A',n:['Rocks and minerals','Rochas e minerais'],s_:['Rocks','Rochas']},
 {id:'gem',ic:'gem',c:'#7C3C9E',n:['Gems','Pedras preciosas'],s_:['Gems','Gemas']},
 {id:'ene',ic:'bolt',c:'#9A6500',n:['Energy','Energia']},
 {id:'tes',ic:'chest',c:'#0F766E',n:['Treasures','Tesouros']}];
/* what is counted, by unit */
const WHAT={coffee:['Tonnes harvested','Toneladas colhidas'],cri:['Head','Cabeças'],ha:['Hectares planted','Hectares plantados'],dairy:['Litres a year','Litros por ano'],dz:['Dozen a year','Dúzias por ano'],kg:['Kilos a year','Quilos por ano'],m:['Cubic metres a year','Metros cúbicos por ano'],un:['Fruits harvested','Frutos colhidos'],t:['Tonnes a year','Toneladas por ano']};
/* minerals: name, symbol, icon, colour on the map, text */
const MI={met:{
 iron:['Iron','Ferro','Fe','mine','#B5342A','The raw material of steel and Brazil’s largest mining product. It comes from the Iron Quadrangle, in Minas, and from the Carajás range, in Pará.','Matéria-prima do aço e principal produto da mineração do Brasil. Vem do Quadrilátero Ferrífero, em Minas, e da Serra dos Carajás, no Pará.'],
 gold:['Gold','Ouro','Au','mine','#BD8400','Half of the area with a title is in Mato Grosso, almost all of it for small miners. The largest mine is Morro do Ouro, in Paracatu.','Metade da área com título fica em Mato Grosso, quase toda de garimpo. A maior mina é a do Morro do Ouro, em Paracatu.'],
 bauxite:['Bauxite','Bauxita','Al','mine','#DF6A20','The ore of aluminium. Four fifths of the area with a title are in Pará, from Paragominas to Oriximiná.','O minério do alumínio. Quatro quintos da área com título ficam no Pará, de Paragominas a Oriximiná.'],
 copper:['Copper','Cobre','Cu','mine','#C46A2B','It goes into wires, motors and pipes. The large mines are in Carajás, in northern Goiás and in the north of Bahia.','Vai para fios, motores e canos. As grandes minas ficam em Carajás, no norte de Goiás e no norte da Bahia.'],
 nickel:['Nickel and cobalt','Níquel e cobalto','Ni','mine','#2E8E57','For stainless steel and batteries. Pará and Goiás share nine tenths of the area with a title.','Para aço inoxidável e baterias. Pará e Goiás dividem nove décimos da área com título.'],
 manganese:['Manganese','Manganês','Mn','mine','#6B4A9E','It makes steel harder and goes into batteries. The titles run from Minas and Pará to Mato Grosso and Bahia.','Deixa o aço mais duro e entra nas pilhas. Os títulos vão de Minas e do Pará a Mato Grosso e à Bahia.'],
 niobium:['Niobium','Nióbio','Nb','mine','#00838F','A little of it makes steel stronger and lighter. Brazil leads the world, with the mines of Araxá, in Minas, and Catalão, in Goiás.','Um pouco dele deixa o aço mais forte e mais leve. O Brasil lidera o mundo, com as minas de Araxá, em Minas, e de Catalão, em Goiás.'],
 tin:['Tin','Estanho','Sn','mine','#587887','Cassiterite, its ore, comes from the Amazon: Rondônia, southern Pará and the Pitinga mine, in Amazonas.','A cassiterita, seu minério, vem da Amazônia: Rondônia, sul do Pará e a mina de Pitinga, no Amazonas.'],
 tantalum:['Tantalum','Tântalo','Ta','mine','#7A6BB0','A rare metal for phones and other electronics. More than half of the area with a title is in Rio Grande do Norte.','Metal raro dos celulares e de outros eletrônicos. Mais da metade da área com título fica no Rio Grande do Norte.'],
 lithium:['Lithium','Lítio','Li','mine','#D81B60','The metal of batteries. The mines are in the Jequitinhonha valley, in Araçuaí and Itinga; companies are also looking in Ceará and Bahia.','O metal das baterias. As minas ficam no vale do Jequitinhonha, em Araçuaí e Itinga; empresas procuram também no Ceará e na Bahia.'],
 rare_earths:['Rare earths','Terras raras','TR','mine','#C2185B','Metals for magnets, motors and screens. All the titles in force are in Minaçu, in Goiás. The largest area under study is in Bahia.','Metais de ímãs, motores e telas. Todos os títulos em vigor ficam em Minaçu, em Goiás. A maior área em pesquisa fica na Bahia.'],
 zinc:['Zinc and lead','Zinco e chumbo','Zn','mine','#2B6FD6','Zinc keeps steel from rusting. The mines at work are in Vazante and Paracatu, in Minas, and in Aripuanã, in Mato Grosso.','O zinco protege o aço da ferrugem. As minas em atividade ficam em Vazante e Paracatu, em Minas, e em Aripuanã, em Mato Grosso.'],
 tungsten:['Tungsten','Tungstênio','W','mine','#4D5A2E','A very hard metal for tools and drills. The old mines of scheelite are in Currais Novos, in Rio Grande do Norte.','Metal muito duro, de ferramentas e brocas. As antigas minas de scheelita ficam em Currais Novos, no Rio Grande do Norte.'],
 titanium:['Titanium','Titânio','Ti','mine','#3E53A4','Used in white paint and light alloys. It comes from sands of the coast and from the rocks of the Alto Paranaíba, in Minas.','Usado em tinta branca e em ligas leves. Vem de areias do litoral e das rochas do Alto Paranaíba, em Minas.'],
 vanadium:['Vanadium','Vanádio','V','mine','#A34E6B','It makes steel stronger. In Maracás, in Bahia, it is the main product of the mine, which is rare in the world.','Deixa o aço mais resistente. Em Maracás, na Bahia, é o produto principal da mina, o que é raro no mundo.'],
 zirconium:['Zirconium','Zircônio','Zr','mine','#B56BE0','It stands heat and corrosion. Three quarters of the area with a title are in southern Tocantins, in Jaú do Tocantins and Palmeirópolis. Most titles are small ones in Caldas, in Minas.','Resiste ao calor e à corrosão. Três quartos da área com título ficam no sul do Tocantins, em Jaú do Tocantins e Palmeirópolis. A maioria dos títulos é pequena e fica em Caldas, em Minas.'],
 chromium:['Chromium','Cromo','Cr','mine','#779A31','It makes steel stainless. Nearly four fifths of the area with a title are in northern Bahia, around Andorinha and Campo Formoso.','Deixa o aço inoxidável. Quase quatro quintos da área com título ficam no norte da Bahia, em volta de Andorinha e Campo Formoso.'],
 beryllium:['Beryl','Berilo','Be','mine','#00A88F','The ore of the light metal beryllium, and the mineral of emeralds and aquamarines. Three quarters of the area are in Minas.','O minério do berílio, metal leve, e o mineral das esmeraldas e águas-marinhas. Três quartos da área ficam em Minas.'],
 uranium:['Uranium','Urânio','U','atom','#8A9500','Fuel of nuclear plants, mined only by a state company. The mine at work is in Caetité, in Bahia; the next one is planned for Santa Quitéria, in Ceará.','Combustível das usinas nucleares, minerado só por uma estatal. A mina em atividade fica em Caetité, na Bahia; a próxima está planejada para Santa Quitéria, no Ceará.'],
 silver:['Silver, platinum and palladium','Prata, platina e paládio','Ag','mine','#7C8894','Only two small titles, both in Curionópolis, in Pará. Most of Brazil’s silver comes as a by-product of gold, copper and lead.','Só dois títulos pequenos, os dois em Curionópolis, no Pará. A maior parte da prata do Brasil sai junto com ouro, cobre e chumbo.']},
roc:{
 limestone:['Limestone','Calcário','','wallstone','#4A92C6','It turns into cement, lime and food for the soil. It is found in every region.','Vira cimento, cal e corretivo para a lavoura. Existe em todas as regiões.'],
 clay:['Clay','Argila','','clay','#C25B2B','For bricks, tiles and floors. Minas and Santa Catarina have two fifths of the area with a title.','Para tijolos, telhas e pisos. Minas e Santa Catarina têm dois quintos da área com título.'],
 sand:['Sand and gravel','Areia e cascalho','','sand','#B98B1F','The mineral with most titles in the country: more than half of all of them. It comes from river beds and banks, for building.','O mineral com mais títulos do país: mais da metade de todos. Sai do leito e das margens dos rios, para construção.'],
 granite:['Ornamental granite','Granito ornamental','','stone','#B2476B','Rocks sawn into slabs. Espírito Santo and Minas have three fifths of the area with a title.','Rochas serradas em chapas. Espírito Santo e Minas têm três quintos da área com título.'],
 gneiss:['Crushed stone','Pedra britada','','gravel','#6B7A85','Gneiss, basalt and diabase crushed for concrete and roads.','Gnaisse, basalto e diabásio moídos para concreto e estradas.'],
 marble:['Marble','Mármore','','marble','#7295AF','Limestone changed by heat and pressure. Bahia has the largest area with a title, and the beige marble of Ourolândia.','Calcário transformado por calor e pressão. A Bahia tem a maior área com título e o mármore bege de Ourolândia.'],
 quartzite:['Quartzite and sandstone','Quartzito e arenito','','rock','#9C8563','Light stones for floors and table tops, above all from Bahia, Minas and Ceará.','Pedras claras de pisos e bancadas, sobretudo da Bahia, de Minas e do Ceará.'],
 slate:['Slate','Ardósia','','slate','#2F465C','Floors, roofs and table tops. Nearly nine tenths of the area are in Minas, around Papagaios and Pompéu.','Pisos, telhados e mesas. Quase nove décimos da área ficam em Minas, em volta de Papagaios e Pompéu.'],
 gypsum:['Gypsum','Gipsita','','powder','#A98B72','It becomes plaster and boards. Half of the area is in the Araripe hinterland, in Pernambuco.','Vira gesso e placas. Metade da área fica no sertão do Araripe, em Pernambuco.'],
 coal:['Coal','Carvão mineral','','coal','#3B3A40','Found in the south: Santa Catarina, Rio Grande do Sul and a little in Paraná. It feeds power plants.','Existe no Sul: Santa Catarina, Rio Grande do Sul e um pouco no Paraná. Alimenta usinas.'],
 peat:['Peat','Turfa','','sesame','#6E5A3A','Half-rotted plants from flooded land, used in plant beds. Most of it is on the coast of Santa Catarina and São Paulo.','Restos de plantas de terras alagadas, usados em canteiros. A maior parte fica no litoral de Santa Catarina e de São Paulo.'],
 kaolin:['Kaolin','Caulim','','kaolin','#C97C5C','White clay for paper, paint and porcelain. The large deposits are in the Amazon.','Argila branca do papel, da tinta e da porcelana. As grandes jazidas ficam na Amazônia.'],
 phosphate:['Phosphate','Fosfato','P','mine','#8C6A22','The base of fertilisers. The mines are in the Alto Paranaíba, in Catalão, in Cajati and in Tocantins.','A base dos adubos. As minas ficam no Alto Paranaíba, em Catalão, em Cajati e no Tocantins.'],
 potash:['Potassium','Potássio','K','mine','#2E9A74','A fertiliser that Brazil mostly imports. The mine at work is in Sergipe; new ones are planned in Autazes, in Amazonas.','Adubo que o Brasil quase todo importa. A mina em atividade fica em Sergipe; há outras planejadas em Autazes, no Amazonas.'],
 rock_salt:['Rock salt','Sal-gema','','salt','#8FA6B8','Salt from deep underground, raw material of soda and plastics. There are only three titles, in Bahia, Alagoas and Sergipe.','Sal tirado do fundo da terra, matéria-prima da soda e do plástico. São só três títulos, na Bahia, em Alagoas e em Sergipe.'],
 sea_salt:['Sea salt','Sal marinho','','salt','#5FA3C7','Almost all the salt on Brazilian tables dries in the ponds of Rio Grande do Norte, around Mossoró and Macau. It needs no mining title.','Quase todo o sal da mesa do brasileiro seca nas salinas do Rio Grande do Norte, em volta de Mossoró e Macau. Não precisa de título de lavra.'],
 graphite:['Graphite','Grafita','C','mine','#2A2F36','The mineral of pencils, brakes and batteries. It comes from the border of Minas and Bahia, and from Itapecerica.','O mineral do lápis, dos freios e das baterias. Vem da divisa de Minas com a Bahia e de Itapecerica.'],
 quartz:['Quartz','Quartzo','','quartz','#9A6BD0','It becomes silicon, glass and electronics. Three quarters of the area are in Minas.','Vira silício, vidro e eletrônicos. Três quartos da área ficam em Minas.'],
 feldspar:['Feldspar and mica','Feldspato e mica','','feldspar','#B07A86','They go into glass and into the glaze of ceramics. They come from Minas, from Bahia and from the border of Rio Grande do Norte and Paraíba.','Entram no vidro e no esmalte das cerâmicas. Vêm de Minas, da Bahia e da divisa do Rio Grande do Norte com a Paraíba.'],
 talc:['Talc and soapstone','Talco e pedra-sabão','','pan','#5E8C68','A soft stone for powder, paint and pans. Minas and Paraná have four fifths of the area.','Pedra macia de pó, tinta e panela. Minas e Paraná têm quatro quintos da área.'],
 magnesite:['Magnesite','Magnesita','Mg','stone','#C08A5A','It lines furnaces. Two thirds of the area are in one place: Brumado, in Bahia.','Reveste fornos. Dois terços da área ficam num lugar só: Brumado, na Bahia.'],
 fluorite:['Fluorite','Fluorita','F','quartz','#5B8E4E','It helps to melt metals and gives the fluorine of industry. It comes above all from the south of Santa Catarina.','Ajuda a fundir metais e dá o flúor da indústria. Vem sobretudo do sul de Santa Catarina.'],
 barite:['Barite','Barita','Ba','rock','#8D7BA0','A heavy mineral used when drilling oil wells. Most of it is in Bahia.','Mineral pesado, usado na perfuração de poços de petróleo. A maior parte está na Bahia.'],
 bentonite:['Bentonite','Bentonita','','clay','#7F8F4E','A clay that swells with water, for casting moulds and drilling. Four fifths of the area are in Paraíba, around Boa Vista.','Argila que incha com água, de moldes de fundição e de perfuração. Quatro quintos da área ficam na Paraíba, em volta de Boa Vista.'],
 diatomite:['Diatomite','Diatomito','','powder','#B7A78B','A light powder made of tiny algae, used to filter drinks. It comes from old lakes of Rio Grande do Norte and Bahia.','Pó leve feito de algas minúsculas, usado para filtrar bebidas. Vem de antigas lagoas do Rio Grande do Norte e da Bahia.'],
 vermiculite:['Vermiculite','Vermiculita','','sesame','#A9822B','A mineral that puffs up in the fire like popcorn, for insulation and plant pots. Two thirds are in Goiás.','Mineral que estufa no fogo como pipoca, para isolamento e vasos. Dois terços ficam em Goiás.'],
 asbestos:['Asbestos','Amianto','','rock','#6C8A83','Fibres once used in roof tiles. The Supreme Court banned its use in Brazil in 2017, because it causes cancer.','Fibra antes usada em telhas. O Supremo proibiu o uso no Brasil em 2017, porque causa câncer.'],
 kyanite:['Kyanite','Cianita','','kyanite','#2447C9','A blue mineral that stands great heat, used to line furnaces. All the titles are in Minas.','Mineral azul que aguenta muito calor, usado para revestir fornos. Todos os títulos ficam em Minas.'],
 oil_shale:['Oil shale','Xisto betuminoso','','campfire','#5A3E2B','A rock soaked in oil. It is processed in São Mateus do Sul, in Paraná.','Rocha encharcada de óleo. É processada em São Mateus do Sul, no Paraná.'],
 water:['Mineral water','Água mineral','','bottle','#2E9BD6','Springs with a title to bottle the water or fill the pools. São Paulo and Minas have a third of the area.','Fontes com título para engarrafar a água ou encher as piscinas. São Paulo e Minas têm um terço da área.']},
gem:{
 diamond:['Diamond','Diamante','','jewel','#3D9BD1','It made Diamantina rich in the 18th century. Today Mato Grosso, around Juína, has almost half of the area with a title.','Enriqueceu Diamantina no século XVIII. Hoje Mato Grosso, em volta de Juína, tem quase metade da área com título.'],
 emerald:['Emerald','Esmeralda','','emerald','#138A52','From Itabira and Nova Era, in Minas, and from Tocantins, Bahia and Campos Verdes, in Goiás.','De Itabira e Nova Era, em Minas, e do Tocantins, da Bahia e de Campos Verdes, em Goiás.'],
 aquamarine:['Aquamarine','Água-marinha','','aquamarine','#1FA9B8','The blue sister of the emerald. More than half of the area is in Minas; Bahia comes next.','A irmã azul da esmeralda. Mais da metade da área fica em Minas; a Bahia vem depois.'],
 tourmaline:['Tourmaline','Turmalina','','tourmaline','#C2376B','It exists in almost every colour. The neon blue one is named after Paraíba; most of the area is in Minas.','Existe em quase todas as cores. A azul-néon leva o nome da Paraíba; a maior parte da área fica em Minas.'],
 topaz:['Imperial topaz','Topázio imperial','','topaz','#E08A1E','The golden topaz of Ouro Preto. All the titles in the country are there and next door, in Ouro Branco.','O topázio dourado de Ouro Preto. Todos os títulos do país ficam ali e no vizinho Ouro Branco.'],
 amethyst:['Amethyst and citrine','Ametista e citrino','','quartz','#7B3FB5','Purple quartz from hollow rocks in the north of Rio Grande do Sul, around Ametista do Sul.','Quartzo roxo de rochas ocas do norte do Rio Grande do Sul, em volta de Ametista do Sul.'],
 agate:['Agate','Ágata','','slate','#B5542F','Banded stones from old lava. More than half of the area is in Salto do Jacuí, in Rio Grande do Sul.','Pedras listradas de lavas antigas. Mais da metade da área fica em Salto do Jacuí, no Rio Grande do Sul.'],
 opal:['Opal','Opala','','gem','#E0708F','The stone of Pedro II, in Piauí, which has four fifths of the area with a title.','A pedra de Pedro II, no Piauí, que tem quatro quintos da área com título.'],
 alexandrite:['Alexandrite','Alexandrita','','alexandrite','#4C6E2F','Green by day and red under a lamp. It comes from the east and the northeast of Minas.','Verde de dia e vermelha à luz da lâmpada. Vem do leste e do nordeste de Minas.'],
 gems:['Other gems','Outras gemas','','minerals','#9B5AA8','Garnet, kunzite, rose quartz, ruby and others, above all in Minas and Tocantins.','Granada, kunzita, quartzo rosa, rubi e outras, sobretudo em Minas e no Tocantins.']}};
/* energy: name, icon, colour, text */
const EN={
 hydro:['Large hydro plants','Grandes hidrelétricas','hydro','#1F6FB5','Almost half of the power installed in the country. The largest are Belo Monte, Tucuruí and Brazil’s half of Itaipu.','Quase metade da potência instalada no país. As maiores são Belo Monte, Tucuruí e a metade brasileira de Itaipu.'],
 pch:['Small hydro plants','Pequenas hidrelétricas','mill','#4FA3D1','From 5 to 30 MW as a rule, with small lakes, above all in the South, in Minas and in Mato Grosso.','De 5 a 30 MW, em geral, com lagos pequenos, sobretudo no Sul, em Minas e em Mato Grosso.'],
 cgh:['Micro hydro plants','Micro-hidrelétricas','turbine','#5B7DB1','Up to 5 MW each. Some have been running for more than a hundred years.','Até 5 MW cada uma. Algumas funcionam há mais de cem anos.'],
 wind:['Wind farms','Parques eólicos','wind','#2AA5A0','The steady winds of the Northeast: Bahia and Rio Grande do Norte have almost two thirds of the power.','O vento constante do Nordeste: Bahia e Rio Grande do Norte têm quase dois terços da potência.'],
 solar:['Solar plants','Usinas solares','solar','#E0A100','Plants of 1 MW or more, on the sunny plains from Minas to Ceará. Panels on roofs are not counted.','Usinas de 1 MW ou mais, nas planícies ensolaradas de Minas ao Ceará. Os painéis em telhados não entram.'],
 thermal:['Biomass','Biomassa','biomass','#6E8B1F','Power from the leftovers of sugarcane, from pulp mills and from wood.','Energia do bagaço da cana, das fábricas de celulose e da madeira.'],
 fossil:['Gas, oil and coal','Gás, óleo e carvão','thermal','#5A5450','They fill in when the reservoirs run low. Many towns of the Amazon still depend on diesel engines.','Entram quando os reservatórios baixam. Muitas cidades da Amazônia ainda dependem de motores a diesel.'],
 nuclear:['Nuclear','Nuclear','nuclear','#8A9500','Two reactors by the sea, in Angra dos Reis.','Dois reatores à beira-mar, em Angra dos Reis.'],
 oil:['Oil fields','Campos de petróleo','rig','#2F2B28','The giants lie under the salt, up to 7 km below the sea surface, off Rio and São Paulo.','Os gigantes ficam sob o sal, até 7 km abaixo da superfície do mar, em frente ao Rio e a São Paulo.'],
 gas:['Natural gas fields','Campos de gás natural','gas','#C0562B','Most of Brazil’s gas comes up with the oil, at sea. These fields on land, in Maranhão and Amazonas, feed power plants.','A maior parte do gás do Brasil sai do mar, junto com o petróleo. Estes campos em terra, no Maranhão e no Amazonas, abastecem usinas de energia.'],
 ethanol:['Ethanol mills','Usinas de etanol','pump','#A8456B','Fuel from sugarcane, and more and more from corn, in the Centre-West.','Combustível de cana e, cada vez mais, de milho, no Centro-Oeste.'],
 biodiesel:['Biodiesel','Biodiesel','pump','#7D8F2A','Diesel made from soy oil and animal fat.','Diesel feito de óleo de soja e gordura animal.']};
/* treasures. pt: points on hexagons; ct: a number per town; st: the towns where a tradition is registered */
const TE={
 caves:['pt','Caves','Cavernas','cave','#6B4A9E','Caves on the map of the Geological Survey. The limestone of Minas, Bahia and Rio Grande do Norte and the iron hills of Carajás have the most.','Cavernas no mapa do Serviço Geológico. O calcário de Minas, da Bahia e do Rio Grande do Norte e as serras de ferro de Carajás têm a maioria.'],
 archaeology:['pt','Archaeological sites','Sítios arqueológicos','arrowhead','#B5512B','Rock paintings, villages, shell mounds and old gold works on the national register. The map shows the hexagon, not the exact point.','Pinturas em pedra, aldeias, sambaquis e antigas lavras de ouro no cadastro nacional. O mapa mostra o hexágono, não o ponto exato.'],
 geosites:['pt','Geological sites','Sítios geológicos','trilobite','#2F7D5B','Places that tell the history of the Earth: fossils, canyons, old volcanoes and craters.','Lugares que contam a história da Terra: fósseis, cânions, vulcões antigos e crateras.'],
 protected:['ct','Protected places','Lugares tombados','history','#8F3B2B','Buildings, old centres and landscapes protected by the country. In some towns every house of the old centre is counted.','Prédios, centros antigos e paisagens tombados pelo Brasil. Em algumas cidades, cada casa do centro antigo entra na conta.'],
 museums:['ct','Museums','Museus','museum','#12707F','Museums open to the public on the national register.','Museus abertos ao público no cadastro nacional.'],
 traditions:['st','Living traditions','Tradições vivas','drum','#A9780A','Feasts, dances, crafts and ways of cooking registered as heritage of Brazil. The colour shows the towns where each is registered.','Festas, danças, ofícios e modos de cozinhar registrados como patrimônio do Brasil. A cor mostra os municípios onde cada uma está registrada.'],
 named:['st','Named products','Produtos com nome próprio','basket','#A8456B','Coffee, cheese, wine, lace: products whose name belongs to a place, by a seal of INPI. The colour shows the towns of each area.','Café, queijo, vinho, renda: produtos cujo nome pertence a um lugar, com selo do INPI. A cor mostra os municípios de cada área.']};
const ORE={};
P.oreOf=t=>ORE[t]||t;

const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},hexOf=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),mix=(h,w,k)=>{const a=rgb(h),b=rgb(w);return hexOf(a.map((v,i)=>v+(b[i]-v)*k))};
/* seven steps, light to dark, in the hue of a colour (OKLCH: equal steps of lightness for every hue) */
const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},gam=v=>255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055),steps=h=>{const[r,g,b]=rgb(h).map(lin),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b),A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s,C=Math.max(.03,Math.min(.17,Math.hypot(A,B))),H=Math.atan2(B,A);
  return[[.955,.24],[.89,.5],[.80,.8],[.70,1],[.585,1.05],[.46,.95],[.335,.75]].map(([L,k])=>{for(let c=C*k;;c*=.94){const a=c*Math.cos(H),b2=c*Math.sin(H),x=(L+.3963377774*a+.2158037573*b2)**3,y=(L-.1055613458*a-.0638541728*b2)**3,z=(L-.0894841775*a-1.291485548*b2)**3,q=[4.0767416621*x-3.3077115913*y+.2309699292*z,-1.2684380046*x+2.6097574011*y-.3413193965*z,-.0041960863*x-.7034186147*y+1.707614701*z];if(q.every(v=>v>-.002&&v<1.002)||c<.004)return hexOf(q.map(v=>Math.max(0,Math.min(255,gam(Math.max(0,v))))))}})};
const UW={t:['tonnes','toneladas','t','t'],l:['litres','litros','litres','litros'],dz:['dozen','dúzias','dozen','dúzias'],un:['fruits','frutos','fruits','frutos'],head:['head','cabeças','head','cabeças'],kg:['kilos','quilos','kg','kg'],'m³':['m³','m³','m³','m³'],ha:['hectares','hectares','ha','ha']};
/* 1564072, t -> 1,56 milhão de t */
P.amount=(f,v,long)=>{const n=v*(f.x||1),w=UW[f.u];return P.short(n)+(P.lang!=='en'&&n>=1e6?' de ':' ')+(long?T(w[0],w[1]):T(w[2],w[3]))};

P.uword=f=>T(UW[f.u][0],UW[f.u][1]);

P.riches=(D,R)=>{
  const K=R.riches,M=D.M,RES=P.RES={},V=D.T;D.titleN=K.nt;
  /* farm products: for each, the towns that have it (steps) and how much */
  const fs=P.reader(K.fs.bytes),fv=P.reader(K.fv.bytes);
  D.farm=K.farm.map(f=>{const v=new Uint32Array(M);let p=0;for(let n=fs();n--;){p+=fs();v[p]=fv()}
    const C=P.RCAT.find(z=>z.id===f.cat),o=[...v.keys()].filter(m=>v[m]>0).sort((a,b)=>v[b]-v[a]||V.p26[b]-V.p26[a]),r={k:f.k,cat:f.cat,kind:'farm',n:f.n,ic:f.ic,al:f.al||'',c:f.c,u:f.u,x:f.x||1,t:f.t,val:f.v||null,v,o,ramp:steps(f.c),s:'IBGE, '+C.s+' 2025',what:f.u==='head'?WHAT.cri:f.u==='l'?WHAT.dairy:f.u==='dz'?WHAT.dz:f.u==='kg'?WHAT.kg:f.u==='m³'?WHAT.m:f.u==='un'?WHAT.un:f.u==='ha'?WHAT.ha:['lav','hor','fru'].includes(f.cat)?WHAT.coffee:WHAT.t};return RES[f.k]=r});
  /* mining titles: the hexagons of each mineral with their km2, and km2 by town */
  const mc=P.reader(K.mc.bytes),mm=P.reader(K.mm.bytes),ms=K.ms.bytes;let q0=0;const min={};
  for(const q of K.min){const cells=[];let p=0;for(let n=mc();n--;){p+=mc();cells.push([p,ms[q0++]/2.5])}const m=[];p=0;for(let n=mm();n--;){p+=mm();m.push([p,mm()/100])}m.sort((a,b)=>b[1]-a[1]);min[q.k]={...q,cells,m}}
  for(const g in MI)for(const k in MI[g]){const q=MI[g][k],z=min[k]||{n:0,km:0,m:[],cells:[]},r=RES[k]={k,cat:g,kind:'min',n:[q[0],q[1]],sym:q[2]||null,ic:q[3],al:'',c:q[4],e:q[5],d:q[6],no:z.n,km:z.km,m:z.m,cells:z.cells,s:'ANM',roy:K.roy[k]||null};r.v=new Float32Array(M);for(const[m,a]of z.m)r.v[m]=a;r.o=z.m.map(a=>a[0])}
  /* power installed in each town, by source */
  for(const k in EN){const q=EN[k],r=RES[k]={k,cat:'ene',kind:'ene',n:[q[0],q[1]],ic:q[2],al:'',c:q[3],e:q[4],d:q[5],s:k==='ethanol'||k==='biodiesel'?'EPE, ANP':k==='oil'||k==='gas'?'ANP':'ANEEL'},w=K.mw[k];if(w){r.mw=new Float32Array(M);let t=0;for(let i=0;i<w.length;i+=2){r.mw[w[i]]=w[i+1];t+=w[i+1]}r.gw=t}
    /* oil and gas of the wells on land, by town: barrels, or thousand m3, a day */
    const o=K.oil&&(k==='oil'?K.oil.o:k==='gas'?K.oil.g:null);if(o){r.ld=new Float32Array(M);for(let i=0;i<o.length;i+=2)r.ld[o[i]]=o[i+1]}}
  /* what oil and gas paid to each town in 2025, in R$ */
  if(K.oil){D.oroy=new Float64Array(M);for(let i=0;i<K.oil.r.length;i+=2)D.oroy[K.oil.r[i]]=K.oil.r[i+1]}
  /* treasures */
  const pts=u=>{const f=P.reader(u),L=[];let p=0;while(!f.end())L.push([p+=f(),f()]);return L},tally=S=>{const c=new Map(),v=new Float32Array(M);for(const s of S){const i=P.cellAt(s.x,s.z);if(i>=0)c.set(i,(c.get(i)||0)+1);v[s.m]++}return[[...c],v]},many=(r,L)=>{r.sites=L;for(const s of L)for(const m of s.ms||[s.m])r.v[m]++};
  P.lateRiches=()=>{const r=RES.geosites;if(!r)return;r.sites=D.sites.filter(s=>s.k==='geo');[r.cells,r.v]=tally(r.sites);fin(r);if(P.pair&&P.pair.reset)P.pair.reset()};
  const fin=r=>{r.o=[...r.v.keys()].filter(m=>r.v[m]>0).sort((a,b)=>r.v[b]-r.v[a]||V.p26[b]-V.p26[a]);r.t=r.v.reduce((a,b)=>a+b,0);r.m=r.o.map(m=>[m,r.v[m]]);r.q=null;quant(r)};
  const quant=r=>{const st=r.sub==='st',Q=r.o.map(m=>r.v[m]).sort((a,b)=>a-b),qs=[.3,.5,.7,.82,.92,.98].map(f=>Q[Math.floor(f*(Q.length-1))]||1);for(let i=0;i<6;i++)qs[i]=Math.max(qs[i],i?qs[i-1]+1:2);r.q={id:r.id,res:r,n:r.n,l:st?['How many in each town, 2026','Quantas em cada município, 2026']:['Number in each town, 2026','Quantidade em cada município, 2026'],num:m=>r.v[m]||null,get:m=>r.v[m]||null,f:v=>P.int(v),t:v=>P.int(v),b:qs,bx:qs,ramp:r.ramp,col:r.c,s:r.s}};
  for(const k in TE){const q=TE[k],r=RES[k]={k,cat:'tes',kind:'tes',id:'r:'+k,sub:q[0],n:[q[1],q[2]],ic:q[3],al:'',c:q[4],e:q[5],d:q[6],ramp:steps(q[4]),cells:[],v:new Float32Array(M)};
    if(k==='geosites'){r.s='SGB';continue}if(k==='caves'){r.cells=pts(K.cav.bytes);r.v.set(V.cav);r.s='SGB'}else if(k==='archaeology'){r.cells=pts(K.arc.bytes);r.v.set(V.arc);r.s='Iphan'}
    else if(k==='protected'){r.v.set(V.her);r.s='Iphan'}else if(k==='museums'){r.v.set(V.mus);r.s='Ibram'}else{many(r,D.sites.filter(s=>s.k===(k==='named'?'ig':'trad')));r.s=k==='named'?'INPI':'Iphan'}fin(r)}
  for(const C of P.RCAT)C.L=Object.values(RES).filter(r=>r.cat===C.id);
  /* a figure per municipality that the rest of the app can read like any measure */
  for(const r of Object.values(RES)){r.id='r:'+r.k;r.cat_=P.RCAT.find(z=>z.id===r.cat);
    if(r.kind==='farm'){const mk=per=>{const den=per?m=>V.km[m]:()=>1,X=r.o.map(m=>r.v[m]*r.x/den(m)).sort((a,b)=>a-b),nice=v=>{if(v<=0)return 0;const e=10**Math.floor(Math.log10(v)),z=v/e,s=[1,1.5,2,3,4,5,6,8,10];return s.reduce((a,b)=>Math.abs(b-z)<Math.abs(a-z)?b:a)*e},qs=[.1,.3,.5,.7,.85,.95].map(f=>nice(X[Math.floor(f*(X.length-1))]||0));for(let i=1;i<6;i++)if(qs[i]<=qs[i-1])qs[i]=nice(qs[i-1]*1.6);return{id:r.id+(per?':km':''),res:r,n:r.n,l:per?[r.what[0]+' per km² of territory, 2025',r.what[1]+' por km² de território, 2025']:[r.what[0]+', 2025',r.what[1]+', 2025'],num:m=>r.v[m],get:m=>{const v=r.v[m];return v?per?v*r.x/V.km[m]:v:null},f:per?v=>P.num(v,v<10?1:0)+' '+T(UW[r.u][2],UW[r.u][3])+'/km²':v=>P.amount(r,v),t:per?v=>P.num(v,v<10?1:0):v=>P.tiny(v*r.x),bx:qs,b:per?qs:qs.map(v=>v/r.x),ramp:r.ramp,col:r.c,s:r.s}};r.q=mk(0);r.qk=mk(1)}
    else if(r.kind==='min')r.q={id:r.id,res:r,n:r.n,l:['Area with a mining title in force, December 2026','Área com título de lavra em vigor, dezembro de 2026'],num:m=>r.v[m]||null,get:m=>r.v[m]||null,f:v=>v<.05?T('under ','menos de ')+P.num(.1,1)+' km²':P.num(v,v<10?1:0)+' km²',t:v=>v<.05?'<'+P.num(.1,1)+' km²':P.num(v,v<10?1:0)+' km²',col:r.c,s:'ANM, SIGMINE'};
    else if(r.kind==='ene'&&r.mw)r.q={id:r.id,res:r,n:r.n,l:['Power installed, December 2026','Potência instalada, dezembro de 2026'],num:m=>r.mw[m]||null,get:m=>r.mw[m]||null,f:v=>P.power(v),t:v=>P.power(v),b:[1,5,30,100,300,1000],bx:[1,5,30,100,300,1000],ramp:steps(r.c),col:r.c,s:r.s}}
  /* top ten of the country, by municipality */
  D.ranks=new Map();for(const f of D.farm)f.o.slice(0,10).forEach((m,i)=>{const l=D.ranks.get(m)||[];l.push({f,r:i+1,v:f.v[m]});D.ranks.set(m,l)});for(const l of D.ranks.values())l.sort((a,b)=>a.r-b.r||b.v/b.f.t-a.v/a.f.t);
};
P.resName=r=>T(r.n[0],r.n[1]);
/* one of them: 1 cave, 1 caverna */
const ONE={caves:['cave','caverna'],geosites:['geological site','sítio geológico'],archaeology:['archaeological site','sítio arqueológico'],protected:['protected place','lugar tombado'],museums:['museum','museu'],traditions:['living tradition','tradição viva'],named:['named product','produto com nome próprio']};P.resCount=(r,n)=>n===1&&ONE[r.k]?T(...ONE[r.k]):P.resName(r).toLowerCase();
/* the colour of a marker: mines and power plants wear that of what they give */
P.siteColour=s=>{const r=P.RES&&(s.k==='mina'?P.RES[P.oreOf(s.t)]:s.k==='usi'?P.RES[P.plantOf(s)]:s.k==='oil'?P.RES[s.t]:null);return r?r.c:P.colour(s.k)};
/* rank of a municipality in a resource, 1 = first; 0 when it has none */
P.resRank=(r,m)=>{if(!r.v||!r.v[m])return 0;if(!r.rk){r.rk=new Uint16Array(P.D.M);let p=0;r.o.forEach((k,i)=>{if(!i||r.v[k]<r.v[r.o[i-1]])p=i+1;r.rk[k]=p})}return r.rk[m]};
/* everything a municipality has: what weighs most in the state comes first */
P.resOf=m=>Object.values(P.RES).filter(r=>r.kind!=='tes'&&r.kind!=='ene'&&r.v&&r.v[m]>0).map(r=>({r,p:P.resRank(r,m),s:r.v[m]/(r.kind==='min'?r.sum||(r.sum=r.v.reduce((a,b)=>a+b,0)):r.t)})).map(q=>({...q,o:q.p<=10&&q.p*2<=q.r.o.length+1?q.p*(q.r.kind==='min'?1.6:1)-Math.min(.5,q.s):99-q.s})).sort((a,b)=>a.o-b.o);
/* sums by region */
P.resRegions=r=>{if(r.rg)return r.rg;const n=P.D.reg.me.length,a=new Float64Array(n);if(r.mw)for(let m=0;m<P.D.M;m++)a[P.D.T.me[m]]+=r.mw[m];else if(r.v)for(let m=0;m<P.D.M;m++)a[P.D.T.me[m]]+=r.v[m];return r.rg=a};
/* any measure by its id, and the one on the map now */
P.active=()=>{const A=P.app;return A.tab==='maps'?P.M[A.meas]:A.tab==='riq'&&A.res&&P.RES&&P.RES[A.res].kind!=='ene'?(A.per==='km'&&P.RES[A.res].qk)||P.RES[A.res].q:null};
P.q=id=>P.M[id]||(/^r:/.test(id)&&P.RES&&Object.hasOwn(P.RES,id.slice(2))?P.RES[id.slice(2)].q:null);

/* ------------------------------------------------ maps */
/* a quiet place inside a municipality, away from the town and from the markers already there */
let CE=null;const cellsOf=m=>{if(!CE){const D=P.D;CE=Array.from({length:D.M},()=>[]);for(let i=0;i<D.N;i++)if(D.own[i]<D.M)CE[D.own[i]].push(i)}return CE[m]};
const spot=(m,used)=>{const D=P.D,V=D.T,L=cellsOf(m),R=Math.sqrt(L.length)*.62;let b=V.cell[m],bs=-1;for(const c of L){if(D.vis[8][c]===20||D.siteAt.has(c)||D.seatAt.has(c))continue;const p=P.centre(c);let d=Math.hypot(p[0]-V.cx[m],p[1]-V.cz[m]);for(const q of used)d=Math.min(d,Math.hypot(p[0]-q[0],p[1]-q[1]));let e=0;for(let k=0;k<6;k++){const j=P.nb(c,k);if(j>=0&&D.own[j]===m)e++}const s=Math.min(d,R)+e*.22+(c*7919%97)/600;if(s>bs){bs=s;b=c}}return P.centre(b)};
/* markers for a category: where each product is grown most */
const SP={};const spots=C=>{if(SP[C.id])return SP[C.id];const O=[],used=new Map();for(let p=0;p<3;p++)for(const r of C.L){const m=r.o[p];if(m==null)continue;let U=used.get(m);if(!U)used.set(m,U=[]);const[x,z]=spot(m,U);U.push([x,z]);O.push({i:'v'+C.id+r.k+p,k:'prod',m,x,z,pr:p?p===1?2:1:3,L:[{k:'prod',ic:r.ic,c:r.c,n:r.n[1],ne:r.n[0],m,res:r.k,place:p+1}]})}return SP[C.id]=O};
/* the largest producer of each farm product, for the maps of the farming theme */
let TOPS=null;P.resTops=()=>TOPS||(TOPS=P.RCAT.filter(c=>['lav','hor','fru','cri','pes'].includes(c.id)).flatMap(c=>spots(c).filter(s=>s.pr===3).map(s=>({...s,i:'t'+s.i,pr:1}))));
/* the map of a category, or of one resource: colour of each hexagon, figures of the towns, markers */
/* markers whose first place is the one asked for; the others of the same spot step back */
const only=(k,ok)=>{const O=[];for(const m of P.D.marks){if(m.k!==k)continue;const L=m.L.filter(ok);if(L.length)O.push(L.length===m.L.length?m:{...m,L})}return O};
/* a mineral seen through its exploration permits: always for those that have no title yet, on request for the others */
P.study=r=>r&&r.kind==='min'&&(P.app.stu||!r.no)&&!!(P.D.deep?P.D.deep.per[r.k]:!r.no);
/* the hexagons to show of a resource */
P.resCells=r=>P.study(r)?P.D.deep?P.D.deep.per[r.k].cells:[]:r.cells.map(c=>c[0]);
P.resMap=(C,r,per)=>{const D=P.D,M=D.M,V=D.T,own=D.own,none=[214,213,204];
  if(C.id==='tes'){if(!r)return{fn:null,nature:1,marks:D.marks.filter(m=>['geo','hist','trad','ig','mon'].includes(m.k)),dots:1,kinds:['geo','hist','trad','ig','mon']};
    const full=rgb(r.c),pale=rgb(mix(r.c,'#E4E1D6',.74)),text=m=>r.v[m]?r.q.t(r.v[m]):null;
    if(r.sub==='st'){const k=r.sites[0].k,mid=rgb(mix(r.c,'#FFFFFF',.35)),marks=D.marks.filter(m=>m.k===k),one=P.app.pick&&P.app.pick.k===k?P.app.pick:null,set=one&&new Set(one.ms||[one.m]);return{fn:i=>{const m=own[i];return m<M?(set?set.has(m):r.v[m])?set||r.v[m]>1?full:mid:none:null},value:null,marks,dots:0,kinds:[k]}}
    if(r.sub==='ct'){const cols=r.ramp.map(rgb),ix=new Int8Array(M).fill(-1);for(const m of r.o)ix[m]=P.binOf(r.q.b,r.v[m]);return{fn:i=>{const m=own[i];return m<M?ix[m]>=0?cols[ix[m]]:none:null},value:{text,col:m=>r.v[m]?r.ramp[ix[m]]:null},marks:[],dots:0,kinds:[]}}
    const on=new Uint8Array(D.N);for(const[c]of r.cells)on[c]=1;const S=r.sites&&new Set(r.sites);
    return{fn:i=>{const m=own[i];return m>=M?null:on[i]?full:r.v[m]?pale:none},value:S?null:{text,col:m=>r.v[m]?r.c:null},marks:S?(r.gm||(r.gm=D.marks.filter(g=>g.L.some(s=>S.has(s))).map(g=>({...g,L:[{...g.L[0],c:r.c},...g.L.slice(1)]})))):[],dots:1,kinds:S?[...new Set(r.sites.map(s=>s.k))]:[]}}
  if(P.study(r)){const p=D.deep&&D.deep.per[r.k],on=new Uint8Array(D.N),marks=only('mina',s=>P.oreOf(s.t)===r.k);if(p)for(const c of p.cells)on[c]=1;const deep=rgb(mix(r.c,'#FFFFFF',.18)),pale=rgb(mix(r.c,'#E4E1D6',.80));
    return{fn:i=>{const m=own[i];return m>=M?null:on[i]?deep:p&&p.v[m]>0?pale:none},value:p?{text:m=>p.v[m]>=.1?P.num(p.v[m],p.v[m]<10?1:0)+' km²':null,col:m=>p.v[m]>=.1?r.c:null}:null,marks,dots:0,kinds:[]}}
  if(C.id==='ene'){const L=[...only('usi',s=>!r||P.plantOf(s)===r.k),...only('oil',s=>!r||s.t===r.k)].sort((a,b)=>P.mw(b)-P.mw(a));return{fn:null,nature:1,marks:L,dots:1,kinds:['usi','oil'],extra:1}}
  if(r&&r.kind==='farm'){const q=per==='km'?r.qk:r.q,cols=q.ramp.map(rgb),ix=new Int8Array(M).fill(-1);for(let m=0;m<M;m++){const v=q.get(m);if(v!=null)ix[m]=P.binOf(q.b,v)}
    const marks=r.o.slice(0,10).map((m,i)=>({i:'f'+r.k+i,k:'prod',m,x:V.cx[m],z:V.cz[m],pr:i<3?3:1,seat:1,L:[{k:'prod',c:r.c,ic:r.ic,n:V.n[m],m,rank:i+1}]}));
    return{q,fn:i=>{const m=own[i];return m<M?ix[m]>=0?cols[ix[m]]:none:null},value:{text:m=>ix[m]<0?null:q.t(q.get(m)),col:m=>ix[m]<0?null:q.ramp[ix[m]]},marks,dots:0,kinds:[]}}
  if(!r&&C.L[0].kind==='farm')return{fn:null,nature:-1,marks:spots(C),dots:0,kinds:[]};
  /* minerals: a pale tint for the municipality, full colour for the hexagons with a title */
  const L=r?[r]:C.L.filter(x=>x.cells.length),big=new Float32Array(D.N),who=new Int8Array(D.N).fill(-1),tb=new Float32Array(M),tw=new Int8Array(M).fill(-1);
  L.forEach((x,j)=>{for(const[c,s]of x.cells)if(s>big[c]){big[c]=s;who[c]=j}for(let m=0;m<M;m++)if(x.v[m]>tb[m]){tb[m]=x.v[m];tw[m]=j}});
  const pale=L.map(x=>rgb(mix(x.c,'#E4E1D6',.74))),mid=L.map(x=>rgb(mix(x.c,'#FFFFFF',.30))),full=L.map(x=>rgb(x.c));
  const marks=only('mina',s=>r?P.oreOf(s.t)===r.k:P.RES[P.oreOf(s.t)]&&P.RES[P.oreOf(s.t)].cat===C.id);
  return{q:r?r.q:null,fn:i=>{const m=own[i];if(m>=M)return null;const w=who[i];return w>=0?(big[i]>=3?full[w]:mid[w]):tw[m]>=0?pale[tw[m]]:none},value:r?{text:m=>r.v[m]?r.q.t(r.v[m]):null,col:m=>r.v[m]?r.c:null}:null,marks,dots:0,kinds:[]}};
P.palest=r=>[mix(r.c,'#E4E1D6',.74),mix(r.c,'#FFFFFF',.30),r.c];
/* power plants */
P.plantOf=s=>s.t;P.mw=m=>m.L.reduce((a,s)=>a+(s.k==='oil'?(s.v||0)/1e3:s.v||(s.pd||0)/10),0);
P.plants=k=>P.D.sites.filter(s=>s.k===(k==='oil'||k==='gas'?'oil':'usi')&&s.t===k).sort((a,b)=>(b.v||b.pd||0)-(a.v||a.pd||0));
/* what a plant gives, in words */
P.plantOut=s=>s.k==='oil'?s.v?P.short(s.v)+' '+T('barrels a day','barris por dia'):'':s.pd?P.int(s.pd)+' m³ '+T('a day','por dia'):s.bd?P.int(s.bd)+' m³ '+T('a day','por dia'):P.power(s.v||0);
P.power=mw=>mw>=1000?P.num(mw/1000,mw>=1e4?1:2)+' GW':mw>0&&mw<1?P.num(mw*1000,0)+' kW':P.num(mw,mw<10?1:0)+' MW';
/* where a resource is, to bring it into view */
P.resBox=r=>{if(r.kind==='tes'&&r.sub!=='pt')return null;let a=1e9,b=1e9,c=-1e9,d=-1e9;const add=(x,z)=>{a=Math.min(a,x);b=Math.min(b,z);c=Math.max(c,x);d=Math.max(d,z)};if(r.cells)for(const i of P.resCells(r)){const p=P.centre(i);add(p[0],p[1])}if(r.kind==='min'&&!r.cells.length)for(const m of P.D.marks)if(m.k==='mina'&&m.L.some(s=>P.oreOf(s.t)===r.k))add(m.x,m.z);return c<a?null:[a,b,c,d]};
})();
