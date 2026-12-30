#!/usr/bin/env node
/**
 * Neutral-cue runner for G34-A.
 * Does not print future scheduled times or disclose the target value.
 * A clock attempt is timestamped when the operator submits the display value.
 */
import { createInterface } from 'node:readline/promises';
import { loadAndVerifyAttempts, validateAttemptRecords } from './G34-clock-study.mjs';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, relative, sep, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { appendAttempt, validateSchedule } from './G34-clock-study.mjs';

function privatePath(path, label, root) {
  const full=resolve(path), rel=relative(resolve(root),full);
  if(rel==='' || (!rel.startsWith('..'+sep) && rel!=='..' && !isAbsolute(rel))) {
    throw new Error(label+' must remain outside the Git checkout.');
  }
  return full;
}
function delay(ms) { return new Promise(resolvePromise=>setTimeout(resolvePromise,Math.max(0,Math.min(ms,60000)))); }

export async function runClockSchedule(schedulePath,logPath,io={}) {
  const root=process.cwd();
  const scheduleFile=privatePath(schedulePath,'Private G34 schedule',root);
  const logFile=privatePath(logPath,'Private G34 attempt log',root);
  const schedule=JSON.parse(readFileSync(scheduleFile,'utf8'));
  validateSchedule(schedule);
  if(!ask && !io.input && !process.stdin.isTTY) throw new Error('G34 neutral-cue runner requires an interactive terminal.');
  const input=io.input??process.stdin, output=io.output??process.stdout;
  const now=io.now??(()=>Date.now());
  const wait=io.wait??delay;
  const ask=io.ask;
  const existing=existsSync(logFile)?loadAndVerifyAttempts(logFile):{rows:[]};
  validateAttemptRecords(schedule,existing.rows,false);
  const ids=new Set(existing.rows.map(row=>row.attempt_id));
  const rl=ask?null:createInterface({input,output});
  let observed=0,missed=0,already=0;
  try {
    for(const attempt of schedule.attempts) {
      if(ids.has(attempt.attempt_id)) { already+=1; continue; }
      const planned=Date.parse(attempt.planned_at);
      const current=now();
      const maxDelay=schedule.sampling.max_delay_seconds*1000;
      if(current>planned+maxDelay) {
        appendAttempt(scheduleFile,logFile,attempt.attempt_id,{
          status:'missed',
          missed_reason:'Runner was offline or resumed after the registered minute window.',
          recorded_at:new Date(current).toISOString()
        },root);
        missed+=1; ids.add(attempt.attempt_id);
        continue;
      }
      while(now()<planned) await wait(planned-now());
      const cueAt=now();
      if(cueAt>planned+maxDelay) {
        appendAttempt(scheduleFile,logFile,attempt.attempt_id,{
          status:'missed',
          missed_reason:'Runner resumed after the registered minute window.',
          recorded_at:new Date(cueAt).toISOString()
        },root);
        missed+=1; ids.add(attempt.attempt_id);
        continue;
      }
      output.write('\u0007\nG34 check now. Look at your selected clock and enter only the displayed time (for example 1:11 or 11:11). Do not inspect the private schedule.\n');
      let answer='';
      try {
        answer=(ask?await ask():await rl.question('Displayed time, or MISSED:reason: ')).trim();
      } catch {
        answer='MISSED:No response was captured.';
      }
      const actualAt=new Date(now()).toISOString();
      if(answer.toUpperCase().startsWith('MISSED:')) {
        appendAttempt(scheduleFile,logFile,attempt.attempt_id,{
          status:'missed',
          missed_reason:answer.slice(7).trim()||'No reason supplied.',
          recorded_at:actualAt
        },root);
        missed+=1; ids.add(attempt.attempt_id);
        continue;
      }
      try {
        appendAttempt(scheduleFile,logFile,attempt.attempt_id,{
          status:'observed',
          actual_at:actualAt,
          observed_value:answer,
          recorded_at:new Date(now()).toISOString()
        },root);
        observed+=1; ids.add(attempt.attempt_id);
      } catch {
        appendAttempt(scheduleFile,logFile,attempt.attempt_id,{
          status:'missed',
          missed_reason:'Entry was invalid, late, or inconsistent with the registered local display.',
          recorded_at:new Date(now()).toISOString()
        },root);
        missed+=1; ids.add(attempt.attempt_id);
      }
    }
  } finally {
    if(rl) rl.close();
  }
  const summary={study_id:schedule.study_id,attempts_total:schedule.attempts.length,already_recorded:already,observed_this_run:observed,missed_this_run:missed,remaining:schedule.attempts.length-ids.size};
  output.write(JSON.stringify(summary,null,2)+'\n');
  return summary;
}
async function main() {
  const [schedulePath,logPath,...extra]=process.argv.slice(2);
  if(!schedulePath || !logPath || extra.length) {
    throw new Error('Usage: node observatory/G34-clock-runner.mjs <private-schedule.json> <private-attempts.jsonl>');
  }
  await runClockSchedule(schedulePath,logPath);
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  try{await main();}catch(error){process.stderr.write(error.message+'\n');process.exitCode=1;}
}
