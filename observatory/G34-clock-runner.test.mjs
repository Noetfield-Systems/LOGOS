import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  buildSchedule, displayValueAt, loadAndVerifyAttempts, prepareStudy, sealStudy
} from './G34-clock-study.mjs';
import { runClockSchedule, sendNativeCue } from './G34-clock-runner.mjs';

function git(root,args) {
  return execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:'pipe'}).trim();
}
function setupRepo(root) {
  mkdirSync(root,{recursive:true});
  git(root,['init']);
  git(root,['config','user.name','G34 runner test']);
  git(root,['config','user.email','g34-runner@example.invalid']);
}
function writeJson(path,value){writeFileSync(path,JSON.stringify(value,null,2)+'\n');}
function makeStudy(root,privateDir,studyId,seedHex) {
  const config={
    study_id:studyId,
    start_at:'2035-04-01T00:00:00.000Z',
    end_at:'2035-04-02T00:00:00.000Z',
    time_zone:'America/Vancouver',
    display_format:'12h',
    checks:1,
    max_delay_seconds:30
  };
  const schedule=buildSchedule(config,{seedHex,generatedAt:'2026-12-30T00:00:00.000Z'});
  const schedulePath=join(privateDir,studyId+'-schedule.json');
  const manifestPath=join(privateDir,studyId+'-manifest.json');
  writeJson(schedulePath,schedule);
  prepareStudy(schedulePath,manifestPath,root);
  git(root,['add','observatory/preregistration-receipts/G34-'+studyId+'.json']);
  git(root,['-c','user.name=G34 runner test','-c','user.email=g34-runner@example.invalid',
    'commit','-m','Register '+studyId]);
  const sha=git(root,['rev-parse','HEAD']);
  sealStudy(manifestPath,sha,root);
  return {schedule,schedulePath,manifestPath};
}

