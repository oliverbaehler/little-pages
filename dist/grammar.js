// Reviewed, explicit present indicative forms. No guessed inflection engine.
export const pronouns={
  en:['I','you','he / she / it','we','you (plural)','they'],
  de:['ich','du','er / sie / es','wir','ihr','sie'],
  it:['io','tu','lui / lei','noi','voi','loro'],
  fr:['je','tu','il / elle / on','nous','vous','ils / elles'],
  es:['yo','tú','él / ella','nosotros / nosotras','vosotros / vosotras','ellos / ellas'],
};
const forms=`
be|am,are,is,are,are,are|bin,bist,ist,sind,seid,sind|sono,sei,è,siamo,siete,sono|suis,es,est,sommes,êtes,sont|soy,eres,es,somos,sois,son
have|have,have,has,have,have,have|habe,hast,hat,haben,habt,haben|ho,hai,ha,abbiamo,avete,hanno|ai,as,a,avons,avez,ont|tengo,tienes,tiene,tenemos,tenéis,tienen
go|go,go,goes,go,go,go|gehe,gehst,geht,gehen,geht,gehen|vado,vai,va,andiamo,andate,vanno|vais,vas,va,allons,allez,vont|voy,vas,va,vamos,vais,van
come|come,come,comes,come,come,come|komme,kommst,kommt,kommen,kommt,kommen|vengo,vieni,viene,veniamo,venite,vengono|viens,viens,vient,venons,venez,viennent|vengo,vienes,viene,venimos,venís,vienen
eat|eat,eat,eats,eat,eat,eat|esse,isst,isst,essen,esst,essen|mangio,mangi,mangia,mangiamo,mangiate,mangiano|mange,manges,mange,mangeons,mangez,mangent|como,comes,come,comemos,coméis,comen
drink|drink,drink,drinks,drink,drink,drink|trinke,trinkst,trinkt,trinken,trinkt,trinken|bevo,bevi,beve,beviamo,bevete,bevono|bois,bois,boit,buvons,buvez,boivent|bebo,bebes,bebe,bebemos,bebéis,beben
play|play,play,plays,play,play,play|spiele,spielst,spielt,spielen,spielt,spielen|gioco,giochi,gioca,giochiamo,giocate,giocano|joue,joues,joue,jouons,jouez,jouent|juego,juegas,juega,jugamos,jugáis,juegan
read|read,read,reads,read,read,read|lese,liest,liest,lesen,lest,lesen|leggo,leggi,legge,leggiamo,leggete,leggono|lis,lis,lit,lisons,lisez,lisent|leo,lees,lee,leemos,leéis,leen
write|write,write,writes,write,write,write|schreibe,schreibst,schreibt,schreiben,schreibt,schreiben|scrivo,scrivi,scrive,scriviamo,scrivete,scrivono|écris,écris,écrit,écrivons,écrivez,écrivent|escribo,escribes,escribe,escribimos,escribís,escriben
see|see,see,sees,see,see,see|sehe,siehst,sieht,sehen,seht,sehen|vedo,vedi,vede,vediamo,vedete,vedono|vois,vois,voit,voyons,voyez,voient|veo,ves,ve, vemos,veis,ven
hear|hear,hear,hears,hear,hear,hear|höre,hörst,hört,hören,hört,hören|sento,senti,sente,sentiamo,sentite,sentono|entends,entends,entend,entendons,entendez,entendent|oigo,oyes,oye,oímos,oís,oyen
speak|speak,speak,speaks,speak,speak,speak|spreche,sprichst,spricht,sprechen,sprecht,sprechen|parlo,parli,parla,parliamo,parlate,parlano|parle,parles,parle,parlons,parlez,parlent|hablo,hablas,habla,hablamos,habláis,hablan
sing|sing,sing,sings,sing,sing,sing|singe,singst,singt,singen,singt,singen|canto,canti,canta,cantiamo,cantate,cantano|chante,chantes,chante,chantons,chantez,chantent|canto,cantas,canta,cantamos,cantáis,cantan
dance|dance,dance,dances,dance,dance,dance|tanze,tanzt,tanzt,tanzen,tanzt,tanzen|ballo,balli,balla,balliamo,ballate,ballano|danse,danses,danse,dansons,dansez,dansent|bailo,bailas,baila,bailamos,bailáis,bailan
run|run,run,runs,run,run,run|renne,rennst,rennt,rennen,rennt,rennen|corro,corri,corre,corriamo,correte,corrono|cours,cours,court,courons,courez,courent|corro,corres,corre,corremos,corréis,corren
sleep|sleep,sleep,sleeps,sleep,sleep,sleep|schlafe,schläfst,schläft,schlafen,schlaft,schlafen|dormo,dormi,dorme,dormiamo,dormite,dormono|dors,dors,dort,dormons,dormez,dorment|duermo,duermes,duerme,dormimos,dormís,duermen
swim|swim,swim,swims,swim,swim,swim|schwimme,schwimmst,schwimmt,schwimmen,schwimmt,schwimmen|nuoto,nuoti,nuota,nuotiamo,nuotate,nuotano|nage,nages,nage,nageons,nagez,nagent|nado,nadas,nada,nadamos,nadáis,nadan
jump|jump,jump,jumps,jump,jump,jump|springe,springst,springt,springen,springt,springen|salto,salti,salta,saltiamo,saltate,saltano|saute,sautes,saute,sautons,sautez,sautent|salto,saltas,salta,saltamos,saltáis,saltan
learn|learn,learn,learns,learn,learn,learn|lerne,lernst,lernt,lernen,lernt,lernen|imparo,impari,impara,impariamo,imparate,imparano|apprends,apprends,apprend,apprenons,apprenez,apprennent|aprendo,aprendes,aprende,aprendemos,aprendéis,aprenden
draw|draw,draw,draws,draw,draw,draw|zeichne,zeichnest,zeichnet,zeichnen,zeichnet,zeichnen|disegno,disegni,disegna,disegniamo,disegnate,disegnano|dessine,dessines,dessine,dessinons,dessinez,dessinent|dibujo,dibujas,dibuja,dibujamos,dibujáis,dibujan
love|love,love,loves,love,love,love|liebe,liebst,liebt,lieben,liebt,lieben|amo,ami,ama,amiamo,amate,amano|aime,aimes,aime,aimons,aimez,aiment|amo,amas,ama,amamos,amáis,aman
give|give,give,gives,give,give,give|gebe,gibst,gibt,geben,gebt,geben|do,dai,dà,diamo,date,danno|donne,donnes,donne,donnons,donnez,donnent|doy,das,da,damos,dais,dan
take|take,take,takes,take,take,take|nehme,nimmst,nimmt,nehmen,nehmt,nehmen|prendo,prendi,prende,prendiamo,prendete,prendono|prends,prends,prend,prenons,prenez,prennent|tomo,tomas,toma,tomamos,tomáis,toman
make|make,make,makes,make,make,make|mache,machst,macht,machen,macht,machen|faccio,fai,fa,facciamo,fate,fanno|fais,fais,fait,faisons,faites,font|hago,haces,hace,hacemos,hacéis,hacen
`;
export const conjugations=Object.fromEntries(forms.trim().split('\n').map(row=>{
  const [id,...columns]=row.split('|');
  return [`verb.${id}`,Object.fromEntries(['en','de','it','fr','es'].map((lang,i)=>[lang,columns[i].split(',').map(s=>s.trim())]))];
}));
export function conjugate(id,lang){
  const values=conjugations[id]?.[lang];
  if(!values)return null;
  return values.map((form,index)=>{
    const pronoun=lang==='fr'&&index===0&&/^[aàâeéèêëiîïoôuùûhœ]/i.test(form)?'j’':pronouns[lang][index];
    return {pronoun,form,phrase:pronoun.endsWith('’')?pronoun+form:`${pronoun} ${form}`,person:index};
  });
}
// Complete original sentences preserve articles, case, agreement, and natural word order.
const sceneRows=`
apple|pronoun.i,verb.eat,noun.apple|I eat an apple.|Ich esse einen Apfel.|Io mangio una mela.|Je mange une pomme.|Yo como una manzana.
water|pronoun.i,verb.drink,noun.water|I drink water.|Ich trinke Wasser.|Io bevo acqua.|Je bois de l’eau.|Yo bebo agua.
cat-sleeps|noun.cat,verb.sleep|The cat sleeps.|Die Katze schläft.|Il gatto dorme.|Le chat dort.|El gato duerme.
dog-runs|noun.dog,verb.run|The dog runs.|Der Hund rennt.|Il cane corre.|Le chien court.|El perro corre.
bird-sings|noun.bird,verb.sing|The bird sings.|Der Vogel singt.|L’uccello canta.|L’oiseau chante.|El pájaro canta.
children-play|pronoun.we,verb.play|We play together.|Wir spielen zusammen.|Noi giochiamo insieme.|Nous jouons ensemble.|Nosotros jugamos juntos.
read-book|pronoun.i,verb.read,noun.book|I read a book.|Ich lese ein Buch.|Io leggo un libro.|Je lis un livre.|Yo leo un libro.
draw-flower|pronoun.i,verb.draw,noun.flower|I draw a flower.|Ich zeichne eine Blume.|Io disegno un fiore.|Je dessine une fleur.|Yo dibujo una flor.
see-car|pronoun.i,verb.see,noun.car|I see a car.|Ich sehe ein Auto.|Io vedo un’automobile.|Je vois une voiture.|Yo veo un coche.
fish-swims|noun.fish,verb.swim|The fish swims.|Der Fisch schwimmt.|Il pesce nuota.|Le poisson nage.|El pez nada.
frog-jumps|noun.frog,verb.jump|The frog jumps.|Der Frosch springt.|La rana salta.|La grenouille saute.|La rana salta.
baby-sleeps|noun.baby,verb.sleep|The baby sleeps.|Das Baby schläft.|Il bebè dorme.|Le bébé dort.|El bebé duerme.
bear-eats|noun.bear,verb.eat,noun.honey|The bear eats honey.|Der Bär frisst Honig.|L’orso mangia il miele.|L’ours mange du miel.|El oso come miel.
rabbit-carrot|noun.rabbit,verb.eat,noun.carrot|The rabbit eats a carrot.|Das Kaninchen frisst eine Karotte.|Il coniglio mangia una carota.|Le lapin mange une carotte.|El conejo come una zanahoria.
girl-dances|noun.girl,verb.dance|The girl dances.|Das Mädchen tanzt.|La bambina balla.|La fille danse.|La niña baila.
boy-sings|noun.boy,verb.sing|The boy sings.|Der Junge singt.|Il bambino canta.|Le garçon chante.|El niño canta.
we-learn|pronoun.we,verb.learn|We learn together.|Wir lernen zusammen.|Noi impariamo insieme.|Nous apprenons ensemble.|Nosotros aprendemos juntos.
you-read|pronoun.you,verb.read,noun.book|You read a book.|Du liest ein Buch.|Tu leggi un libro.|Tu lis un livre.|Tú lees un libro.
mother-cooks|noun.mother,verb.cook|Mother cooks.|Die Mutter kocht.|La mamma cucina.|Maman cuisine.|Mamá cocina.
father-reads|noun.father,verb.read,noun.book|Father reads a book.|Der Vater liest ein Buch.|Il papà legge un libro.|Papa lit un livre.|Papá lee un libro.
sun-shines|noun.sun,adjective.yellow|The sun is yellow.|Die Sonne ist gelb.|Il sole è giallo.|Le soleil est jaune.|El sol es amarillo.
apple-red|noun.apple,adjective.red|The apple is red.|Der Apfel ist rot.|La mela è rossa.|La pomme est rouge.|La manzana es roja.
car-blue|noun.car,adjective.blue|The car is blue.|Das Auto ist blau.|L’automobile è blu.|La voiture est bleue.|El coche es azul.
big-elephant|noun.elephant,adjective.big|The elephant is big.|Der Elefant ist groß.|L’elefante è grande.|L’éléphant est grand.|El elefante es grande.
small-mouse|noun.mouse,adjective.small|The mouse is small.|Die Maus ist klein.|Il topo è piccolo.|La souris est petite.|El ratón es pequeño.
cat-chair|noun.cat,preposition.on,noun.chair|The cat is on the chair.|Die Katze ist auf dem Stuhl.|Il gatto è sulla sedia.|Le chat est sur la chaise.|El gato está en la silla.
ball-table|noun.ball,preposition.under,noun.table|The ball is under the table.|Der Ball ist unter dem Tisch.|La palla è sotto il tavolo.|Le ballon est sous la table.|La pelota está debajo de la mesa.
bird-tree|noun.bird,preposition.in,noun.tree|The bird is in the tree.|Der Vogel ist im Baum.|L’uccello è sull’albero.|L’oiseau est dans l’arbre.|El pájaro está en el árbol.
we-help|pronoun.we,verb.help|We help each other.|Wir helfen einander.|Noi ci aiutiamo.|Nous nous aidons.|Nosotros nos ayudamos.
wash-hands|pronoun.i,verb.wash,noun.hand|I wash my hands.|Ich wasche meine Hände.|Io mi lavo le mani.|Je me lave les mains.|Yo me lavo las manos.
two-apples|numeral.two,noun.apple|I have two apples.|Ich habe zwei Äpfel.|Io ho due mele.|J’ai deux pommes.|Yo tengo dos manzanas.
happy-child|noun.child,adjective.happy|The child is happy.|Das Kind ist glücklich.|Il bambino è felice.|L’enfant est heureux.|El niño está feliz.
`;
export const sentences=sceneRows.trim().split('\n').map(row=>{
  const [id,concepts,...texts]=row.split('|');return {id,concepts:concepts.split(','),translations:Object.fromEntries(['en','de','it','fr','es'].map((lang,i)=>[lang,texts[i]]))};
});
export function getSentence(id){return sentences.find(s=>s.id===id)||sentences[0];}
export function sentenceTokens(scene,lang){return scene.translations[lang].replace(/[.!?]+$/,'').split(/\s+/);}
export function shuffled(items,seed=1){
  const result=[...items];let value=(seed+1)*2654435761>>>0;
  for(let i=result.length-1;i>0;i--){value=(Math.imul(value,1664525)+1013904223)>>>0;const j=value%(i+1);[result[i],result[j]]=[result[j],result[i]];}
  return result;
}
