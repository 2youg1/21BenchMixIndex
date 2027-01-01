import {test} from 'node:test';
import assert from 'node:assert/strict';
import {aaScores, readModel, lookupName, parsePages, props, tableScores} from '../scripts/sources.mjs';

function script(part) {
  return '<script>self.__next_f.push(' + JSON.stringify([1,part]) + ')</script>';
}

test('split Next data is decoded without executing page scripts', () => {
  const html = script('6b:["$",null,{"initialMo') + script('dels":[{"name":"A"},"$ref"]}]\n');
  assert.deepEqual(props(html,'initialModels'),[{name:'A'}]);
  assert.throws(()=>props('<div>Error</div>', 'rows'),/No rows/);
});

test('evaluation takes precedence, then the same metric and effort on the board or model page', async () => {
  const model = {id:'model',aaVariant:'Model (max)'};
  const boards = {fc:new Map([[model.aaVariant,.3]]), tb:new Map([['Model (high)',.8]]),
    aa:[{shortName:model.aaVariant,intelligenceIndex:45.4444,scores:{'frontiercode-2-0':.1,'terminalbench-4-1':0}}]};
  const result = await aaScores(model,boards,()=>assert.fail('No page fallback needed'));
  assert.deepEqual(result.values,{fc:.3,tb:0});
  assert.deepEqual(result.sources,{fc:'fc',tb:'aa'});
  boards.aa = [];
  const page = async () => 'Intelligence Index v5.1.1 FrontierCode-AA 2.0 Terminal-Bench 4.1'+
    script('1:'+JSON.stringify({initialModels:[{shortName:'Model (max)',release:{slug:'model'},intelligenceIndex:44,
      frontiercode20:.468989141414141,terminalBench41:.42}]})+'\n');
  const fallback = await aaScores(model,boards,page);
  assert.equal(fallback.values.tb,.42);
  assert.equal(fallback.sources.tb,'https://artificialanalysis.ai/models/model');
  await assert.rejects(aaScores({...model,aaVariant:'Another'},boards,page),/No AA/);
  await assert.rejects(aaScores(model,boards,async()=> (await page()).replace('Terminal-Bench 4.1','Terminal-Bench 4.0')),/benchmark version/);
  await assert.rejects(aaScores(model,boards,async()=> (await page()).replace('5.1.1','5.2')),/source version/);

});

function table(rows) {
  return '<table>'+rows.map(row=>'<tr>'+row.map(t=>'<td><span>'+t+'</span></td>').join('')+'</tr>').join('')+'</table>';
}

test('Cursor/CodeBench heading accepts exactly 4.1, not historical mentions or newer versions', () => {
  const propsPage = (title,key,rows) => title + script('1:'+JSON.stringify({[key]:rows})+'\n');
  const accuracy = table([['Rank','Model','Accuracy'],['1','A','50%']]);
  const pages = {
    fc:propsPage('FrontierCode-AA 2.0 Benchmark','initialModels',[{shortName:'A',score:.4}]),
    tb:propsPage('Terminal-Bench 4.1 Benchmark','initialModels',[{shortName:'A',score:.6}]),
    aa:propsPage('Intelligence Index v5.1.1','initialModels',[{shortName:'A'}]),
    coding:'Coding Agent Index v2.1'+script('1:'+JSON.stringify({rows:[{shortLabel:'A'}],benchmarkRows:[{shortLabel:'A'}]})+'\n'),
    vcb:'Vibe Code Bench v1.1.1'+table([['Rank','Model','Harness','Score'],['1','A','OpenHands','50%']]),
    vcb100:'Vibe Code Bench 1-100 v1.1'+accuracy,
    pb:'ProgramBench'+accuracy,
    fswe:propsPage('34 tasks','entries',[{abs:{mean:[{harness:'proximus',model:'A',overall:50}]}}]),
  };
  const cb = table([['','Model','Score'],['1','A High','50%']]);
  for (const heading of ['<h1>CursorBench 4.1</h1>','<h1 class="type-lg">CodeBench 4.1</h1>',
    '<h1>CodeBench&nbsp;<span>4.1</span></h1>']) {
    assert.equal(parsePages({...pages,cb:heading+cb}).cb.get('A'),.5);
  }
  for (const heading of ['<h1>CodeBench 4.2</h1><h3>CursorBench 4.1</h3>',
    '<h1>CodeBench 4.10</h1>', '<h1>CursorBench 4.1.1</h1>', '<h1>CodeBench 4.1 preview</h1>',
    '<h1>CodeBench 4.1</h1><h1>CodeBench 4.2</h1>',
    '<script>const h = "<h1>CodeBench 4.1</h1>"</script>',
    '<!-- <h1>CursorBench 4.1</h1> -->', '<p>CodeBench 4.1</p>']) {
    assert.throws(()=>parsePages({...pages,cb:heading+cb}),/cb version changed/);
  }
});

