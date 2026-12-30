import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  buildSchedule, displayValueAt, loadAndVerifyAttempts
} from './G34-clock-study.mjs';
import { runClockSchedule } from './G34-clock-runner.mjs';

function writeJson(path,value){writeFileSync(path,JSON.stringify(value,null,2)+'\n');}
const root=mkdtempSync(join(tmpdir(),'g34-runner-test-'));
const privateDir=join(root,'private');
mkdirSync(privateDir,{recursive:true});
try{
  const config={
    study_id:'g34-runner-observed',
    start_at:'2035-04-01T00:00:00.000Z',
    end_at:'2035-04-02T00:00:00.000Z',
    time_zone:'America/Vancouver',
    display_format:'12h',
    checks:1,
    max_delay_seconds:30
  };
  const schedule=buildSchedule(config,{seedHex:'c'.repeat(64),generatedAt:'2026-12-30T00:00:00.000Z'});
  const schedulePath=join(privateDir,'schedule.json');
  const logPath=join(privateDir,'attempts.jsonl');
  writeJson(schedulePath,schedule);
  const planned=Date.parse(schedule.attempts[0].planned_at);
  const value=displayValueAt(schedule.attempts[0].planned_at,schedule.time_zone,schedule.display_format);
  const outputText=[];
  const summary=await runClockSchedule(schedulePath,logPath,{
    ask:async()=>value,
    now:()=>planned,
    wait:async()=>{},
    output:{write:value=>{outputText.push(String(value));}}
  });
  assert.equal(summary.observed_this_run,1);
  assert.equal(summary.missed_this_run,0);
  assert.equal(summary.remaining,0);
  assert.ok(existsSync(logPath));
  const log=loadAndVerifyAttempts(logPath);
  assert.equal(log.rows.length,1);
  assert.equal(log.rows[0].status,'observed');
  assert.equal(log.rows[0].observed_value,value);
  assert.ok(!outputText.join('').includes(schedule.attempts[0].planned_at),
    'neutral cue output must not reveal planned future sample time');
  const replay=await runClockSchedule(schedulePath,logPath,{
    ask:async()=>{throw new Error('must not prompt twice');},
    now:()=>planned,
    wait:async()=>{},
    output:{write:()=>{}}
  });
  assert.equal(replay.already_recorded,1);
  assert.equal(replay.observed_this_run,0);

  const missedConfig={...config,study_id:'g34-runner-missed'};
  const missedSchedule=buildSchedule(missedConfig,{seedHex:'d'.repeat(64),generatedAt:'2026-12-30T00:00:00.000Z'});
  const missedSchedulePath=join(privateDir,'missed-schedule.json');
  const missedLogPath=join(privateDir,'missed-attempts.jsonl');
  writeJson(missedSchedulePath,missedSchedule);
  const late=Date.parse(missedSchedule.attempts[0].planned_at)+31000;
  const missed=await runClockSchedule(missedSchedulePath,missedLogPath,{
    ask:async()=>{throw new Error('missed attempt should not prompt');},
    now:()=>late,
    wait:async()=>{},
    output:{write:()=>{}}
  });
  assert.equal(missed.missed_this_run,1);
  assert.equal(loadAndVerifyAttempts(missedLogPath).rows[0].status,'missed');
}finally{
  rmSync(root,{recursive:true,force:true});
}
console.log('PASS G34 neutral clock runner: no schedule leakage, observed capture, missed-attempt recording and replay idempotency');
