/* Pindorama: what the tab of pairs needs to know about Brazil, and the pairs that are ready to open. */
(function(){
'use strict';
const P=window.P,V=()=>P.D.T,km=m=>P.D.T.km[m];
P.PAIRCFG={pop:'p26',min:20000,one:['town','município'],many:['towns','municípios'],
  group:m=>V().me[m],gname:i=>P.regionName(i),
  w:{ins:['inside the states','dentro dos estados'],each:['Inside each state','Dentro de cada estado'],diff:['between one state and another','entre um estado e outro'],all:['the whole country','no país todo']},
  extra(){const v=V(),c='#5F6B7A',M=P.M;return[
    {id:'pop',n:['Population','População'],l:['People, 2026','Habitantes, 2026'],get:m=>v.p26[m],f:P.int,t:P.tiny,c:'#3375B5',ic:'person',s:'IBGE'},
    {id:'area',n:['Area of the town','Tamanho do município'],l:['Square kilometres','Quilômetros quadrados'],get:m=>v.km[m],f:x=>P.int(x)+' km²',t:P.tiny,c,ic:'map',s:'IBGE'},
    {id:'dcap',n:M.dcap.n,l:M.dcap.l,get:M.dcap.get,f:M.dcap.f,t:P.int,c,ic:'road',s:'IBGE'},
    {id:'dsea',n:M.dsea.n,l:M.dsea.l,get:M.dsea.get,f:M.dsea.f,t:P.int,c,ic:'boat',s:'IBGE'},
    {id:'sou',n:['How far south','Quanto mais ao sul'],l:['Latitude of the town','Latitude da sede'],get:M.lat.get,f:M.lat.f,t:x=>P.num(x,0)+'°',c,ic:'map',s:'IBGE'},
    {id:'alt',n:['Altitude of the town','Altitude da cidade'],l:['Metres above the sea','Metros acima do mar'],get:m=>v.alt[m],f:x=>P.int(x)+' m',t:P.int,c,ic:'peak',s:'IBGE'}]},
  /* resources are divided by the area of the town, so that a large one does not lead just for being large */
  res(r){const D=P.D;
    if(r.kind==='farm')return{l:r.qk.l,get:m=>r.v[m]?r.v[m]*r.x/km(m):0,f:x=>!x?P.T('none','nada'):x<.05?P.T('less than ','menos de ')+r.qk.f(.1):r.qk.f(x),t:x=>P.num(x,x<10?1:0)};
    if(r.kind==='min')return{l:['Share of the land with a mining title, 2026','Parte do território com título de lavra, 2026'],get:m=>100*Math.min(1,(r.v[m]||0)/km(m)),f:x=>x?P.num(x,x<1?2:1)+'%':P.T('none','nada'),t:x=>P.num(x,x<1?2:1)+'%'};
    if(r.kind==='tes'&&r.sub!=='st')return{l:['Number per 1,000 km², 2026','Quantidade por mil km², 2026'],get:m=>1000*(r.v[m]||0)/km(m),f:x=>x?P.num(x,1):P.T('none','nenhum'),t:x=>P.num(x,x<10?1:0)};
    if(r.kind==='ene'&&r.mw)return{l:['Kilowatts per km² of the town, 2026','Quilowatts por km² do município, 2026'],get:m=>1000*r.mw[m]/km(m),f:x=>x?P.num(x,x<10?1:0)+' kW':P.T('none','nada'),t:x=>P.tiny(x)};
    return null}};
P.PAIRS=[
  {a:'sch',b:'rpc',ic:'univ',c:'#17767F',s:['Study and income','Estudo e renda'],q:['Does more study go with more income?','Mais estudo anda junto com mais renda?'],
   t:['Yes. It is one of the strongest links in the country, and it holds inside every state.','Sim. É uma das ligações mais fortes do país, e vale dentro de todos os estados.']},
  {a:'tmp',b:'rpc',ic:'campfire',c:'#BC5322',s:['Heat and money','Calor e dinheiro'],q:['Is it the heat that makes a place poor?','É o calor que deixa um lugar pobre?'],
   t:['The map seems to say so, but it is a trap. The hottest part of Brazil is also its poorer part, for reasons of history. Inside each state, heat and income hardly move together.','O mapa parece dizer que sim, mas é uma pegadinha. A parte mais quente do Brasil é também a mais pobre, por razões da história. Dentro de cada estado, calor e renda quase não andam juntos.']},
  {a:'x-soy',b:'gpc',ic:'soy',c:'#557A18',s:['Soy and wealth','Soja e riqueza'],q:['Does soy make a town rich?','A soja deixa a cidade rica?'],
   t:['The economy per person is larger where there is more soy, in all 20 states that could be measured. The families do not always see it: in Baixa Grande do Ribeiro, in Piauí, GDP per person is R$ 200 thousand a year, and income per person is R$ 816 a month.','A economia por habitante é maior onde há mais soja, nos 20 estados que deu para medir. As famílias nem sempre veem esse dinheiro: em Baixa Grande do Ribeiro, no Piauí, o PIB por habitante é de R$ 200 mil por ano, e a renda por pessoa, de R$ 816 por mês.']},
  {a:'x-cattle',b:'nat',ic:'cattle',c:'#8A5A2B',s:['Cattle or forest?','Boi ou mata?'],q:['Is there less native vegetation where there are more cattle?','Onde há mais gado, há menos vegetação nativa?'],
   t:['Yes, in almost every state. It is strongest in Acre and Rondônia. In Rio Grande do Sul and Mato Grosso do Sul, where much of the herd grazes on native grass, the link disappears.','Sim, em quase todos os estados. É mais forte no Acre e em Rondônia. No Rio Grande do Sul e em Mato Grosso do Sul, onde boa parte do gado come capim nativo, a ligação some.']},
  {a:'pop',b:'rpc',ic:'person',c:'#3375B5',s:['Big city, big income?','Cidade grande, renda grande?'],q:['Do people earn more in larger towns?','As pessoas ganham mais em cidades maiores?'],
   t:['In the whole country it looks as if there were no link. The south has many small and well-off towns, and the northeast has many large and poor ones, and the two cancel out. Inside the states the link appears: larger towns pay better in almost all of them.','No país todo parece não haver ligação. O Sul tem muitas cidades pequenas e ricas, o Nordeste tem muitas cidades grandes e pobres, e uma coisa esconde a outra. Dentro dos estados a ligação aparece: em quase todos, a cidade maior paga melhor.']},
  {a:'dsea',b:'rai',ic:'water_',c:'#1F6FA8',s:['Rain and the sea','Chuva e mar'],q:['Does it rain more near the sea?','Chove mais perto do mar?'],
   t:['For the whole country it is the other way round: the wettest land is deep in the Amazon. Inside most states the answer is yes, above all from Bahia to Ceará, where the rain stops soon after the coast.','No país todo é o contrário: a terra mais chuvosa fica no fundo da Amazônia. Dentro da maioria dos estados a resposta é sim, sobretudo da Bahia ao Ceará, onde a chuva acaba logo depois do litoral.']},
  {a:'low',b:'ideb',ic:'school',c:'#7A3FA8',s:['Poverty and schools','Pobreza e escolas'],q:['Do poor towns have weaker schools?','Cidade pobre tem escola pior?'],
   t:['Usually. The great exception is Ceará: among the poorest third of the towns of Brazil, those with schools in the best third are more often there than in any other state.','Quase sempre. A grande exceção é o Ceará: entre os municípios do terço mais pobre do Brasil, é lá que há mais escolas no terço melhor.']},
  {a:'rpc',b:'exp',ic:'heart',c:'#C2416B',s:['Money and long life','Dinheiro e vida longa'],q:['Do people live longer where they earn more?','As pessoas vivem mais onde ganham mais?'],
   t:['Yes. It is one of the strongest links of all. Life expectancy is from 2010, the last time it was worked out for each town.','Sim. É uma das ligações mais fortes de todas. A expectativa de vida é de 2010, a última vez em que foi calculada por município.']},
  {a:'grow',b:'rpc',ic:'boot',c:'#9A5B1E',s:['Where people go','Para onde as pessoas vão'],q:['Do richer towns grow more?','Cidade mais rica cresce mais?'],
   t:['Not from one end of the country to the other, but inside their own state: in 24 of 26 states, the towns with more income also grew more since the census.','Não de uma ponta à outra do país, mas dentro do próprio estado: em 24 de 26 estados, as cidades com mais renda também cresceram mais desde o Censo.']},
  {a:'dsea',b:'dens',ic:'boat',c:'#2C6AA8',s:['The crowded coast','O litoral cheio'],q:['Do people crowd near the sea?','As pessoas se juntam perto do mar?'],
   t:['Yes. Almost half of Brazilians live in a town that is less than 100 km from the sea.','Sim. Quase metade dos brasileiros mora em uma cidade a menos de 100 km do mar.']},
  {a:'alt',b:'tmp',ic:'peak',c:'#2B7D3F',s:['High and cool','Alto e fresco'],q:['Is it cooler higher up?','Quanto mais alto, mais fresco?'],
   t:['Yes, and the link is stronger inside the states than in the whole country, because from north to south the climate changes too.','Sim, e a ligação é mais forte dentro dos estados do que no país todo, porque do norte ao sul o clima também muda.']},
  {a:'med',b:'grow',ic:'family',c:'#6353B5',s:['Old towns, young towns','Cidades velhas e novas'],q:['Do towns with older people grow less?','Cidades com gente mais velha crescem menos?'],
   t:['Yes, in 24 of 26 states. Where the median age is high, fewer children are born.','Sim, em 24 de 26 estados. Onde a idade mediana é alta, nascem menos crianças.']},
  {a:'tmp',b:'x-grapes',ic:'grapes',c:'#7C3C9E',s:['Grapes and cold','Uva e frio'],q:['Does the grapevine like the cold?','A videira gosta de frio?'],
   t:['Mostly: the vineyards crowd in the cool hills of the south. But the largest producer is Petrolina, in the hot hinterland of Pernambuco, with water from the São Francisco.','Na maior parte, sim: os parreirais se juntam na serra fria do Sul. Mas o maior produtor é Petrolina, no sertão quente de Pernambuco, com água do São Francisco.']},
  {a:'rai',b:'x-goats',ic:'goats',c:'#8A6300',s:['Goats and drought','Bode e seca'],q:['Are there more goats where it rains less?','Há mais cabras onde chove menos?'],
   t:['Yes. Goats live well on the plants of the Caatinga. In the tenth of the towns with most goats, half get less than 760 mm of rain a year.','Sim. As cabras vivem bem com as plantas da Caatinga. No décimo dos municípios com mais cabras, metade recebe menos de 760 mm de chuva por ano.']},
  {a:'x-corn',b:'x-chickens',ic:'chickens',c:'#B5731A',s:['Corn and chickens','Milho e galinha'],q:['Do chickens live next to the corn?','As galinhas moram perto do milho?'],
   t:['Often: corn is most of what they eat. Bastos and Santa Maria de Jetibá break the rule: they raise more hens than almost anyone, with very little corn around.','Muitas vezes: o milho é a maior parte do que elas comem. Bastos e Santa Maria de Jetibá fogem à regra: criam mais galinhas do que quase todo mundo, com muito pouco milho em volta.']},
  {a:'x-limestone',b:'x-caves',ic:'cave',c:'#6B4A9E',s:['Caves and limestone','Cavernas e calcário'],q:['Where there is limestone, are there caves?','Onde há calcário, há cavernas?'],
   t:['Often. Water dissolves this rock slowly. Half of the towns with a title to mine limestone have a cave on the map; among the others, one in seven.','Muitas vezes. A água dissolve essa rocha devagar. Metade dos municípios com título de lavra de calcário tem caverna no mapa; entre os outros, um em cada sete.']},
  {a:'urb',b:'wor',ic:'church',c:'#A8571A',s:['Chapels in the country','Capelas no campo'],q:['Where are there more churches for each person?','Onde há mais igrejas para cada pessoa?'],
   t:['In the country. Each small community has its own chapel or church, and in the cities each one serves many more people.','No campo. Cada comunidade pequena tem a sua capela ou igreja, e na cidade cada uma atende muito mais gente.']},
  {a:'since',b:'x-museums',ic:'museum',c:'#12707F',s:['Age and museums','Idade e museus'],q:['Do older towns have more museums?','Cidades mais antigas têm mais museus?'],
   t:['Yes. Of the towns that were on IBGE’s maps by 1880, six in ten have a museum. Of those that came after 1970, about one in ten.','Sim. Dos municípios que já estavam nos mapas do IBGE em 1880, seis em cada dez têm museu. Dos que vieram depois de 1970, cerca de um em cada dez.']},
  {a:'dens',b:'x-lettuce',ic:'lettuce',c:'#4E8B2A',s:['Salad near the city','Salada perto da cidade'],q:['Is lettuce grown close to many people?','A alface cresce perto de muita gente?'],
   t:['Yes. It does not last long after the harvest, so it grows next to those who eat it.','Sim. Ela dura pouco depois de colhida; por isso cresce ao lado de quem come.']},
  {a:'sou',b:'rpc',ic:'map',c:'#5F6B7A',s:['North and south','Norte e sul'],q:['Does income grow towards the south?','A renda cresce para o sul?'],
   t:['Yes, and few links are so strong. It is a difference between one region and another: inside the states it almost disappears.','Sim, e poucas ligações são tão fortes. É uma diferença entre uma região e outra: dentro dos estados ela quase desaparece.']}];
})();