test('Cursor takes the best effort and VALS distinguishes releases and harnesses', () => {
  const cb = table([['','Model','Score'],['1','A High','50.1 %'],['2','A Extra High','51 %'],['3','A Low','0 %']]);
  assert.equal(tableScores(cb,'cb').get('A'),.51);
  const model = {name:'DeepSeek V4.1 Flash 1214'};
  const vals = table([['Rank','Model','Harness','Score'],['1',model.name,'Other','95%'],
    ['2','DeepSeek V4.1 Flash 1017','OpenHands','74.64%'],['3',model.name,'OpenHands','72.93%']]);
  assert.equal(tableScores(vals,'vcb').get(lookupName(model,'vcb')),.7293);
  const pb = table([['Rank','Model','Accuracy'],['1','DeepSeek V4.1 Flash','0.50%'],['2','Another','0%']]);
  assert.equal(tableScores(pb,'pb').get(lookupName(model,'pb')),undefined);
  assert.equal(tableScores(pb,'pb').get('Another'),0);
  assert.throws(()=>tableScores(pb.replace('0.50%','105%'),'pb'),/Invalid reading/);
  assert.throws(()=>tableScores('<html>Blocked</html>','pb'),/No results/);
});

test('deprecated exact-effort fixture uses explicit v2.0 field, rejects conflicts, and ignores new composite', async () => {
  const model = {id:'claude-opus-5-5',name:'Claude Opus 5.5',aaVariant:'Claude Opus 5.5 (max)',agent:'Claude Code - Claude Opus 5.5 (max)',fit:{}};
  const boards = {fc:new Map(),tb:new Map(),aa:[],
    ...Object.fromEntries(['cb','vcb100','fswe','vcb','pb'].map(k=>[k,new Map([[k==='cb'?'Opus 5.5':model.name,.5]])])),
    swe:new Map([[model.agent,.6586]])};
  const fixture = (overrides={}) => 'Intelligence Index v5.1.1 FrontierCode-AA 2.0 Terminal-Bench 4.1'+script('1:'+JSON.stringify({
    initialModels:[{shortName:'Claude Opus 5.5 (high)',release:{slug:model.id},frontiercode20:.3592785,terminalBench41:.560606},
    {shortName:model.aaVariant,release:{slug:model.id},frontiercode:.521731,frontiercode20:.468989141414141,
      terminalBench41:.590909090909091,intelligenceIndex:55.1326026904028,...overrides}]
  })+'\n');
  const current = await aaScores(model,boards,async()=>fixture());
  assert.deepEqual(current.values,{fc:.469,tb:.5909});
  const historical = {rows:{[model.id]:{variant:model.aaVariant,value:59.125,source:'aa'}}};
  const row = await readModel(model,boards,async()=>fixture(),historical);
  assert.equal(row.aa,59.125);
  assert.equal(row.metrics.fc,.469);
  assert.equal(row.sources.aa,'aa');
  await assert.rejects(readModel({...model,aaVariant:'Claude Opus 5.5 (high)'},boards,async()=>fixture(),historical),/No approved historical/);
  await assert.rejects(aaScores(model,boards,async()=>fixture({frontierCode20:.9})),/Ambiguous reading/);
  await assert.rejects(aaScores(model,boards,async()=>fixture({frontiercode20:null})),/No AA fc/);
  await assert.rejects(aaScores(model,boards,async()=>fixture({release:{slug:'claude-opus-5-6'}})),/Unexpected AA release/);
  assert.equal((await aaScores(model,boards,async()=>fixture({frontiercode20:null,frontierCode20:0}))).values.fc,0);
});

test('CursorBench 4.1 Gemini labels are four reviewed mappings, not a generic generation alias', () => {
  for (const [name, expected] of [['Gemini 4 Neon','Gemini Neon'],['Gemini 4 Carbon','Gemini Carbon'],
    ['Gemini 4 Hydrogen','Gemini Hydrogen'],['Gemini 4 Argon','Gemini Argon']]) {
    assert.equal(lookupName({name},'cb'),expected);
  }
  assert.equal(lookupName({name:'Gemini 5 Neon'},'cb'),'Gemini 5 Neon');
});

test('reviewed Cursor alias accepts historical spelling but rejects conflicting measured scores', async () => {
  const model = {id:'gemini-4-neon',name:'Gemini 4 Neon',aaVariant:'Gemini 4 Neon (xhigh)',agent:'agent',fit:{}};
  const boards = {fc:new Map([[model.aaVariant,.4]]),tb:new Map([[model.aaVariant,.6]]),aa:[],cb:new Map(),
    ...Object.fromEntries(['vcb100','fswe','vcb','pb'].map(k=>[k,new Map([[model.name,.5]])])),
    swe:new Map([[model.agent,.6]])};
  const historic = {rows:{[model.id]:{variant:model.aaVariant,value:61.5,source:'aa'}}};
  const fail = ()=>assert.fail('No model page required');
  boards.cb.set('Gemini 4 Neon',.654);
  assert.equal((await readModel(model,boards,fail,historic)).metrics.cb,.654);
  boards.cb.set('Gemini Neon',.654);
  assert.equal((await readModel(model,boards,fail,historic)).metrics.cb,.654);
  boards.cb.set('Gemini Neon',.66);
  await assert.rejects(readModel(model,boards,fail,historic),/Ambiguous CursorBench aliases/);
});