const root=mkdtempSync(join(tmpdir(),'g34-runner-test-'));
const repo=join(root,'repo');
const privateDir=join(root,'private');
mkdirSync(privateDir,{recursive:true});
setupRepo(repo);
try{
  const study=makeStudy(repo,privateDir,'g34-runner-observed','c'.repeat(64));
  const logPath=join(privateDir,'observed-attempts.jsonl');
  const planned=Date.parse(study.schedule.attempts[0].planned_at);
  const value=displayValueAt(study.schedule.attempts[0].planned_at,study.schedule.time_zone,study.schedule.display_format);
  const outputText=[];
  const cueCalls=[];
  const summary=await runClockSchedule(study.schedulePath,study.manifestPath,logPath,{
    repositoryRoot:repo,
    ask:async()=>value,
    now:()=>planned,
    wait:async()=>{},
    notify:()=>{cueCalls.push('notify');return {sent:true,platform:'test',method:'mock-native'};},
    output:{write:value=>{outputText.push(String(value));}}
  });
  assert.equal(summary.observed_this_run,1);
  assert.equal(summary.missed_this_run,0);
  assert.equal(summary.native_notifications_sent,1);
  assert.deepEqual(cueCalls,['notify']);
  assert.equal(summary.remaining,0);
  assert.ok(existsSync(logPath));
  const log=loadAndVerifyAttempts(logPath);
  assert.equal(log.rows.length,1);
  assert.equal(log.rows[0].status,'observed');
  assert.equal(log.rows[0].observed_value,value);
  assert.ok(!outputText.join('').includes(study.schedule.attempts[0].planned_at),
    'neutral cue output must not reveal planned future sample time');
  const replay=await runClockSchedule(study.schedulePath,study.manifestPath,logPath,{
    repositoryRoot:repo,
    ask:async()=>{throw new Error('must not prompt twice');},
    now:()=>planned,
    wait:async()=>{},
    output:{write:()=>{}}
  });
  assert.equal(replay.already_recorded,1);
  assert.equal(replay.observed_this_run,0);

  const missedStudy=makeStudy(repo,privateDir,'g34-runner-missed','d'.repeat(64));
  const missedLogPath=join(privateDir,'missed-attempts.jsonl');
  const late=Date.parse(missedStudy.schedule.attempts[0].planned_at)+31000;
  const missed=await runClockSchedule(missedStudy.schedulePath,missedStudy.manifestPath,missedLogPath,{
    repositoryRoot:repo,
    ask:async()=>{throw new Error('missed attempt should not prompt');},
    now:()=>late,
    wait:async()=>{},
    output:{write:()=>{}}
  });
  assert.equal(missed.missed_this_run,1);
  assert.equal(loadAndVerifyAttempts(missedLogPath).rows[0].status,'missed');

  const simulatedCommands=[];
  const darwinCue=sendNativeCue('darwin',(command,args)=>{simulatedCommands.push({command,args});return {};});
  assert.equal(darwinCue.sent,true);
  assert.equal(simulatedCommands[0].command,'osascript');
  const appleScript=simulatedCommands[0].args.join(' ');
  assert.ok(appleScript.includes('LOGOS G34 research'));
  assert.ok(!appleScript.includes('11:11') && !appleScript.includes('1111') && !appleScript.includes('111'));
  const windowsCue=sendNativeCue('win32',(command,args)=>{simulatedCommands.push({command,args});return {};});
  assert.equal(windowsCue.sent,true);
  assert.equal(simulatedCommands[1].command,'powershell.exe');
  assert.ok(simulatedCommands[1].args.includes('-STA'));
  assert.ok(simulatedCommands[1].args.includes('-EncodedCommand'));
  const windowsScript=Buffer.from(simulatedCommands[1].args.at(-1),'base64').toString('utf16le');
  assert.ok(windowsScript.includes('LOGOS G34 research'));
  assert.ok(!windowsScript.includes('11:11') && !windowsScript.includes('1111') && !windowsScript.includes('111'));
  const linuxCue=sendNativeCue('linux',(command,args)=>{simulatedCommands.push({command,args});return {};});
  assert.equal(linuxCue.sent,true);
  assert.equal(simulatedCommands[2].command,'notify-send');
  const allNativePayloads=JSON.stringify(simulatedCommands);
  assert.ok(!allNativePayloads.includes('11:11') && !allNativePayloads.includes('111'));
  const unsupported=sendNativeCue('android',()=>{throw new Error('must not call');});
  assert.equal(unsupported.sent,false);
  const unavailable=sendNativeCue('linux',()=>{const error=new Error('not installed');error.code='ENOENT';throw error;});
  assert.equal(unavailable.sent,false);
  assert.equal(unavailable.error,'ENOENT');

  const fallbackStudy=makeStudy(repo,privateDir,'g34-runner-notify-fallback','f'.repeat(64));
  const fallbackLogPath=join(privateDir,'fallback-attempts.jsonl');
  const fallbackPlanned=Date.parse(fallbackStudy.schedule.attempts[0].planned_at);
  const fallbackValue=displayValueAt(fallbackStudy.schedule.attempts[0].planned_at,
    fallbackStudy.schedule.time_zone,fallbackStudy.schedule.display_format);
  const fallbackOutput=[];
  const fallback=await runClockSchedule(fallbackStudy.schedulePath,fallbackStudy.manifestPath,fallbackLogPath,{
    repositoryRoot:repo,
    ask:async()=>fallbackValue,
    now:()=>fallbackPlanned,
    wait:async()=>{},
    notify:()=>({sent:false,reason:'simulated notification daemon missing'}),
    output:{write:value=>fallbackOutput.push(String(value))}
  });
  assert.equal(fallback.native_notifications_sent,0);
  assert.equal(fallback.native_notifications_unavailable,1);
  assert.equal(fallback.observed_this_run,1);
  assert.ok(fallbackOutput.join('').includes('\u0007'));


  await assert.rejects(runClockSchedule(study.schedulePath,join(privateDir,'bad-manifest.json'),logPath,{
    repositoryRoot:repo,ask:async()=>'',now:()=>planned,wait:async()=>{},output:{write:()=>{}}
  }),/G34 manifest not found/);
}finally{
  rmSync(root,{recursive:true,force:true});
}
console.log('PASS G34 neutral clock runner: sealed preregistration, native cue adapters, target secrecy, observed/missed capture and replay idempotency');
