import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {calendarSequences,clockReadings} from '../dist/data/time-learning.js';
import {CALENDAR_MODES,CLOCK_LEVELS,calendarWords,timeQuestion,clockReading,clockDigital,clockMarkup,clockPhraseParts} from '../dist/time-learning.js';
import {getWord,LANGUAGES,label} from '../dist/vocabulary.js';
import {validateTimeLearning} from '../db/time-learning.mjs';
import {renderPractice} from '../dist/views.js';
import {practiceDefaults,freePracticePage} from '../dist/activities.js';
import {t} from '../dist/i18n.js';
import {esc} from '../dist/ui-utils.js';

test('Reviewed calendar/clock data matches its generated snapshot and preserves every linked phrase surface',async()=>{
  const authored=JSON.parse(await readFile(new URL('../data/time-learning.json',import.meta.url),'utf8'));
  assert.ok(authored.source.license);validateTimeLearning(authored);
  assert.deepEqual(calendarSequences,authored.calendarSequences);assert.deepEqual(clockReadings,authored.clockReadings);
  assert.deepEqual(calendarWords('weekdays').map(w=>w.id),calendarSequences.weekdays);assert.equal(calendarWords('months').length,12);
  for(const reading of clockReadings)for(const lang of Object.keys(LANGUAGES)){
    const parts=clockPhraseParts(reading,lang);assert.equal(parts.map(part=>part.text).join(''),reading.translations[lang].text);
    for(const part of parts.filter(part=>part.wordId))assert.ok(getWord(part.wordId));
  }
  for(const change of [data=>data.calendarSequences.weekdays.pop(),data=>data.calendarSequences.months[0]='noun.missing',data=>data.clockReadings.pop(),data=>data.clockReadings[0].minute=60,data=>delete data.clockReadings[0].translations.es,data=>data.clockReadings[0].translations.en.links[0].wordId='noun.missing',data=>data.clockReadings[0].translations.en.links[0].end=100]){const data=structuredClone(authored);change(data);assert.throws(()=>validateTimeLearning(data));}
});
test('Calendar rounds cover every weekday/month, wrap both boundaries, and keep unique concept-based choices',()=>{
  for(const type of ['weekdays','months'])for(const mode of CALENDAR_MODES)for(const lang of Object.keys(LANGUAGES)){
    const ids=calendarSequences[type],answers=new Set();
    for(let index=0;index<ids.length;index++){
      const q=timeQuestion(type,{lang,calendarMode:mode,index,seed:17}),pos=ids.indexOf(q.anchorId);
      assert.equal(q.answer,ids[(pos+(mode==='before'?-1:mode==='after'?1:0)+ids.length)%ids.length]);
      assert.equal(q.sequence.filter(id=>id===null).length,1);assert.equal(new Set(q.options.map(w=>w.id)).size,3);assert.equal(new Set(q.options.map(w=>label(w,lang))).size,3);assert.ok(q.options.some(w=>w.id===q.answer));answers.add(q.answer);
      assert.deepEqual(q,timeQuestion(type,{lang,calendarMode:mode,index,seed:17}));
    }
    assert.equal(answers.size,ids.length);
  }
  assert.deepEqual(calendarSequences.weekdays.slice(-1),['noun.sunday']);assert.equal(calendarSequences.months[0],'noun.january');
  assert.equal(timeQuestion('months',{calendarMode:'bad'}).mode,'after');assert.throws(()=>timeQuestion('unknown'));assert.throws(()=>timeQuestion('clock',{lang:'constructor'}));
});
test('Clock difficulty covers complete twelve-hour cycles and produces three unambiguous answers',()=>{
  for(const [level,count,minutes] of [['hours',12,[0]],['halves',24,[0,30]],['quarters',48,[0,15,30,45]]]){
    const seen=new Set();
    for(let index=0;index<count;index++){
      const q=timeQuestion('clock',{clockLevel:level,index,seed:9});seen.add(q.answer);assert.ok(minutes.includes(q.reading.minute));assert.equal(new Set(q.options.map(r=>r.id)).size,3);assert.ok(q.options.some(r=>r.id===q.answer));
      for(const lang of Object.keys(LANGUAGES)){assert.equal(timeQuestion('clock',{clockLevel:level,index,seed:9,lang}).answer,q.answer);assert.equal(new Set(q.options.map(r=>r.translations[lang].text)).size,3);}
    }
    assert.equal(seen.size,count);
  }
  assert.equal(timeQuestion('clock',{clockLevel:'bad'}).level,'hours');assert.equal(clockReading(0,0),undefined);assert.equal(clockReading(12,60),undefined);
});
test('Clock language handles German half-hours, next-hour quarters, and feminine/singular forms with correct base-word links',()=>{
  assert.equal(clockReading(8,30).translations.de.text,'halb neun');assert.equal(clockReading(12,30).translations.de.text,'halb eins');
  assert.equal(clockReading(1,0).translations.fr.text,'une heure');assert.equal(clockReading(2,0).translations.fr.text,'deux heures');
  assert.equal(clockReading(12,45).translations.it.text,'l’una meno un quarto');assert.equal(clockReading(12,45).translations.es.text,'la una menos cuarto');assert.equal(clockReading(12,45).translations.en.text,'quarter to one');
  for(const lang of Object.keys(LANGUAGES))assert.ok(clockPhraseParts(clockReading(12,45),lang).some(part=>part.wordId==='numeral.one'));
  assert.equal(clockPhraseParts(clockReading(1,15),'it').some(part=>part.text==='un'&&part.wordId),false);
  assert.equal(clockDigital(clockReading(12,0)),'12:00');assert.equal(clockDigital(clockReading(1,15)),'1:15');
});
test('Analog hands advance through the hour and the accessible description cannot inject SVG markup',()=>{
  const html=clockMarkup(3,30,{label:'Hour hand <between> "3" and 4'});
  assert.match(html,/clock-hour-hand[^>]*rotate\(105 140 140\)/);assert.match(html,/clock-minute-hand[^>]*rotate\(180 140 140\)/);assert.match(html,/role="img" aria-label="Hour hand &lt;between&gt; &quot;3&quot; and 4"/);
  assert.match(clockMarkup(12,0),/rotate\(0 140 140\)/);assert.equal(clockMarkup(NaN,30),'');assert.equal(clockMarkup(3,10),'');assert.equal(/NaN|undefined|<script|href=/.test(html),false);
});
test('Calendar/clock tasks, learning guides, and solved translations render in all UI/content language pairs',()=>{
  for(const uiLocale of Object.keys(LANGUAGES))for(const lang of Object.keys(LANGUAGES))for(const type of ['weekdays','months','clock']){
    const page=freePracticePage(lang),store={state:{uiLocale},page,book:{customWords:[]}},practice={...practiceDefaults(page),type,independent:true,calendarMode:'missing',clockLevel:'quarters'},q=timeQuestion(type,{...practice});
    const before=renderPractice(store,practice,q);assert.ok(before.includes(t(lang,type==='clock'?'clockPrompt':type+'missingPrompt')));assert.match(before,/<details class="time-learning-guide">/);assert.equal((before.match(/data-action="answer-practice"/g)||[]).length,3);assert.equal(before.includes('time-discovery'),false);
    const after=renderPractice(store,{...practice,solved:true,feedback:'correct'},q);assert.match(after,/time-discovery/);assert.match(after,/aria-live="polite"/);
    for(const code of Object.keys(LANGUAGES))assert.ok(type==='clock'?after.includes(`lang="${code}"`):after.includes(esc(label(getWord(q.answer),code))));
    if(type==='clock'){assert.match(after,/class="time-word-link"/);assert.ok(after.includes(t(lang,'clockWordLinksHint')));}else for(const id of calendarSequences[type])assert.ok(before.includes(`data-word-id="${id}"`));
  }
});
