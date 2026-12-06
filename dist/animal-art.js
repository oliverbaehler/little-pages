// Original Little Pages teaching drawings. Profiles show representative adults,
// sometimes male plumage; they are simplified examples, not identification plates.
const ink='#514D49',cream='#F0E5CF';
const path=(d,fill,stroke='',width=3)=>`<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
const ellipse=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const lines=(d,color=ink,width=3)=>path(d,'none',color,width);
const eye=(x,y)=>circle(x,y,2.5,ink)+circle(x-.7,y-.8,.7,'white');
const art=Object.create(null);
function bird({body,wing=body,head=body,breast=body,beak='#9B8059',tail='',marks='',bill=0}){
  return path(tail||'M52 84 15 65 28 96 57 99Z',wing)+lines('M70 106v18m-7 0h17m10-18v18m-6 0h17','#90765C')+ellipse(81,85,37,27,body)+ellipse(100,88,18,22,breast)+circle(114,53,21,head)+path('M54 72q29-16 47 5-12 26-40 19Z',wing)+path(`M133 49l${16+bill} 6-${16+bill} 5Z`,beak)+marks+eye(121,49);
}
const birdProfiles={
 'house-sparrow':{body:'#B99B78',wing:'#8F7358',head:'#A69582',breast:'#D7C9AE',marks:ellipse(126,62,8,11,'#514D49')+lines('m60 73 29 7m-31 0 24 6',cream,4)},
 robin:{body:'#A89B7F',wing:'#8E866C',head:'#A89B7F',breast:'#DD9971',marks:ellipse(125,62,10,13,'#DD9971')},
 'blue-tit':{body:'#B6BC7D',wing:'#8EAFC0',head:'#8BAFC3',breast:'#E7CF78',marks:ellipse(122,59,10,10,'#F3F0DF')+lines('m101 50 29 2',ink,3)},
 'great-tit':{body:'#ABB67C',wing:'#879AA0',head:'#525856',breast:'#E6CC79',marks:ellipse(122,59,10,9,cream)+path('M100 75h8l2 32h-7Z','#525856')},
 chaffinch:{body:'#C49783',wing:'#797D70',head:'#919CA7',breast:'#D4A58E',marks:lines('m57 76 30 4m-22 6 19 2',cream,5)},
 goldfinch:{body:'#BEA789',wing:'#555958',head:'#565955',breast:'#DCCCB3',marks:ellipse(118,59,12,12,cream)+ellipse(130,52,6,12,'#C88775')+lines('m59 80 29 4','#E6C263',7)},
 greenfinch:{body:'#A3AE79',wing:'#7F916C',head:'#A5AF7E',breast:'#B6BE81',marks:lines('m61 79 25 7','#DCCD6B',6)},
 bullfinch:{body:'#CE9C96',wing:'#6E7777',head:'#505753',breast:'#DAA5A0',marks:lines('m61 78 26 5',cream,5)},
 wren:{body:'#B3977D',wing:'#92745B',breast:'#CCB79B',tail:'M53 90 30 43 24 55 33 100Z',marks:lines('m101 43 24-2',cream,3)+lines('m63 77 16 3m-18 5 19 3m-47-25 14-4','#705E50',2)},
 starling:{body:'#667576',wing:'#526564',head:'#6C7D75',beak:'#D3B56A',marks:[60,77,94,111].map((x,i)=>circle(x,80+i%2*10,2,cream)).join('')+circle(112,63,1.5,cream)},
 magpie:{body:'#F0ECE1',wing:'#52666C',head:'#4E5B5B',breast:'#F4EFE3',tail:'M55 90 8 111 17 123 62 103Z',marks:lines('m61 77 23 7','#E8E5D8',7)},
 'carrion-crow':{body:'#545F61',wing:'#485155',head:'#515B5D',beak:'#5B6060'},
 raven:{body:'#4A5156',wing:'#3F474C',head:'#4A5156',beak:'#5A5E61',bill:4,tail:'M55 85 9 90 22 110 59 103Z',marks:path('m111 71 7 9 4-8Z','#3F474C')},
 jay:{body:'#C8A596',wing:'#9C8E85',head:'#CFB3A1',beak:'#6F716D',marks:path('M57 74h20v15H57Z','#8EAFC6')+lines('M61 74v15m6-15v15m6-15v15',ink,2)+lines('m126 63 4 8',ink,4)},
 woodpecker:{body:'#A3B080',wing:'#8D9D70',head:'#B2B78B',breast:'#D5D4AE',beak:'#838577',marks:path('M96 43q16-22 34-2Z','#C98E83')+ellipse(124,55,8,9,'#666C64')},
 'great-spotted-woodpecker':{body:'#ECE6D6',wing:'#555D5D',head:'#575D5C',beak:'#7A807C',marks:ellipse(119,60,11,11,cream)+path('M70 101q15 19 33 3Z','#C88E85')+lines('m60 76 24 3m-21 7 16 2',cream,4)+circle(99,44,5,'#C88E85')},
 kingfisher:{body:'#8CB4B5',wing:'#739CAC',head:'#85ABB6',breast:'#D7A17C',beak:'#656E69',bill:5,marks:lines('m103 61 19 4',cream,4)},
 cuckoo:{body:'#BFC2B8',wing:'#8E9D9F',head:'#A6B2B1',breast:'#E6E2D5',tail:'M52 89 10 103 20 115 60 102Z',marks:lines('m98 79 14 0m-16 7 16 0m-16 7 13 0m-12 7 9 0','#858F8D',2)},
 'wood-pigeon':{body:'#A6ACB1',wing:'#919DA1',head:'#9FACAC',breast:'#C1ADB0',marks:lines('m103 68 12 6',cream,6)},
 gull:{body:'#F0ECE1',wing:'#A7B2B7',head:'#F0ECE1',beak:'#D4B56E',marks:path('m58 84 8 12 14-5Z','#626C73')},
 pheasant:{body:'#BD9576',wing:'#A57D63',head:'#71948B',breast:'#C49A76',tail:'M52 81 8 106 13 115 60 99Z',marks:lines('m100 71 15 2',cream,5)+ellipse(126,53,7,9,'#BC8779')},
 'grey-partridge':{body:'#A9A79B',wing:'#989B8D',head:'#C89F79',breast:'#C5B09A',marks:path('M100 87q-14 6-6 17 14 5 16-9Z','#9B7961')+lines('m59 76 22 7m-20 3 18 6',cream,2)},
 kestrel:{body:'#C0A081',wing:'#B08A6D',head:'#AAB4B5',breast:'#D8C6A8',beak:'#797970',marks:lines('m61 76 4 4m9-1 3 4m20-6v4m7 4v4m-11 4v4','#786A5A',2)+lines('m125 56-4 10',ink,3)},
 buzzard:{body:'#9E8A71',wing:'#89775F',head:'#A08D74',breast:'#D8C9AC',beak:'#8A846C',marks:lines('m96 82 5 5m4 4 4 4m-16-3 4 4m-36-18 20 8','#9F896E',3)},
 osprey:{body:'#E7E1CE',wing:'#827D6C',head:'#F0EBD9',beak:'#777C71',marks:lines('m104 51 26 6','#6D746B',5)+lines('m60 75 19 8','#B2AD92',3)},
 puffin:{body:'#EEEADB',wing:'#606C72',head:'#626B70',breast:'#F4EFDF',beak:'#D59B73',marks:ellipse(122,55,13,15,'#F1EBDE')+path('m131 47 23 11-21 9Z','#D2A06F')+lines('m141 51-3 12','#CA897A',3)},
 toucan:{body:'#5D6C62',wing:'#4B5C54',head:'#5D6C62',breast:'#E2CF91',beak:'#D8AF79',marks:path('M123 31q37-13 35 24l-28 9Z','#D8AF79')+path('m149 34 8 4v14l-10 2Z','#9A9270')},
};
for(const [key,profile]of Object.entries(birdProfiles))art[key]=bird(profile);
function flyingBird(color,breast,fork,throat=''){
 return path('M77 70Q47 21 9 21q26 26 41 64L23 97l38-1-13 32 34-23 34 23-12-32 34 1-23-12q15-38 36-64-35 3-66 49Z',color)+ellipse(82,79,10,29,breast)+circle(82,47,12,color)+path('m78 36 4-8 4 8Z','#9A947D')+(fork?path('m75 101-11 27 18-13 18 13-11-27Z',color):'')+(throat?ellipse(82,57,7,6,throat):'')+eye(87,45);
}
art.swallow=flyingBird('#758F9C',cream,true,'#BC927B');
art['house-martin']=flyingBird('#6D828D','#F0ECDD',true)+ellipse(82,94,8,8,'#F5F0E3');
art.swift=flyingBird('#8D8174','#AC9F89',false);
function wader(body,wing,legs,bill,marks=''){
 return lines('M67 85v43m-7 0h16m18-43v43m-7 0h18',legs,4)+ellipse(72,73,37,23,body)+path('M89 71q26-7 8-28-13-20 8-27l8 12q-16 3-3 16 22 27-9 41Z',body)+ellipse(109,23,16,12,body)+path('m123 20 30 7-30 5Z',bill)+path('M39 68q26-23 49 5-25 18-49 5Z',wing)+marks+eye(115,21);
}
art['grey-heron']=wader('#D3D5CE','#9DAFB6','#AA9F7E','#C4A678',lines('m99 16 17-5 9 6','#646E6F',3));
art.stork=wader('#F1ECDD','#5D6B68','#C59585','#C18D7C');
function waterBird(body,wing,head,bill,marks=''){
 return path('M34 70q19-4 28 11h39V44q0-25 23-23 22 2 20 23l-18 2v41q-4 28-44 27-43-1-48-44Z',body)+path('M126 37h29v9h-29Z',bill)+ellipse(76,89,28,16,wing)+marks+eye(127,32)+lines('M26 124h109','#B8D1D6',3);
}
art.mallard=waterBird('#C9BCA1','#9DA89F','#799D88','#D7BE70'); // head added separately to preserve its green plumage
art.mallard=art.mallard+path('M101 59V44q0-25 23-23 22 2 20 23l-18 2v14Z','#779687')+lines('M103 62h22',cream,4)+eye(127,32);
art.coot=waterBird('#667172','#5D696A','#667172',cream,path('M118 22h10v16h-10Z',cream));
art.moorhen=waterBird('#718176','#65766C','#718176','#D0AF69',path('M117 23h11v20h-11Z','#C58E7E'));
art.pelican=waterBird('#E5E2D3','#C6CBBE','#E5E2D3','#D8B17F',path('M125 43h30q-5 23-28 15Z','#DDC396'));
for(const [key,color,neck]of [['ostrich','#737773','#D3BDA4'],['emu','#9E9584','#869994']])art[key]=lines('M64 94v34m-7 0h16m18-34v34m-7 0h16','#9D8872',5)+ellipse(70,77,40,28,color)+path('M91 70V28q0-16 17-16h12v13h-13v49Z',neck)+ellipse(119,18,13,10,neck)+path('m130 17 19 4-19 4Z','#B9A17E')+path('M41 74q28-18 45 7-29 8-45-7Z',key==='emu'?'#B2A38B':'#D9D4BE')+eye(123,16);
art['barn-owl']=ellipse(80,88,35,39,'#C2A88B')+path('M45 66 37 113 60 116 63 74m50-8 10 47-23 3-3-42Z','#AD9276')+path('M80 28C40 0 26 51 51 72l29 23 29-23c25-21 11-72-29-44Z','#F0E8D4')+path('m76 59 4 13 5-13Z','#BAA280')+eye(61,52)+eye(99,52)+lines('m63 120-4 8m37-8 5 8','#A08C72');
art.toucan=lines('M62 110v15m-6 0h17m13-15v15m-6 0h16','#90765C')+path('M44 85 11 106l35-5Z','#526458')+ellipse(67,87,36,27,'#5D6C62')+ellipse(87,87,17,20,'#E2CF91')+circle(94,51,24,'#5D6C62')+path('M102 31q58-8 54 29l-49 8Z','#D8AF79')+path('m145 34 10 9v16l-15 2Z','#8E9574')+path('M42 79q23-15 40 9-25 10-40-9Z','#4B5C54')+eye(94,46);
art.hummingbird=path('M64 66 23 30q4 40 40 52L43 118l35-25 20 24-5-33 27-22Z','#7DA799')+ellipse(87,74,23,16,'#B2C4A2')+circle(112,52,14,'#7EA99E')+path('m125 49 33-3-32 8Z','#67746A')+path('m102 61 12 3-12 9Z','#C18F9B')+eye(118,49);

// Arthropods use separate body plans: six adult insect legs, eight arachnid
// legs, seven woodlouse pairs, and different centipede/millipede segmentation.
function legs(pairs=3,spread=25){return Array.from({length:pairs},(_,i)=>{const y=48+i*15;return lines(`M65 ${y} 43 ${y-8} ${43-spread/2} ${y+4}M95 ${y} 117 ${y-8} ${117+spread/2} ${y+4}`,'#8D856D',3);}).join('');}
function insect(body,head='#767E67',wings='',details='',wide=19){return legs()+wings+ellipse(80,80,wide,30,body)+ellipse(80,48,15,14,body)+circle(80,28,13,head)+lines('m73 20-9-10m23 10 9-10','#827C65',2)+details+eye(75,27)+eye(85,27);}
const wings=(color='#DBE5DB')=>ellipse(54,63,21,31,color)+ellipse(106,63,21,31,color);
const stripes=color=>[66,80,94].map(y=>path(`M61 ${y}q19 8 38 0v7q-19 8-38 0Z`,color)).join('');
art.wasp=insect('#D9BD74','#887B5D',wings(),stripes('#77755D'),16);
art.hornet=insect('#D7B475','#A17960',wings('#E2DAC6'),stripes('#927257'),21);
art.bumblebee=insect('#D9BE76','#787665',wings('#DCE5DA'),stripes('#777467')+lines('m61 65-6-3m43 6 6-2m-42 14-7 0m45 5 7 0','#A89A6B',2),25);
art.hoverfly=insect('#D2BD7A','#8F9476',wings(),stripes('#7B8066'),15);
art.horsefly=insect('#A69A7E','#96A08B',wings('#D2DFDA'),stripes('#8D856D')+circle(71,27,6,'#91AB9A')+circle(89,27,6,'#91AB9A'),20);
art['fruit-fly']=insect('#C7B18B','#C1AD8F',wings('#E5E5D6'),stripes('#A38E6E')+circle(73,27,5,'#C48F7E')+circle(87,27,5,'#C48F7E'),12);
art.termite=insect('#D4C5A1','#B79D7A','',lines('M68 69h24m-25 13h26m-22 13h18','#B5A07C',2),16);
art.aphid=insect('#AEC18B','#9AB080','',lines('M68 95 62 104m30-9 6 9','#7A966A',3),25);
for(const [key,color,tip,closed]of [['dragonfly','#8EAEB7','#DBE4D9',false],['damselfly','#93BBC1','#E2E8D9',true],['lacewing','#AEC39A','#E4EADB',true],['cicada','#A7AC7E','#DADDC5',true]]){
 const wing=closed?path('M72 48Q18 39 49 115l30-39m9-28q54-9 23 67L81 76Z',tip,'#A5B69A',1.5):path('M72 49Q7 19 15 53l56 16m17-20q65-30 57 4L89 69M72 68Q3 61 19 91l54-6m15-17q69-7 53 23l-54-6Z',tip,'#A8BFB7',1.5);
 art[key]=legs()+wing+ellipse(80,78,key==='cicada'?14:6,43,color)+circle(80,29,key==='cicada'?15:10,color)+eye(74,27)+eye(86,27)+lines('m75 59 10 0m-10 16h10m-10 16h10','#8A9E8C',1.5);
}
art.moth=insect('#B2A18A','#A39079',path('M71 45Q14 21 20 102l52-17 8 24 8-24 52 17q6-81-51-57Z','#C6B69C'),circle(43,70,8,'#A99780')+circle(117,70,8,'#A99780'),10);
for(const [key,color]of [['grasshopper','#A6B880'],['cricket','#928774'],['leafhopper','#AAC394']])art[key]=legs()+path('M61 51 35 81 15 117m84-66 26 30 20 36','none',color,6)+path('M67 43q-7 40 13 76 20-36 13-76Z',color)+circle(80,31,15,color)+lines('M72 19 54 5m33 14 20-14','#8B9272',2)+lines('M80 49v48','#849870',2)+eye(74,29)+eye(86,29);
art.leafhopper=legs()+path('M80 36q-27 32-17 62l17 21 17-21q10-30-17-62Z','#AAC394')+lines('M80 44v61m0-18-14-14m14 14 14-14','#8AA877',2)+ellipse(80,33,18,11,'#B4CA9D')+eye(69,31)+eye(91,31);
art['praying-mantis']=path('m76 20-26 15 29 15 26-15Z','#A7BB87')+lines('M80 44v61m-5-46L48 42 60 23m26 36 26-17-12-19m-24 58-26 12-18 31m55-43 26 12 18 31m-51-21-9 24m17-24 9 24','#98AE7A',7)+eye(57,34)+eye(97,34);
art['stick-insect']=lines('M77 27 83 117m-5-66L46 28 25 37m55 24 38-30 18 7m-57 41-31 13-16 31m50-31 36 5 16 27m-54-16-20 19m25-17 21 18','#AC9D7D',5)+circle(76,20,8,'#AD9D7D')+lines('m72 14-9-10m16 10 9-11','#978C6B',2)+eye(79,18);
art['leaf-insect']=legs()+path('M79 44Q32 39 49 107l30 20 31-20q17-68-31-63Z','#A7BF8B')+lines('M79 49v67m0-40-23-14m23 29 24-17m-24 34-20-12','#869F70',2)+circle(79,28,13,'#A5BC85')+eye(74,26)+eye(84,26);
art.earwig=insect('#A68E74','#8E7D66','',path('M68 103q-15 25 7 23m17-23q15 25-7 23','none','#8A7A62',4)+lines('M68 61h24m-25 8h26','#D1B99A',3),14);
for(const [key,body,head]of [['stag-beetle','#997E66','#7D7462'],['dung-beetle','#7F8C7F','#6D7D72'],['ground-beetle','#718986','#637C76'],['maybug','#B18E69','#8A927A'],['firefly','#9B9980','#B4AD7C']]){
 let detail=lines('M80 57v48','#686F60',2);
 if(key==='stag-beetle')detail+=lines('M71 19 55 8 61 3m28 16 16-11-6-5','#85765D',5);
 if(key==='dung-beetle')detail+=circle(31,108,17,'#B1A58B');
 if(key==='maybug')detail+=path('m60 71-7 7 8 3m38-10 8 7-8 3m-36 8-7 6 9 4m32-10 7 6-8 4Z',cream);
 if(key==='firefly')detail+=ellipse(80,102,16,10,'#DBD891');
 art[key]=insect(body,head,'',detail,key==='ground-beetle'?17:22);
}
art['water-strider']=lines('M73 50 49 23 33 16m54 34 24-27 16-7M70 61 27 75 6 97m84-36 43 14 21 22M71 78 43 108 28 129m61-51 28 30 15 21','#8A8B76',3)+ellipse(80,74,7,28,'#899789')+circle(80,39,9,'#7F8B7D')+eye(83,37)+lines('M9 101h23m99 0h22m-134 29h22m81 0h23','#BBCFD1',2);
art.silverfish=legs()+path('M63 35q17-20 34 0l-7 52-10 25-10-25Z','#B1BFB8')+lines('m72 26-16-18m32 18 16-18M80 106v26m-6-30-17 26m29-26 17 26','#9AAEA5',2)+lines('M66 45h28M67 57h26m-24 12h22m-18 12h14','#D6DDD0',2)+eye(73,33)+eye(87,33);
art.caterpillar=Array.from({length:7},(_,i)=>ellipse(29+i*15,88,14,18,i%2?'#AEC48C':'#9BB47D')).join('')+circle(132,73,17,'#A5BC82')+Array.from({length:6},(_,i)=>lines(`M${37+i*16} 103v10`,'#85936D',4)).join('')+lines('m127 57-4-10m14 10 5-10','#829266',2)+eye(137,70);
art.woodlouse=Array.from({length:7},(_,i)=>lines(`M64 ${40+i*11} 50 ${42+i*11}M96 ${40+i*11} 110 ${42+i*11}`,'#929C8B',3)).join('')+ellipse(80,75,24,49,'#A7B5A5')+Array.from({length:7},(_,i)=>path(`M58 ${40+i*10}q22-7 44 0`,'none','#7F9587',2)).join('')+circle(80,25,12,'#94A78F')+eye(75,23)+eye(85,23);
for(const [key,pairs,color]of [['centipede',1,'#C0A07C'],['millipede',2,'#A39884']])art[key]=Array.from({length:8},(_,i)=>{const x=24+i*15,y=74+Math.round(Math.sin(i*.8)*12);return Array.from({length:pairs},(_,j)=>lines(`M${x+j*5} ${y}v22m0-22v-22`,'#8B846C',2)).join('')+circle(x,y,11,color);}).join('')+circle(141,65,12,color)+eye(145,61)+lines('m144 54 5-13m-13 11 3-14','#9D8C70',2);
for(const [key,color,spread]of [['tick','#9C8D72',16],['harvestman','#B0A183',43],['tarantula','#A18A72',28]]){
 art[key]=Array.from({length:4},(_,i)=>{const y=49+i*13;return lines(`M68 ${y} ${62-spread} ${y-23} ${51-spread} ${y+14}M92 ${y} ${98+spread} ${y-23} ${109+spread} ${y+14}`,color,key==='tarantula'?7:2);}).join('')+(key==='harvestman'?ellipse(80,68,15,24,color)+eye(76,58)+eye(84,58):ellipse(80,78,24,30,color)+circle(80,43,12,color)+eye(75,40)+eye(85,40));
 if(key==='tarantula')art[key]+=lines('M52 38l-6-6M108 38l6-6M43 65l-6-1M117 65l6-1M49 91l-6 2M111 91l6 2','#C3AE90',2);
}
art.earthworm=path('M22 95q12-60 36-18t38 1q18-43 43-13','none','#C7A49B',18)+Array.from({length:5},(_,i)=>lines(`m${28+i*8} ${77-i*4} 7 4`,'#B3938B',2)).join('')+path('M77 93 84 83','none','#B79288',22)+eye(138,61);
art.slug=path('M17 111q22-2 36-18 21-28 48-12 11-8 15-27 5-14 13-9 8 4 8 20v41q-54 11-120 5Z','#B7AB87')+lines('M122 49 118 27m13 22 9-24','#A39373',4)+circle(118,26,4,'#8B826E')+circle(141,24,4,'#8B826E')+lines('M25 113h108','#8D876E',3);

function mammal(body,{ear='#B69B7D',belly=body,tail='',marks='',long=false,earSize=8}={}){
 return (tail||path('M42 78q-25-26-29 3','none',body,9))+path('M48 88v35h12V96m32-8v35h12V96',body)+ellipse(76,80,long?45:36,25,body)+ellipse(88,88,24,16,belly)+ellipse(118,60,23,24,body)+ellipse(104,41,8,earSize,ear)+ellipse(128,40,8,earSize,ear)+ellipse(134,70,16,11,belly)+circle(148,67,4,'#6C6258')+marks+eye(125,56);
}
art.alpaca=lines('M42 102v27m18-23v23m21-23v23m17-27v27','#C9B99C',8)+ellipse(68,91,36,23,'#D5C8AD')+path('M91 89V34h18v59Z','#D5C8AD')+ellipse(116,31,22,15,'#D5C8AD')+ellipse(106,13,5,13,'#C7B99C')+ellipse(122,12,5,12,'#C7B99C')+ellipse(133,37,13,9,'#E8DCC4')+eye(125,28)+circle(144,36,3,ink);
art.pony=mammal('#B7A088',{ear:'#A18E74',earSize:14,tail:path('M45 70Q9 59 17 109','none','#8F7D69',12),marks:path('m107 28-14 16 9 38 11-15Z','#8F7D69')+path('m127 44-5 29 8 3 5-30Z',cream)});
art['guinea-pig']=mammal('#C5A884',{ear:'#BDA086',belly:'#E6D9BF',tail:path('M40 82h4','#C5A884'),marks:ellipse(112,55,15,20,'#B58D6B')});
art.hare=mammal('#B7A589',{ear:'#C4AD97',belly:'#DCD0B5',marks:ellipse(105,24,7,22,'#B5A287')+ellipse(126,23,7,23,'#B5A287')+lines('M58 99 39 116h26','#A89377',10)});
const smallMammals={
 mole:{body:'#8B9189',ear:'#8B9189',earSize:1,belly:'#ACADA0',tail:path('M45 84 22 93','none','#A8A895',5),marks:path('M109 81q17 0 24 16l-15 3Z','#8B9189')+ellipse(130,98,15,8,'#CDBCA1')+lines('m119 101-7 8m13-6-4 9m9-8v10m6-11 4 9m1-12 8 6','#CABBA2',3)},
 shrew:{body:'#ADA18D',ear:'#ACA08D',belly:'#D5CBB4',tail:path('M43 84Q13 104 13 79','none','#AD9C85',4),marks:path('m134 59 23 12-22 4Z','#B8A58B')},
 vole:{body:'#AD9C82',ear:'#B6A48B',belly:'#D2C3A7',tail:path('M42 84 19 95','none','#B5A287',5)},
 rat:{body:'#B3B5A7',ear:'#C5AD9F',belly:'#D7D4BF',tail:path('M43 85Q4 89 12 119q8 12 29 1','none','#C1A798',5)},
 ferret:{body:'#C2B39A',ear:'#AD9981',belly:'#DED2BA',long:true,marks:ellipse(125,55,15,7,'#807C6B')},
 weasel:{body:'#BCA080',ear:'#AE9578',belly:'#E7DBC2',long:true,tail:path('M40 82Q13 81 11 108','none','#BCA080',8)},
 stoat:{body:'#C5AB8C',ear:'#B79F82',belly:'#E9DFC9',long:true,tail:path('M40 82Q13 81 11 108','none','#C5AB8C',9)+path('M12 101v11','none','#62675F',9)},
 'pine-marten':{body:'#9A8C75',ear:'#AA997E',belly:'#B6A087',long:true,marks:ellipse(110,79,13,15,'#DED29F')},
};
for(const [key,profile]of Object.entries(smallMammals))art[key]=mammal(profile.body,profile);
function deer(body,antlers,spots='',wide=false){
 return path('M33 71q-9-13-15-5l14 16Z',cream)+lines('M43 89v37m17-35v35m26-36v36m17-42v42',body,7)+ellipse(67,77,37,22,body)+path('m91 75 9-40 14 6-4 42Z',body)+ellipse(119,35,19,12,body)+path('m108 28-7-17 18 10m7 5 15-14 2 16Z',body)+spots+(wide?path('m106 23-21-8-4-13 15 8 13 0m17 12 21-8 8-12-2 16-17 11Z',antlers):lines('m111 25-9-16m5 9-12-3m35 9 9-16m-5 10 12-3',antlers,4))+eye(128,32);
}
art['roe-deer']=deer('#C5AD8B','#A38E71');
art['red-deer']=deer('#B59A78','#8F7D65',lines('m105 17-5-14m39 14 5-14','#8F7D65',4));
art['fallow-deer']=deer('#C1AA88','#A39478',[45,59,73,87].map((x,i)=>circle(x,72+i%2*9,3,cream)).join(''),true);
art.reindeer=deer('#ADA58D','#9A8C71',ellipse(96,64,10,19,'#E4DCC5')+lines('m105 17-5-15m38 15 5-15','#9A8C71',4));
art.moose=deer('#A4947C','#B6A184',ellipse(137,41,12,10,'#9E8A70'),true);
art['red-panda']=mammal('#C6A087',{ear:'#D5BD9F',belly:'#7E7D6C',tail:path('M45 79Q9 43 14 105','none','#C49F82',18)+lines('m11 64 18 4m-19 14 15 4m-12 12 10 2','#9B8269',7),marks:ellipse(112,56,7,14,cream)+ellipse(134,53,6,13,cream)});
art.meerkat=ellipse(83,83,22,37,'#C0AC8B')+ellipse(83,88,13,27,'#E3D5B7')+circle(83,38,22,'#C0AC8B')+ellipse(63,25,7,9,'#A89576')+ellipse(103,25,7,9,'#A89576')+ellipse(73,36,8,5,'#807D6A')+ellipse(93,36,8,5,'#807D6A')+eye(73,35)+eye(93,35)+circle(83,46,4,ink)+lines('m67 70 10 19m22-19-10 19m-18 24-8 13m32-13 8 13','#A69475',8)+path('M99 106q40 17 35-7','none','#B09C7C',7);
art.hyena=mammal('#B5AA8C',{ear:'#A99D81',tail:path('M43 79Q9 85 19 110','none','#978B72',10),marks:[55,70,85,100].map((x,i)=>circle(x,72+i%2*14,4,'#8E826C')).join('')+path('m87 57 14-8 5 19Z','#8E826C')});
art.cheetah=mammal('#CDB88E',{ear:'#BEA580',tail:path('M43 79Q1 72 13 112q10 16 27 5','none','#C7AD83',7),marks:[51,63,75,87,99].map((x,i)=>circle(x,69+i%2*15,2.5,'#8A7E64')).join('')+lines('m125 60 7 11',ink,2)});
art.lynx=mammal('#C0AC8C',{ear:'#AA9477',tail:path('M43 83 19 88','none','#9E8B71',10),marks:lines('M104 33 101 23M128 32l4-10','#666F62',3)+path('m107 64-9 13 17-5m20-7 9 11-15-3Z','#D5C4A4')});
art.porcupine=Array.from({length:14},(_,i)=>lines(`M${36+i*6} 88 ${16+i*9} ${25+Math.abs(7-i)*4}`,'#B0A188',5)).join('')+mammal('#ABA089',{ear:'#B5A78D',belly:'#C6B99E',tail:path('M42 92 17 105','none','#A79A81',7)});
art.armadillo=mammal('#BCAD91',{ear:'#B6A186',belly:'#D5C6A7',tail:path('M40 85 9 109','none','#B6A68B',7),marks:ellipse(73,71,37,27,'#A89D87')+lines('M54 49v44m12-47v49m12-49v49m12-46v42','#D2C4A8',3)});
art.lemur=mammal('#A5ACA3',{ear:'#C6C6B4',belly:'#DFDECC',tail:path('M42 78Q-3 46 22 16','none','#CBC9B7',12)+lines('m20 19 9 7m-17 7 13 5m-15 8 13 1m-11 11 12-2','#777E73',5),marks:ellipse(123,55,15,10,'#E4E1CB')+ellipse(124,55,7,6,'#737D71')});
art.chimpanzee=path('M48 68q-20 12-21 50m83-51q23 11 23 47','none','#7E877A',16)+ellipse(80,85,31,36,'#8C9485')+lines('M65 107 59 128m37-21 6 21','#7E877A',15)+circle(48,40,10,'#A6AA93')+circle(112,40,10,'#A6AA93')+circle(80,43,32,'#7E877A')+ellipse(80,52,24,24,'#C7B69D')+ellipse(80,64,19,9,'#CBB99F')+eye(68,44)+eye(92,44)+lines('M75 63h10','#8E8170',2);

function reptile(color,marks='',pads=false){
 return path('M57 83Q17 58 13 102','none',color,12)+lines('m59 77-20-18-15 4m67 14 20-18 15 4M59 91l-20 20-15-3m67-17 20 20 15-3',color,8)+ellipse(79,83,34,18,color)+ellipse(116,73,24,16,color)+marks+eye(126,68)+(pads?[[24,63],[126,63],[24,108],[126,108]].map(([x,y])=>circle(x,y,5,color)).join(''):'');
}
art.newt=reptile('#B0A179',lines('M61 82h40','#C9BC94',3));
art.salamander=reptile('#747F70',[55,76,96,116].map((x,i)=>ellipse(x,77+i%2*8,7,5,'#DECD7B')).join(''));
art.gecko=reptile('#ADC29B',circle(125,70,5,'#6D7F68'),true);
art.iguana=reptile('#A5B58D',path('m51 67 7-13 8 11 8-14 8 12 8-13 8 11 8-12 8 10Z','#819B73')+ellipse(128,86,9,8,'#BFC59C'));
art.axolotl=reptile('#D7B7B0',Array.from({length:3},(_,i)=>lines(`M107 ${66+i*5} ${95-i*4} ${48+i*4}M128 ${65+i*5} ${140+i*4} ${47+i*4}`,'#C3959D',4)).join('')+lines('m111 81 14 0','#A48C8A',2));
art.toad=ellipse(80,84,41,26,'#B3B58F')+path('m49 84-24 25 28 3m55-28 24 25-28 3','none','#A4AC83',12)+ellipse(80,63,29,22,'#B3B58F')+circle(60,49,9,'#B1B38C')+circle(100,49,9,'#B1B38C')+eye(60,48)+eye(100,48)+lines('M67 74q13 5 26 0','#859474',2)+[45,62,80,98,116].map((x,i)=>circle(x,87+i%2*12,3,'#939E7B')).join('');
art.tadpole=path('M96 75q25-5 49-31-11 40-47 52Z','#B8C3A1')+ellipse(69,79,32,25,'#96A58D')+eye(52,73);
art.python=path('M37 94q-23-39 19-36 38 2 41 31 5 24-29 23-32-2-23-19 9-17 49-3 41 13 39-17','none','#A9B78A',18)+ellipse(131,61,16,20,'#B6C198')+eye(125,54)+eye(138,54);
function turtle(sea){const shell=sea?'#99ADA0':'#B5AA85',skin=sea?'#B6C8B0':'#C7B99B';return(sea?path('M52 63 18 39 21 64 48 84m58-21 34-24-3 25-27 20M52 92l-22 28 21-6 15-15m41-7 22 28-21-6-15-15Z',skin):lines('m49 91-9 24m24-20-3 21m38-21 2 21m13-25 9 24',skin,12))+ellipse(79,76,43,32,shell)+ellipse(134,74,16,13,skin)+path('m40 74 14-17 23 2 19-8 17 19-9 25-25 5-22-7Z','none','#E0D7BA',2)+path('m77 59-13 20 15 21m-15-21-24-5m24 5 27 0 22-9m-22 9 13 16','none','#E0D7BA',2)+eye(140,71);}
art.tortoise=turtle(false);art['sea-turtle']=turtle(true);
function marineMammal(color,{tusks=false,ear=false,tail=false}={}){
 return path(tail?'M42 85Q12 67 13 101l25 9Z':'M40 88 15 103l30 6Z',color)+ellipse(82,85,47,25,color)+ellipse(119,57,24,26,color)+path('M82 90q-5 31 28 29l-13-25Z',color)+ellipse(133,67,19,12,'#D6CCB4')+(ear?ellipse(106,47,5,8,'#8E9D8F'):'')+(tusks?path('m126 70 1 31q10-9 8-30m6-1 2 26q10-9 4-25Z',cream):'')+lines('m131 64-17-5m18 10-18 3m27-8 13-5m-13 10 14 3','#8D9281',2)+eye(128,49);
}
art.walrus=marineMammal('#B2A28C',{tusks:true});art['sea-lion']=marineMammal('#A9B49F',{ear:true});art.manatee=marineMammal('#B6BEB0',{tail:true});
art.orca=path('M18 82q40-56 99-21l30-12-4 27 9 18-31-3q-62 32-103-9Z','#65777A')+path('M67 60 76 21 89 61Z','#5B6C70')+path('M29 90q55 8 93-4-52 35-93 4Z','#EFEBDD')+ellipse(40,73,11,6,'#F2EFE2')+path('m68 92 25 23 1-22Z','#687B7A')+eye(28,73);
function fish(color,details='',long=false,showEye=true){return path('M113 69 148 47l-3 50-33-13Z',color)+path('m63 55 21-21 15 27m-35 34 25 17 9-19Z',color)+ellipse(73,76,long?49:43,long?19:26,color)+path('M58 59q-13 16 0 34','none','#E2D8BB',2)+details+(showEye?eye(42,70):'');}
art.trout=fish('#A6B9AB',[61,76,91,106].map((x,i)=>circle(x,66+i%2*13,2.5,'#AF8F80')).join('')+lines('M60 80h48','#CBB0A0',4),true);
art.salmon=fish('#AABBC0',lines('M59 78h52','#D0B5AE',5)+circle(82,64,2,'#839A99')+circle(99,68,2,'#839A99'),true);
art.clownfish=fish('#D9A078',path('M56 52v47m22-49v51m23-44v37','none','#EEE4CE',10));
art.goldfish=fish('#DABB7C',path('M111 64 150 34l-11 42 12 40-40-25Z','#D9B177')+path('M66 55 82 29l11 30Z','#E1C489'));
art.eel=path('M19 86q25-57 54-4t67-19','none','#9DAF9D',17)+path('M19 76q29-50 57 4t61-20','none','#C9D0AD',4)+ellipse(141,59,12,9,'#A7B7A3')+eye(147,55);
art.stingray=path('M79 30 15 73 65 96l14-9 16 9 49-23Z','#ADBCAD')+path('M80 85q-8 27 33 46','none','#95A594',4)+ellipse(79,65,15,31,'#BBC8B3')+eye(72,46)+eye(87,46);
art['sea-urchin']=Array.from({length:24},(_,i)=>{const a=i*Math.PI/12;return lines(`M${80+Math.cos(a)*30} ${73+Math.sin(a)*30} ${80+Math.cos(a)*56} ${73+Math.sin(a)*54}`,'#A394AF',3);}).join('')+circle(80,73,34,'#B4A4BC')+Array.from({length:8},(_,i)=>circle(58+i%4*14,64+Math.floor(i/4)*17,2.5,'#D3C5D4')).join('');
art.cuttlefish=path('M80 17Q22 52 44 93l16 7h40l16-7q22-41-36-76Z','#C8BDA6')+ellipse(80,60,27,42,'#B6AA94')+Array.from({length:8},(_,i)=>path(`M${56+i*7} 95q${i%2?-7:7} 18 ${i%2?-12:12} 30`,'none','#B5A68F',5)).join('')+path('M60 97q-38 5-35 34m75-34q38 5 35 34','none','#C5B69A',4)+eye(60,83)+eye(100,83);
art.clam=path('M24 87q-9-48 48-60 35-9 59 21 24 31-7 58-32 24-69 6-20-8-31-25Z','#D3BDA1')+path('M31 88q45 31 91-2M30 74q41 31 97 0M36 59q41 26 86-1M49 45q32 16 57 0','none','#B49E82',2)+path('M61 29q9 12 23-1','none','#B49E82',3);
art.mussel=path('M49 116C6 94 60 12 103 20s51 47 22 76-61 28-76 20Z','#768D92')+path('M49 111q-9-50 61-80','none','#A6BCB9',4)+path('M55 114q43-4 72-42','none','#93ABAA',3);
art['sea-anemone']=path('M53 123q15-36 4-49h46q-11 13 4 49Z','#C9B3A5')+Array.from({length:13},(_,i)=>{const a=(i-6)*.21,x=80+Math.sin(a)*57,y=67-Math.cos(a)*48;return path(`M${68+i*2} 79Q${x-8} ${y+20} ${x} ${y}`,'none',i%2?'#CAB5BD':'#D4BFC1',5);}).join('')+ellipse(80,78,25,10,'#B6A2AA');
art['hermit-crab']=ellipse(103,64,37,35,'#C6B59B')+path('M91 80q-27-27 5-37 32-7 28 17-2 18-20 11-9-5 0-13','none','#A39178',4)+ellipse(64,95,27,16,'#C49F89')+lines('m47 96-17 14-8-2m35-8-9 20-13 4m39-23 9 20 13 3','#BA937F',5)+path('M42 91q-23-20-28-5l10 11m61-8q13-25 28-11l-7 13','none','#C49F89',10)+lines('M48 85V70m16 14V67','#A68775',3)+eye(48,68)+eye(64,65);

// Further garden and wetland profiles; shared body plans retain individual marks.
const moreBirdProfiles={
 'long-tailed-tit':{body:'#E8DECE',wing:'#857F7B',head:'#ECE6DB',breast:'#D8BFC1',tail:'M58 82 7 125 13 128 66 97Z',marks:lines('M101 39q6-13 20-4','#817B77',4)},
 'coal-tit':{body:'#C4B9A1',wing:'#8C9289',head:'#59635C',breast:'#DAD0B9',marks:ellipse(122,58,10,9,cream)+ellipse(98,46,5,9,cream)+lines('m59 77 25 3m-23 5 21 3',cream,3)},
 nuthatch:{body:'#A8B9B9',wing:'#90A6AA',head:'#A8B9B9',breast:'#D5B28A',beak:'#737A70',bill:5,marks:lines('M102 50l29 5','#5C6B64',4)},
 'short-toed-treecreeper':{body:'#C0AF92',wing:'#9E8E77',head:'#B6A388',breast:'#E4DBC4',beak:'none',tail:'M53 86 14 117 22 120 63 101Z',marks:lines('M103 44l22-4',cream,3)+lines('M133 51q20-3 18 13','#8E8570',2)+lines('M60 74l3 5m7-8 3 5m7-8 3 5m-24 6 3 5m8-4 3 5',cream,3)},
 dunnock:{body:'#B6AA95',wing:'#9E8B73',head:'#A2AAA3',breast:'#C3C4B4',marks:lines('M60 74l9 14m1-17 9 13m1-12 9 8','#7E7A67',2)},
 blackcap:{body:'#B6BBAF',wing:'#A1AB9B',head:'#C0C3B6',breast:'#D7D7C5',marks:path('M94 46q0-24 21-23 21 1 20 23Z','#5E685F')},
 'song-thrush':{body:'#B6A184',wing:'#A08A6F',head:'#B6A184',breast:'#E0D2B2',marks:[98,107,101,110,96].map((x,i)=>path(`M${x} ${79+i*5}l-2 4 5-1Z`,'#8C7B61')).join('')},
 'mistle-thrush':{body:'#B8B4A0',wing:'#9D9E8C',head:'#B8B4A0',breast:'#E4DCC5',marks:[98,108,100,110,97].map((x,i)=>circle(x,80+i*5,2.5,'#8C8872')).join('')},
 nightingale:{body:'#BDA78C',wing:'#A38C73',head:'#BDA78C',breast:'#D7C8AF',tail:'M54 86 12 109 21 118 64 100Z',marks:path('M15 108 25 108 35 114 21 118Z','#BD9278')},
 goldcrest:{body:'#B8BD8D',wing:'#98A279',head:'#BFC395',breast:'#DCD7B3',marks:lines('M103 36l18 0','#D6BD67',6)+lines('M59 77l25 3m-23 6 19 2',cream,3)},
 firecrest:{body:'#B9BE8E',wing:'#9DA87F',head:'#C6C69C',breast:'#DFD8B9',marks:lines('M102 35h20','#DAA570',6)+lines('M101 46h27',cream,5)+lines('M102 52h27','#626E5C',2)+lines('M60 77l23 3',cream,3)},
 'white-wagtail':{body:'#BAC0B8',wing:'#707D77',head:'#59665F',breast:'#ECE8D8',tail:'M57 82 7 117 15 124 67 96Z',marks:ellipse(122,53,10,15,'#F0EBDF')+path('M107 70h18l-5 16Z','#616D65')+lines('M60 77l25 3',cream,4)},
 yellowhammer:{body:'#C9C38D',wing:'#AC9976',head:'#D9CB83',breast:'#DED08A',marks:lines('M105 38l18 2M62 75l9 13m2-14 8 10m17-1 0 6m8-1 0 7','#9D916D',2)},
 skylark:{body:'#BFB197',wing:'#A29277',head:'#BFB197',breast:'#DBCFB0',marks:path('M104 34l4-14 7 14Z','#A29178')+lines('M97 82l2 5m7-4 2 5m-5 5 2 5M60 75l7 9m4-9 7 9','#9A8A6E',2)},
 'common-redstart':{body:'#A5ABA4',wing:'#8C9690',head:'#99A5A4',breast:'#D4A383',tail:'M55 84 12 104 21 116 64 101Z',marks:path('M12 104 36 95 47 105 21 116Z','#CB9779')+ellipse(125,62,8,10,'#616D66')+lines('M108 36h19',cream,4)},
 'collared-dove':{body:'#C3C0AE',wing:'#AFB0A1',head:'#C6C4B5',breast:'#D4C9B9',marks:lines('M101 67l14 5','#667066',4)},
 jackdaw:{body:'#646F6B',wing:'#56645F',head:'#949E94',beak:'#687267',marks:circle(121,49,5,'#E6DFBE')},
 rook:{body:'#606D68',wing:'#53615D',head:'#616E68',beak:'#A6AC9B',bill:3,marks:ellipse(134,56,7,10,'#BCC0AD')},
 lapwing:{body:'#EEE7D5',wing:'#829C8D',head:'#657E74',breast:'#F0E9D7',beak:'#7D8573',marks:lines('M104 34q-8-16 3-29','#637D71',3)+path('M103 74h19l-7 16Z','#647C71')+ellipse(123,59,9,9,cream)},
 'red-kite':{body:'#C1A084',wing:'#A28B72',head:'#AEB5AF',breast:'#CEAA88',beak:'#928A6C',tail:'M56 85 7 100 24 108 12 125 65 102Z',marks:lines('M61 77l21 4',cream,6)+lines('M98 81l2 5m7-3 2 5m-10 5 2 5','#A18669',2)},
 'black-redstart':{body:'#939C94',wing:'#7D8981',head:'#7B8981',breast:'#939C94',tail:'M55 84 12 105 21 117 64 101Z',marks:path('M12 105 38 95 49 105 21 117Z','#CD9A7B')+lines('M60 77l22 4',cream,3)},
 siskin:{body:'#BCC18B',wing:'#83916F',head:'#BCC18B',breast:'#D8CC83',marks:path('M97 40q1-17 18-17 17 2 18 17Z','#66735F')+lines('M60 78l23 3','#DDCF7E',5)+lines('M98 84l2 7m7-4 1 8','#899773',2)},
 serin:{body:'#C9C294',wing:'#A29776',head:'#D7CB89',breast:'#DED08C',marks:lines('M62 74l6 13m4-15 6 12M98 83l2 6m6-5 2 7m-8 2 1 6','#9D9675',2)},
 hawfinch:{body:'#B9A58B',wing:'#8E8D7D',head:'#C6AC8C',breast:'#D7C4A7',beak:'none',marks:path('M127 44l29 12-27 16Z','#B0B6A6')+ellipse(126,72,8,7,'#697366')+lines('M59 77l23 4',cream,5)},
 'tree-sparrow':{body:'#BCAA8A',wing:'#9F896D',head:'#B29476',breast:'#DBCEB2',marks:ellipse(122,58,12,11,cream)+circle(121,58,5,'#697163')+ellipse(131,68,6,7,'#697163')+lines('M60 77l23 4',cream,4)},
 'green-woodpecker':{body:'#A7B38A',wing:'#8A9E77',head:'#BAC194',breast:'#D6D5AE',beak:'#858B74',bill:4,marks:path('M96 42q14-24 35-2Z','#C99185')+ellipse(124,57,9,10,'#657362')+ellipse(129,64,4,5,'#B88775')},
};
for(const [key,profile]of Object.entries(moreBirdProfiles))art[key]=bird(profile);
art.cormorant=waterBird('#657A71','#596F66','#657A71','#BDAE7C',ellipse(127,53,9,10,'#D0C599')+path('M148 40q8 3 3 12','none','#A5A182',3));
art['great-crested-grebe']=waterBird('#DED8BF','#AA9981','#DED8BF','#B6977E',path('M106 22l-5-13 14 10 12-9-1 13Z','#6B7566')+ellipse(112,48,11,18,'#BC9B7A')+ellipse(124,38,9,13,'#EFE7D2')+eye(127,32));
art.spoonbill=wader('#EAE4D2','#D6D8C8','#9B9F87','none',lines('M122 27h26','#8F9682',5)+ellipse(150,27,7,5,'#8F9682'));
art.hoopoe=bird({body:'#D3B08C',wing:'#707B6F',head:'#D1AC88',breast:'#DDBB98',beak:'none',marks:lines('M133 52q17 4 18 18','#7D8470',2)+lines('M59 75l29 3m-28 5 24 4m-21 3 16 4',cream,4)+Array.from({length:5},(_,i)=>{const x=100+i*7,y=18-Math.sin(i*.65)*7;return lines(`M112 36 ${x} ${y}`,'#C5A07E',4)+circle(x,y,2.5,'#727D6C');}).join('')});
function roundedOwl(body,face,iris,marks=''){
 return ellipse(80,89,34,38,body)+path('M48 73 39 116 60 119 62 75m50-2 9 43-21 3-2-44Z',body)+circle(80,43,32,body)+ellipse(63,45,16,21,face)+ellipse(97,45,16,21,face)+circle(63,45,7,iris)+circle(97,45,7,iris)+circle(63,45,3,ink)+circle(97,45,3,ink)+path('M75 58l5 12 5-12Z','#B29C77')+marks+lines('M64 123l-5 6m37-6 5 6','#9B9077',3);
}
art['little-owl']=roundedOwl('#B5A48A','#D8CDB2','#DED09A',lines('M52 33l19 3m18 0 19-3',cream,4)+[61,76,92,104].map((x,i)=>circle(x,87+i%2*17,2.5,cream)).join(''));
art['tawny-owl']=roundedOwl('#B69E87','#D3BDA2','#756F60',lines('M62 81l3 14m9-16 2 18m10-16 0 18m9-17-2 15','#917F69',2));

// Bees, seven familiar butterflies, beetles, bugs, and aquatic larvae.
art['carpenter-bee']=insect('#76878B','#697A7A',wings('#BBC6D0'),lines('M62 68l-5-3M98 68l5-3M61 87l-5 2M99 87l5 2','#93A2A3',2),24);
art['mason-bee']=insect('#B39A7F','#8F8B77',wings('#DCE2D5'),stripes('#C8AE8A'),20);
art.honeybee=insect('#D4B67B','#A69774',wings('#E0E6D7'),stripes('#96896C'),18);
function butterfly(base,marks='',tails=false,edge='#918E76'){
 const left=path('M75 64C47 8 9 11 18 47q6 28 53 33C34 67 20 87 29 111q21 28 48-23Z',base,edge,2);
 return lines('M76 69l-9 10m10-4-10 10m10-3-9 10M84 69l9 10m-10-4 10 10m-10-3 9 10','#8E8B72',2)+left+`<g transform="translate(160 0) scale(-1 1)">${left}</g>`+(tails?path('M43 109l3 22 10-18m61-4-3 22-10-18Z',base,edge,2):'')+marks+ellipse(80,77,5,28,'#8A8872')+circle(80,43,7,'#8A8872')+lines('M77 39l-9-14m15 14 9-14','#8A8872',2);
}
const paired=(draw)=>draw(false)+`<g transform="translate(160 0) scale(-1 1)">${draw(true)}</g>`;
art['red-admiral']=butterfly('#6E756B',paired(()=>path('M21 48l41 24 9-10-45-25Z','#CD9B7B')+circle(31,31,4,cream)+circle(44,36,3,cream)+lines('M32 107l27-3','#CC9979',7)));
art['peacock-butterfly']=butterfly('#BE9C85',paired(()=>circle(37,48,12,'#7D8274')+circle(37,48,8,'#A8BCC2')+circle(37,48,4,'#666F67')+circle(44,101,10,'#8F8875')+circle(44,101,6,'#AFBFC2')));
art['small-tortoiseshell']=butterfly('#D1AB80',paired(()=>path('M24 29l12 12 11-1-4-16Z','#7B7D6A')+path('M46 32l10 8 5-5-8-13Z','#82816A')+[34,42,52,63].map((x,i)=>circle(x,107+Math.sin(i)*5,3,'#92B0B5')).join('')));
art['large-white']=butterfly('#F0ECD9',paired(()=>path('M18 32q4-15 20-9l4 16-20 8Z','#8B9380')+circle(50,60,4,'#8B9380')+circle(43,78,3,'#8B9380')));
art['swallowtail-butterfly']=butterfly('#E0D398',paired(()=>lines('M29 26l29 45m-32-25 23-8m-13 27 25-9','#7C8270',4)+circle(44,100,5,'#BC9382')+circle(57,105,4,'#97B0B4')),true);
art['painted-lady']=butterfly('#D0AE8D',paired(()=>path('M18 31q10-17 23-3l13 21-32 8Z','#7B8170')+circle(29,35,3,cream)+circle(38,43,3,cream)+[34,45,57].map(x=>circle(x,105,3,'#8B8E76')).join('')));
art['common-blue']=butterfly('#A2B5C9',paired(()=>lines('M27 26q9 33 38 43M30 97q7 19 26 15','#D3D4C4',4)+[34,44,55,66].map((x,i)=>circle(x,105+Math.sin(i)*6,2,'#C7AE89')).join('')),false,'#8C958B');
art.weevil=insect('#AAA58A','#969B80','',lines('M80 20V4M82 12l14 5M78 12l-14 5','#92977C',5)+lines('M80 57v46','#7F8D74',2),23);
art['rhinoceros-beetle']=insect('#9B8C75','#897E68','',path('M78 20Q49 11 71 1q-7 9 12 10Z','#847B64')+lines('M80 58v47','#6F7964',2),25);
art['shield-bug']=legs()+path('M60 42h40l13 31-33 43-33-43Z','#AFBF8E')+path('M61 44l19 36 19-36Z','#8FAD7D')+circle(80,29,12,'#A3B482')+lines('M73 20l-12-11m26 11 12-11','#879A70',2)+eye(75,27)+eye(85,27);
art.firebug=insect('#CC9B83','#77816D','',path('M63 57h34L80 77Z','#73806A')+circle(67,83,6,'#73806A')+circle(93,83,6,'#73806A')+path('M70 106l10-15 10 15Z','#73806A'),24);
art.antlion=legs(3,5)+ellipse(80,87,28,29,'#BEAF91')+circle(80,44,17,'#AC9B7C')+lines('M68 31Q43 9 55 3m37 28q25-22 13-28','#9A8D70',5)+lines('M57 79h46m-48 11h50m-43 11h36','#A39477',2)+eye(73,41)+eye(87,41);
art['mosquito-larva']=lines('M26 14h110','#C6D8D5',2)+path('M112 24q-16 36-45 32T44 99','none','#B2AB8E',9)+lines('M112 23l3-12M85 45l-4 9M64 55l-3 9M46 67l-8 3M43 82l-8 1','#969E80',2)+ellipse(46,111,12,15,'#A3A28A')+lines('M38 122l-5 8m11-6-2 8m8-8 3 8m2-11 6 7','#A2A28A',2)+eye(51,109);

const fluffyTail=(color)=>path('M42 82Q5 80 16 37','none',color,13);
art['edible-dormouse']=mammal('#AEB2A2',{ear:'#B9B5A1',belly:'#DEDAC2',tail:fluffyTail('#B2B5A6'),marks:ellipse(125,56,7,6,'#858F7D')});
art['hazel-dormouse']=mammal('#CEB38B',{ear:'#C5AC86',belly:'#E7D7B3',tail:fluffyTail('#C7AE86')});
art.chamois=mammal('#B9AD8E',{ear:'#AA9F82',earSize:11,belly:'#D6CBAA',marks:lines('M107 31q-17-26-18-8m38 8q18-26 19-8','#7D826C',4)+path('M115 44l15 24 7-3-17-24Z','#747D69')});
art.ibex=mammal('#BAA78A',{ear:'#AA9A7E',earSize:10,belly:'#D5C7A9',marks:lines('M109 32Q68 4 83 4m45 28Q96 1 110 3','#A18F71',7)+lines('M94 14l-5 5m13-1-4 5m15-10-5 4','#D0BBA0',2)});
art.marmot=mammal('#B7AD94',{ear:'#ACA287',earSize:6,belly:'#D2C9AA',tail:path('M42 83Q13 93 20 111','none','#ABA185',11),marks:path('M138 78h5v7h-5m6-7h4v7h-4Z',cream)});
art.wildcat=mammal('#ACAF9D',{ear:'#A3A38E',earSize:5,belly:'#D7D2B5',tail:path('M43 80Q10 82 20 115','none','#ACAF9D',13)+lines('M17 94h12M17 108h12','#7A8772',5),marks:path('M95 40l8-18 10 18m7-2 11-17 6 21Z','#A3A38E')+lines('M54 63l2 20m11-23 2 23m11-21 2 20M115 42l4 10m6-11-2 10','#83917B',3)});
art.polecat=mammal('#A39981',{ear:'#B8AA8E',earSize:7,belly:'#CBBE9E',long:true,marks:ellipse(125,56,17,11,'#DFD3B4')+ellipse(124,55,12,6,'#6F7B66')});
art.mink=mammal('#8F917D',{ear:'#8B8D77',earSize:6,belly:'#A6A58A',long:true,marks:ellipse(137,78,8,3,cream)});
art.muskrat=mammal('#B3A68A',{ear:'#A89A7E',earSize:5,belly:'#CEC2A0',tail:path('M42 86Q5 104 19 124','none','#A59F82',5)});
art.coypu=mammal('#B6AA8D',{ear:'#AD9F83',earSize:6,belly:'#D3C6A5',tail:path('M43 83Q6 102 22 126','none','#AD9F83',6),marks:ellipse(138,73,12,9,'#E5D8BB')+path('M140 78h7v9h-7Z','#CFAD7D')+lines('M134 70l-17-5m17 10-16 3','#968D72',2)});
art.capybara=path('M43 96v26h13v-22m39-4v26h13V98','#B4A58A')+ellipse(73,83,43,29,'#BEAF92')+path('M100 49q12-14 35-4l13 19v23q-22 11-47-3Z','#BEAF92')+ellipse(107,43,7,8,'#AD9C7F')+ellipse(130,44,6,7,'#AD9C7F')+eye(130,60)+circle(146,74,3,'#847F67');
art.tapir=mammal('#919988',{ear:'#879381',earSize:9,belly:'#9BA38F',tail:path('M43 84l-19 7','none','#89927D',6),marks:ellipse(76,80,22,25,'#E1DDC4')+path('M133 61q27 2 17 28l-9-2q5-16-10-15Z','#9BA38F')+lines('M101 34l6 1m18-2 6 1',cream,3)});
art.anteater=path('M36 81Q10 49 6 108l39 4Z','#A8A78E')+lines('M50 98v29m34-29v29','#A4A18A',9)+ellipse(65,85,36,25,'#B8B39A')+path('M87 64q15-5 23 9l43 14-3 9-48-10-14-7Z','#B8B39A')+path('M87 75 65 108 48 106 80 73Z','#7C8975')+lines('M84 74l-27 31',cream,3)+eye(103,74)+circle(151,90,3,'#7F8872');
art.wombat=mammal('#B4B09B',{ear:'#AAA68E',earSize:7,belly:'#D2CAB0',tail:path('M40 87h1','none','#B4B09B',2),marks:ellipse(141,69,7,6,'#7D8672')});
art.wallaby=path('M67 101Q15 104 8 124q35 6 65-12Z','#B4A58A')+ellipse(83,83,23,35,'#C1B095')+ellipse(86,88,15,28,'#DED2B2')+path('M68 103l-19 19h35m12-17 10 18h25','none','#B2A087',10)+lines('M70 72l11 17m19-17-7 17','#A5937B',7)+ellipse(99,42,20,21,'#C1B095')+ellipse(88,19,6,17,'#BBA88A')+ellipse(105,17,6,17,'#BBA88A')+ellipse(118,49,15,9,'#D0BC9D')+eye(108,38)+circle(131,48,3,'#7D806B');
art.platypus=ellipse(24,87,23,13,'#B0A58B')+ellipse(74,81,42,24,'#B9AC90')+path('M48 95l-10 21 20-5 5-14m36-3 4 22 18-3-9-15Z','#B1A084')+ellipse(118,69,21,19,'#B9AC90')+path('M128 64q23-7 28 7 3 15-29 11Z','#A5AD9A')+eye(123,60);

// River fish, marine invertebrates, and familiar pond-side reptiles.
art.pike=fish('#A6B393',path('M37 61 8 71l26 17Z','#A6B393')+[62,77,92,106].map((x,i)=>ellipse(x,73+i%2*9,3,1.5,'#D8D5AC')).join(''),true);
art.perch=fish('#B7B898',Array.from({length:5},(_,i)=>lines(`M${60+i*10} ${57+Math.abs(i-2)*3}v${35-Math.abs(i-2)*4}`,'#8A987D',4)).join('')+path('M60 54l4-16 8 11 5-17 7 17 7-15 6 21Z','#A7AB86')+path('M65 96l18 14 11-16Z','#D1AD83'));
art.carp=fish('#BDB08D',[61,75,89,103].map(x=>path(`M${x} 66q-7 6 0 12-7 6 0 12`,'none','#9F9E7C',1.5)).join('')+lines('M31 81q-6 10-13 9m12-6q-1 12-8 14','#A79D79',2));
art.stickleback=fish('#A8B6A5',path('M62 58l1-23 9 21 8-23 7 23 9-20 2 25Z','#94A58D')+ellipse(47,87,9,7,'#C8A58B'),true);
art.tuna=fish('#99AFB5',path('M52 58q23-18 59 11L58 70Z','#7E9AA4')+[105,113,121].map((x,i)=>path(`M${x} ${62+i*3}l6-7 1 9Z`,'#C8BE86')).join(''),true);
art.swordfish=fish('#9BB0B5',path('M39 66 3 70l36 6Z','#7F9EA6')+path('M72 57l9-32 11 35Z','#8EA6AB'),true);
art['hammerhead-shark']=fish('#A5B9B4',path('M34 59 21 39l-11 3 7 27-7 27 11 3 13-20Z','#A5B9B4')+eye(17,44)+eye(17,94),true,false);
art['manta-ray']=path('M79 36 8 82q21 4 39 22l31-21 34 21q18-18 40-22L89 36Z','#8FA6A3')+ellipse(80,65,18,31,'#AAC0B4')+path('M67 44q-21-31-24-8 12-9 20 11m28-3q21-31 24-8-12-9-20 11Z','#8FA6A3')+lines('M80 84q1 27 22 43','#8FA6A3',3)+eye(66,44)+eye(94,44);
art.scallop=path('M80 122 31 106q-16-13-10-28-13-17 1-29-2-22 17-23 9-22 27-10 14-13 28 0 18-12 27 10 19 1 17 23 14 12 1 29 6 15-10 28Z','#D5C0AA')+lines('M80 118 30 48m50 70L49 27m31 91L68 22m12 96 12-96m-12 96 31-91m-31 91 50-70','#B4A18A',2);
art.limpet=ellipse(80,107,54,15,'#B8B097')+path('M28 104Q49 66 68 59q10-8 24 1l40 44q-49 19-104 0Z','#C3B99B')+lines('M69 66 43 101M79 62l-3 43M88 67l27 34','#A59F82',3)+ellipse(80,106,47,8,'#D6CCAC');
art['acorn-barnacle']=path('M32 112 51 49l27-20 30 13 23 70Z','#D2D0B9')+ellipse(81,43,28,13,'#B1B8A6')+path('M63 44 82 33l20 12-18 11Z','#819584')+lines('M53 51 66 109m18-53 1 57m21-66 8 63M33 112q47 13 97 0','#E8E0C7',4);
art['sea-sponge']=path('M37 120V61h24v38h9V31h26v65h10V47h25v74Z','#D9CB99')+ellipse(49,61,12,6,'#C0B589')+ellipse(83,31,13,7,'#B1AD82')+ellipse(119,47,12,6,'#B8B087')+[44,56,75,89,112,124].map((x,i)=>circle(x,91+i%2*17,2,'#B5AE84')).join('');
art.leech=path('M22 101Q30 44 67 82t69-21','none','#A2AB91',16)+ellipse(22,102,11,7,'#8E9C80')+ellipse(138,57,9,7,'#8E9C80')+'<path d="M22 101Q30 44 67 82t69-21" fill="none" stroke="#839879" stroke-width="4" stroke-dasharray="2 11"/>';
art['slow-worm']=path('M19 107Q2 48 51 62t54 21q22-1 34-35','none','#BAAB8B',13)+path('M20 103Q8 53 50 65t54 20q20 0 34-34','none','#938E73',2)+ellipse(140,43,11,8,'#C5B797')+eye(145,40);
art['grass-snake']=path('M20 112Q2 56 49 67t56 14q23-2 28-29','none','#9EAF8D',15)+path('M130 55l10 2','none','#DCD39E',8)+ellipse(137,38,13,16,'#AEBB95')+eye(142,33);
art['tree-frog']=path('M51 75 22 103l30 6m57-34 29 28-30 6','none','#A4BC8C',10)+ellipse(80,83,35,28,'#B2C596')+ellipse(80,67,28,21,'#ADC291')+circle(61,50,9,'#B2C596')+circle(99,50,9,'#B2C596')+eye(61,49)+eye(99,49)+path('M49 89 39 111m72-22 10 22','none','#96B17F',7)+[[21,101],[24,108],[33,110],[139,101],[136,108],[127,110],[36,115],[42,118],[119,118],[125,115]].map(([x,y])=>circle(x,y,4,'#A5BD89')).join('')+lines('M65 72q15 5 30 0','#829D72',2);

// Woodland warblers, waders, raptors, and North American garden birds.
const woodlandBirdProfiles={
 'grey-wagtail':{body:'#B6BDB2',wing:'#929E92',head:'#A7B2AA',breast:'#E0D18C',tail:'M57 81 7 119 15 126 67 96Z',marks:lines('M103 43l24-3',cream,3)+ellipse(125,63,8,10,'#697A6B')},
 'yellow-wagtail':{body:'#B5BE89',wing:'#93A278',head:'#A8B48A',breast:'#DDD17F',tail:'M57 83 10 115 19 122 67 97Z',marks:lines('M102 43l24-3',cream,3)},
 'reed-warbler':{body:'#C2AC8C',wing:'#A99073',head:'#C2AC8C',breast:'#E0D0AF',beak:'#9E9277',marks:lines('M103 43l24-2','#D7C8A9',2)},
 chiffchaff:{body:'#B3B58D',wing:'#98A078',head:'#B8BA93',breast:'#DAD5B1',marks:lines('M102 43l22-2','#E5DDC0',2)+lines('M70 110v15M90 110v15','#686E5E',3)},
 'willow-warbler':{body:'#BDC494',wing:'#A3AD7D',head:'#C3C99A',breast:'#E2DEAE',marks:lines('M101 42l26-2',cream,4)+lines('M70 110v15M90 110v15','#BB9D86',3)},
 whitethroat:{body:'#BDB299',wing:'#AD957A',head:'#B3BBB1',breast:'#D8C9B4',marks:ellipse(125,64,10,10,'#EFE6D2')},
 'reed-bunting':{body:'#BBA387',wing:'#9E886E',head:'#616E61',breast:'#D8C6A5',marks:lines('M103 68l15 5',cream,4)+path('M123 59l9 7-9 7Z',cream)+lines('M61 74l8 12m4-14 9 11','#7C7D66',2)},
 linnet:{body:'#B8AB91',wing:'#9C927A',head:'#B1B4A6',breast:'#C7A28F',marks:ellipse(114,35,9,4,'#C49885')+lines('M61 77l23 4',cream,4)},
 brambling:{body:'#C6AF8F',wing:'#727F70',head:'#7A8677',breast:'#D6B08B',marks:ellipse(67,73,10,6,'#D4AD83')+lines('M63 80l22 3',cream,4)},
 'sand-martin':{body:'#B5AC97',wing:'#A19985',head:'#B2A791',breast:'#E7DFCA',tail:'M56 87 15 109 30 108 24 121 66 101Z',marks:path('M96 75l18 2-3 10-15-4Z','#A2957A')},
 'common-tern':{body:'#E7E6D7',wing:'#B0BFBD',head:'#EAE7D9',beak:'#D1A082',tail:'M56 85 9 104 24 108 12 125 66 101Z',marks:path('M94 45q0-22 21-22 20 0 20 22Z','#637568')},
 oystercatcher:{body:'#EFE8D3',wing:'#596E63',head:'#5A7065',breast:'#F1E9D4',beak:'#D5AA81',bill:5,marks:path('M100 73h22l-5 15-16-6Z','#5A7065')+circle(121,49,4,'#D1A080')},
 snipe:{body:'#BFAF90',wing:'#A18F73',head:'#BAA88B',breast:'#E1D1B0',beak:'none',marks:lines('M132 53h24','#9B9277',3)+lines('M103 40l23-3',cream,3)+lines('M60 72l8 18m3-18 9 16m2-12 7 10',cream,2)},
 woodcock:{body:'#B7A287',wing:'#9D896E',head:'#B8A48A',breast:'#CFBA9A',beak:'none',marks:lines('M132 53h24','#A39778',4)+lines('M99 37l27 0M62 76l23 5m-25 3 21 6','#807F65',3)},
 goshawk:{body:'#A5B4AA',wing:'#8B9F96',head:'#99ACA4',breast:'#E4DDC4',marks:lines('M100 80h14m-17 6h17m-16 6h15m-14 6h12','#8C9E8D',2)+lines('M101 42l26-2',cream,3)},
 sparrowhawk:{body:'#AFB9A8',wing:'#90A492',head:'#A4B4A3',breast:'#DFC3A0',tail:'M55 86 10 112 22 119 66 101Z',marks:lines('M101 80h13m-16 6h16m-16 6h15m-15 6h13','#AA9E7C',2)},
 'peregrine-falcon':{body:'#B5C1B5',wing:'#879E98',head:'#697E73',breast:'#E4DDC4',marks:ellipse(123,60,10,14,cream)+lines('M121 52v16','#64796D',5)+lines('M100 82h13m-14 6h14m-14 6h12','#A0AD95',2)},
 'blue-jay':{body:'#A3BBCC',wing:'#8FA9C0',head:'#A6BFCF',breast:'#E4E5D4',marks:path('M101 34l5-17 15 17Z','#91AFC5')+lines('M102 66l17 7','#6D807A',4)+lines('M60 76l24 3m-23 6 19 3',cream,4)},
 'northern-cardinal':{body:'#CBA08E',wing:'#B78D7D',head:'#D1A38F',breast:'#D4AB95',beak:'#D2B084',marks:path('M102 34l6-19 15 20Z','#C89D88')+ellipse(127,55,10,13,'#737F68')},
};
for(const [key,profile]of Object.entries(woodlandBirdProfiles))art[key]=bird(profile);
art.curlew=wader('#CFBE9D','#AE9D7E','#A99E7C','none',lines('M123 25q30-2 26 29','#9B9277',3)+lines('M51 70l6 9m5-13 6 11m4-8 6 10','#968F70',2));
art.avocet=wader('#E9E3CC','#667E6D','#A7BCB5','none',path('M94 18q14-18 29 3Z','#667E6D')+lines('M123 27q22 6 30-12','#6D8472',2));
art.pintail=waterBird('#D8D0B7','#A4AEA0','#A99C83','#A5AD98',path('M106 26q6-7 17-5l6 21-5 13-18-3Z','#A7977C')+lines('M105 47v20',cream,4)+path('M38 87 12 78l24 21Z','#899B86')+eye(127,32));
art.teal=waterBird('#C1C4AC','#A4B49D','#AE9879','#A4AA8E',path('M105 26q12-10 22-3l1 26-14 9-12-10Z','#B29B7C')+path('M119 23l14 2-7 24-10 2Z','#789D88')+lines('M58 87h30','#E4DBB9',4)+eye(127,32));
art.wigeon=waterBird('#CCCBAD','#ABBAA7','#B5A483','#A7B49E',path('M105 28q11-12 23-5l-2 31-23 2Z','#B79C7A')+path('M117 21h9v19h-9Z','#E1D19F')+eye(127,32));

// Adult pond insects and four additional butterfly profiles.
art['orange-tip']=butterfly('#EEEAD6',paired(()=>path('M18 31q11-18 26 1l8 17-28 8Z','#D4AD83')+circle(51,63,3,'#82927A')));
art.brimstone=butterfly('#DED8A0',paired(()=>circle(44,59,2.5,'#C4B084')+circle(44,100,2.5,'#C4B084')+lines('M29 31l34 39M33 101l25 4','#BEBE8A',1.5)),false,'#A6B28A');
art['comma-butterfly']=butterfly('#D2B18A',paired(()=>path('M24 31l9 8 8-6 4 17-15 5Z','#998F71')+circle(52,61,5,'#958D6D')+circle(42,96,4,'#958D6D')+path('M24 84l-2 9 8 2-3 8 9 1-1 10 10-2 5 8Z','#AA9C7C')));
art['small-copper']=butterfly('#D4B18A',paired(()=>path('M27 78q21-6 44 2l-7 30-27-2Z','#A49376')+circle(32,38,4,'#8A876C')+circle(48,48,4,'#8A876C')+circle(55,64,3,'#8A876C')+lines('M33 109l26-3','#C7A17D',5)));
art['hummingbird-hawk-moth']=path('M56 79 19 84l20 12 24-7Z','#9F9D84')+ellipse(77,78,30,12,'#ACA88E')+`<g transform="rotate(-25 73 55)">${ellipse(73,55,27,15,'#B9B296')}</g>`+ellipse(72,78,17,13,'#CEB18A')+circle(110,67,11,'#B0AC91')+lines('M116 57l4-12m-1 18 11-10M120 68q18-2 35-17','#959C80',2)+lines('M85 85l6 11m-12-11 4 12m10-14 9 8','#929B7F',2)+eye(114,65);
art.caddisfly=legs()+path('M80 36 43 109q39-3 74 0Z','#B5AF91')+lines('M80 42v59M72 26 48 4m40 22 24-22','#939B7E',2)+circle(80,31,11,'#A9AB8C')+eye(75,29)+eye(85,29);
art.mayfly=legs(3,8)+path('M75 61Q19 8 37 15l38 65m10-19q56-53 38-46L85 80Z','#DEE4CD','#B7C6AC',1.5)+ellipse(80,74,7,28,'#B1B99A')+circle(80,38,9,'#A3B18F')+lines('M76 98 58 134m22-34v34m4-36 18 36','#A3B18F',2)+eye(76,36)+eye(84,36);
art.stonefly=legs(3,15)+ellipse(80,76,15,35,'#A4AC90')+path('M66 45q-7 42 9 63l5-44 5 44q16-21 9-63Z','#C4CCB3')+circle(80,30,12,'#9CAA89')+lines('M73 21 59 7m28 14 14-14M76 108l-9 25m17-25 9 25','#929F80',2)+eye(75,28)+eye(85,28);
art.cranefly=lines('M76 53 43 24 18 38m66 15 33-29 25 14M76 66 33 69 13 99m71-33 43 3 20 30M76 80 43 112 18 126m66-46 33 32 25 14','#9AA88A',2)+wings('#E0E6D2')+ellipse(80,78,5,33,'#B1B798')+circle(80,36,8,'#A7B092')+eye(76,34)+eye(84,34);
art['green-bottle-fly']=insect('#8FAF9A','#9CAF98',wings('#DDE6D4'),stripes('#7F9B88')+circle(72,27,5,'#BD9E88')+circle(88,27,5,'#BD9E88'),21);
art['click-beetle']=insect('#A79E82','#929780','',path('M62 48 52 40l7 20m39-12 10-8-7 20Z','#A79E82')+lines('M80 60v47','#859278',2),16);
art['longhorn-beetle']=insect('#B9AC87','#A3A080','',lines('M71 20Q19 8 20 43m69-23q52-12 51 23','#8D9B7D',3)+lines('M80 59v46','#8F9D7B',2),19);
art['jewel-beetle']=insect('#99B29A','#8EA88F','',path('M80 57 65 78l15 31 15-31Z','#B9C8A3')+lines('M80 57v49','#7B9B7C',2),18);
art['tiger-beetle']=insect('#A6B39A','#9BAA8D','',path('M67 70l8 7-9 8m28-15-8 7 9 8m-24 9 9 9 9-9','none',cream,4)+lines('M71 19l-7-9m25 9 7-9','#849B7A',3),20);
function pondBug(body,wing,marks=''){
 return lines('M69 48 51 36 43 43m48 5 18-12 8 7M67 61 43 63 30 72m63-11 24 2 13 9M65 77 25 93 12 118m83-41 40 16 13 25','#A1AF91',3)+ellipse(80,71,22,37,body)+path('M65 43q15-8 30 0l-15 55Z',wing)+circle(80,31,12,body)+marks+eye(74,28)+eye(86,28)+lines('M7 126h29m88 0h29','#C3D6CA',2);
}
art.backswimmer=pondBug('#D4CEAB','#E5E0C4',circle(71,28,5,'#BF9C85')+circle(89,28,5,'#BF9C85'));
art['water-boatman']=pondBug('#A6A78A','#B5B598',lines('M66 56h28m-29 10h30m-27 10h24m-21 10h18','#D8D0AD',2));

// Small mammals and world animals retain characteristic ears, tails, and coats.
art.aardvark=mammal('#C4B79B',{ear:'#C3AF93',earSize:18,belly:'#DED0B0',tail:path('M42 83Q4 91 17 118','none','#B7AE90',6),marks:path('M135 63l20 10-1 10-23-9Z','#CFBEA0')+ellipse(152,77,4,6,'#A59D7F')});
art.pangolin=path('M45 83 9 112l40-5Z','#B5AF91')+lines('M55 94v29m38-29v29','#A9A78A',8)+ellipse(75,79,39,27,'#BCB697')+path('M100 57q19-7 30 10l24 15-5 9-37-15Z','#C8BE9F')+Array.from({length:4},(_,row)=>Array.from({length:5-row%2},(_,i)=>{const x=43+i*13+row%2*6,y=57+row*11;return path(`M${x} ${y}l7 11 7-11`,'none','#989F80',2);}).join('')).join('')+eye(126,68)+circle(152,84,3,'#8D997A');
art.okapi=lines('M44 94v33m17-32v32m24-32v32m18-32v32','#BAAA8D',7)+ellipse(70,81,36,25,'#AA9A7D')+path('M93 77V36h17v48Z','#AA9A7D')+ellipse(118,34,22,15,'#B3A487')+ellipse(104,16,7,12,'#A1967B')+ellipse(124,16,7,12,'#A1967B')+ellipse(133,42,13,8,'#D0C1A0')+lines('M40 102h9m-9 9h9m8-13h9m-9 11h9M82 100h8m-8 10h8m9-10h9m-9 10h9',cream,4)+eye(127,31);
art.zebu=mammal('#C2B999',{ear:'#B3AA8D',earSize:8,belly:'#DCD2B2',tail:path('M42 79Q14 84 20 121','none','#A8A58A',5)+ellipse(21,121,5,8,'#9A9D80'),marks:path('M74 62q6-41 22-12l8 17Z','#C2B999')+path('M113 81q11 34 23 1Z','#CEC3A3')+lines('M103 34q-14-20-16-11m41 11q14-20 16-11','#A0A185',4)});
function camelid(body,belly,short=false){
 return lines('M43 102v27m17-25v25m23-26v26m17-27v27',body,7)+ellipse(69,88,35,22,body)+path('M93 86V33h16v58Z',body)+ellipse(117,31,21,14,body)+ellipse(106,13,4,12,body)+ellipse(123,12,4,12,body)+ellipse(134,37,12,8,belly)+ellipse(102,65,7,short?20:24,belly)+eye(125,28)+circle(144,36,3,'#859477');
}
art.guanaco=camelid('#BEA887','#E5D7B5');
art.vicuna=camelid('#D0BC92','#EBDFBD',true);
art.dingo=mammal('#CCB58B',{ear:'#BEA77F',earSize:13,belly:'#E4D4B0',tail:path('M43 80Q13 81 14 107','none','#D0BA91',11)+path('M15 100v12','none',cream,9),marks:path('M96 39 103 22 113 40m10-1 9-17 7 19Z','#C2AC83')});
art.chinchilla=mammal('#BAC3B5',{ear:'#C8C8B3',earSize:13,belly:'#E4E2CB',tail:path('M41 84Q7 75 17 42','none','#BBC3B4',15)});
art.jerboa=ellipse(85,88,23,27,'#CEBD98')+ellipse(89,91,14,24,'#EBDFBC')+circle(104,50,20,'#CEBD98')+ellipse(93,24,6,22,'#C5AE8D')+ellipse(111,22,6,22,'#C5AE8D')+ellipse(120,57,13,8,'#E5D5B2')+path('M76 105l-19 23h34m8-24 17 24h25','none','#B8AC89',7)+lines('M75 80l11 12m19-13-9 14','#B5A786',5)+path('M65 99Q8 91 18 53','none','#B4AA8A',4)+circle(18,52,6,cream)+eye(113,47);
art.gerbil=mammal('#C7BB96',{ear:'#CDBA98',earSize:9,belly:'#E6D9B5',tail:path('M42 83Q5 93 14 124','none','#BFB28E',5)+ellipse(16,125,5,3,'#A4A586')});
art.degu=mammal('#BCB294',{ear:'#B7AC8C',earSize:8,belly:'#DACDAB',tail:path('M42 83Q8 91 15 122','none','#AFA98A',4)+ellipse(17,123,6,4,'#8C997B'),marks:ellipse(125,56,7,7,'#D8D1AF')});
function glider(body,belly,face,tail,marks=''){
 return path('M61 105Q7 132 16 81','none',tail,12)+path('M49 41 20 91 57 119 80 99 103 119 140 91 111 41 80 62Z',body)+ellipse(80,80,21,29,belly)+circle(80,42,23,body)+circle(61,23,8,body)+circle(99,23,8,body)+ellipse(67,41,9,12,face)+ellipse(93,41,9,12,face)+circle(67,41,4,ink)+circle(93,41,4,ink)+circle(80,56,4,'#9D9F82')+marks;
}
art['sugar-glider']=glider('#B6C1B2','#E4E1C6','#899D88','#B1BCA9',path('M76 20h8v35h-8Z','#7D9681'));
art['flying-squirrel']=glider('#C4B699','#E8DCBD','#D4C7A5','#C9BC9C',lines('M51 57 34 91 61 109m48-52 17 34-27 18','#ABAB8A',2));
art.opossum=mammal('#B8C0AF',{ear:'#CDB7A4',earSize:10,belly:'#DFDBC0',tail:path('M42 84Q3 99 17 125q18 11 25-5','none','#C7B39C',5),marks:path('M111 41q13-11 27 14l17 16-4 10-32-8Z','#E4DDC6')});
art['raccoon-dog']=mammal('#B3B39A',{ear:'#A6AC91',earSize:8,belly:'#D1C8A5',tail:path('M42 84Q18 82 18 105','none','#9DA68C',13),marks:ellipse(124,55,16,9,'#7E927D')+ellipse(137,71,12,8,'#DFD3B2')});
art.fennec=mammal('#D9C79F',{ear:'#D4BB9A',earSize:18,belly:'#EADDBC',tail:path('M42 82Q4 75 17 112','none','#D5C29A',15),marks:path('M96 41 98 9l18 32m6-1 16-31 2 34Z','#D2BC96')});
art['arctic-fox']=mammal('#DFDFCB',{ear:'#CBCDB7',earSize:7,belly:'#EFE8D1',tail:path('M42 83Q2 83 19 116','none','#DDDFCC',20)});
art['snow-leopard']=mammal('#C5C8B5',{ear:'#BCC1AC',earSize:7,belly:'#E4DFBF',tail:path('M42 81Q2 76 13 116q11 16 30 6','none','#C1C5B1',12),marks:[52,66,80,94].map((x,i)=>`<circle cx="${x}" cy="${72+i%2*12}" r="4" fill="none" stroke="#92A18A" stroke-width="2"/>`).join('')+lines('M11 108l11-2m-3 12 12-4','#91A08A',3)});
art.bobcat=mammal('#C5B18D',{ear:'#B29F7E',earSize:6,belly:'#E1CEAA',tail:path('M42 83 19 88','none','#A5A184',10),marks:path('M96 40 103 23 112 41m10-2 10-17 6 21Z','#B9A586')+lines('M103 24l-2-10m31 9 3-10','#87957A',3)+[55,70,85].map((x,i)=>circle(x,73+i%2*12,3,'#9E9F7C')).join('')});
art.binturong=mammal('#96A58E',{ear:'#8B9C82',earSize:9,belly:'#ABB69B',tail:path('M42 82Q1 73 13 115q14 17 28 0','none','#8A9D86',14),marks:lines('M51 60l-7-5m23 3-2-6m19 7 3-6M118 71l-20-7m20 12-21 2m33-11 21-4m-21 11 21 3','#C4CAB0',2)});

// River and reef fish, shelled invertebrates, and European reptiles.
art.tench=fish('#B6BD96',ellipse(42,70,4,4,'#C4A381')+path('M39 86q-4 8-11 8','none','#A1A781',2),true);
art.bream=fish('#C5C5A7',ellipse(76,79,29,31,'#D4D0AF')+path('M70 51l10-18 16 26Z','#B4B99A'));
art.cod=fish('#B0B999',[61,74,88,102].map((x,i)=>circle(x,71+i%2*12,2,'#8F9F81')).join('')+path('M42 91q-3 10-10 10','none','#9BA785',2),true);
art.haddock=fish('#B5C3B0',circle(64,78,5,'#7F9685')+lines('M62 67h48','#889F8C',2),true);
art.herring=fish('#B8C9BC',path('M38 62q30-17 69 0L40 68Z','#96B2AA')+ellipse(43,70,4,4,'#CBD6C4'),true);
art.sardine=fish('#C2CFBB',lines('M48 73h63','#99B8A5',4)+[65,77,89,101].map(x=>circle(x,66,2,'#91AC99')).join(''),true);
art.anchovy=fish('#B7C8B5',path('M32 69q10 16 25 11','none','#879F8B',2)+lines('M58 75h52','#DDE1C4',3),true);
art.mackerel=fish('#A5BCAD',Array.from({length:6},(_,i)=>path(`M${57+i*9} 60l-4 11 6 5`,'none','#7D9D8B',2)).join(''),true);
art['sea-bass']=fish('#C1CBBB',lines('M60 76h50','#97AD97',2)+path('M60 55l4-14 7 11 7-16 7 15 9-11 5 15Z','#A7B79F'),true);
art.moray=path('M19 109Q-2 51 51 73t67 1q12-7 14-28','none','#A8B496',19)+ellipse(138,39,15,12,'#BAC3A4')+[39,54,70,86,103,119].map((x,i)=>circle(x,75+i%2*10,2.5,'#879F82')).join('')+lines('M137 45h15','#809C7E',2)+eye(144,35);
art.lionfish=path('M51 58 36 23l18 7 12 25 6-36 12 37 20-29 3 37 35-6-24 35 11 29-26-19-17 31-12-30-25 25 6-31-29-9Z','#CDBD9A')+fish('#BDAC8E',lines('M57 57l9 39m5-42 9 44m6-42 7 39m6-33 7 28',cream,5));
art.pufferfish=Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return lines(`M${80+Math.cos(a)*32} ${75+Math.sin(a)*30} ${80+Math.cos(a)*47} ${75+Math.sin(a)*45}`,'#B7B78E',3);}).join('')+ellipse(80,75,37,34,'#D2CEA4')+ellipse(80,88,28,17,'#E6DFB8')+path('M43 73 24 60v30l19-10Z','#C5C29A')+ellipse(113,73,7,10,'#BBC29A')+eye(101,63)+[57,71,84,95].map((x,i)=>circle(x,66+i%2*8,2,'#A2AE87')).join('');
art['flying-fish']=fish('#B7CAC1',path('M65 65 26 23q47 9 69 36L75 77Z','#D3DDCD','#A7C0B2',1.5)+path('M72 89 112 120 95 85Z','#CCD9C8','#A7C0B2',1.5),true);
art.nautilus=circle(75,68,41,'#D7CFAD')+path('M77 104q-45-3-35-42 9-33 38-28 29 5 24 32-4 22-23 16-14-5-7-17 5-7 11 1','none','#B1A988',5)+lines('M55 34 58 46M35 62l14 4M47 95l10-10M98 38l-10 10','#B8B18F',4)+path('M103 72q24 1 26 20l-21 7Z','#C3BE9A')+Array.from({length:6},(_,i)=>path(`M116 ${81+i*3}q${18+i*2} ${i*2-5} ${18+i*3} ${18+i*2}`,'none','#B8B994',3)).join('')+eye(115,81);
art['horseshoe-crab']=path('M26 91q-7-69 54-72 61 3 54 72l-27-16q-27 17-54 0Z','#ADB69C')+path('M54 79h52l-6 27H60Z','#9FAC90')+path('M76 102h8l-4 33Z','#9FAC90')+lines('M40 51q40-45 80 0M45 67q35-30 70 0','#C7CFB4',2)+eye(51,52)+eye(109,52);
art.crayfish=Array.from({length:4},(_,i)=>lines(`M66 ${62+i*11} 43 ${66+i*11} 32 ${74+i*11}M94 ${62+i*11} 117 ${66+i*11} 128 ${74+i*11}`,'#AFB297',3)).join('')+path('M65 55Q27 48 27 23m68 32q38-7 38-32','none','#BDC1A2',9)+path('M27 21q-17-12-16 6l10-3m112-3q17-12 16 6l-10-3','none','#BDC1A2',8)+ellipse(80,66,21,31,'#C1C5A5')+path('M65 87h30l-7 29 16 10-24 7-24-7 16-10Z','#B4B99B')+lines('M66 91h28m-25 9h22m-19 9h16M73 39l-8-25m22 25 8-25','#95A98B',2)+eye(73,41)+eye(87,41);
art.sandhopper=path('M31 92Q8 31 75 24q63-1 61 63l-27 29-18-8 22-20q5-42-35-44-40 0-30 42Z','#C9C4A3')+lines('M47 53l-16-5m28-8-7-15m23 13 2-17m13 22 8-17m7 28 16-6M47 67l11 13m-7-25 14 15m-1-24 11 19m4-20 7 20m7-16 3 21m9-13-1 24m9-10-4 23','#A5AE8C',2)+circle(40,83,12,'#C9C4A3')+eye(36,79)+lines('M34 74 14 63m25 8L24 49','#A3AF8B',2);
art.adder=path('M20 110Q3 58 51 72t62 3q16-1 20-28','none','#B5B397',16)+path('M20 103l-2-11 6-3-3-8 8 1 1-7 9 4 2-5 7 8 5-5 8 8 6-5 8 8 7-6 7 5 7-7 6 1 6-9 6 1 2-9 7-3-1-8','none','#8C9B7D',4)+ellipse(137,35,14,16,'#BFC0A0')+eye(143,32);
art['sand-lizard']=reptile('#A4B88F',lines('M57 76h42','#C9C49D',5)+[58,73,88,102].map((x,i)=>circle(x,88+i%2*2,3,'#7E9E77')+circle(x,88+i%2*2,1,'#DBD8B0')).join(''));
art['fire-salamander']=reptile('#778F7C',[54,68,84,99,115].map((x,i)=>ellipse(x,77+i%2*12,7,4,'#DDD19A')).join('')+ellipse(126,72,7,3,'#DDD19A'));

export const animalArtKeys=Object.freeze(Object.keys(art));
export function animalIllustration(key){const drawing=art[key];return drawing?`<svg viewBox="0 0 160 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-animal-art="${key}">${drawing}</svg>`:'';}
