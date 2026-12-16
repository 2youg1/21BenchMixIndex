import {test} from 'node:test';
import assert from 'node:assert/strict';
import {aaScores, lookupName, props, tableScores} from '../scripts/sources.mjs';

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
  assert.deepEqual(result.values,{fc:.3,tb:0,aa:45.444});
  assert.deepEqual(result.sources,{fc:'fc',tb:'aa',aa:'aa'});
  boards.aa = [];
  const page = async () => 'Intelligence Index v5.0.2'+script('1:{"initialModels":[{"shortName":"Model (max)","intelligenceIndex":44,"terminalBench41":0.42}]}\n');
  const fallback = await aaScores(model,boards,page);
  assert.equal(fallback.values.tb,.42);
  assert.equal(fallback.sources.tb,'https://artificialanalysis.ai/models/model');
  await assert.rejects(aaScores({...model,aaVariant:'Another'},boards,page),/No AA/);
});

function table(rows) {
  return '<table>'+rows.map(row=>'<tr>'+row.map(t=>'<td><span>'+t+'</span></td>').join('')+'</tr>').join('')+'</table>';
}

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
