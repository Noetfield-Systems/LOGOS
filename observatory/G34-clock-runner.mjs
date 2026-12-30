#!/usr/bin/env node
/**
 * Neutral-cue runner for G34-A.
 * Does not print future scheduled times or disclose the target value.
 * A clock attempt is timestamped when the operator submits the display value.
 */
import { createInterface } from 'node:readline/promises';
import { appendAttempt, loadAndVerifyAttempts, validateAttemptRecords, validateSchedule, verifySealedStudy } from './G34-clock-study.mjs';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, relative, sep, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

function privatePath(path, label, root) {
  const full=resolve(path), rel=relative(resolve(root),full);
  if(rel==='' || (!rel.startsWith('..'+sep) && rel!=='..' && !isAbsolute(rel))) {
    throw new Error(label+' must remain outside the Git checkout.');
  }
  return full;
}

const NEUTRAL_NOTIFICATION_TITLE = 'LOGOS G34 research';
const NEUTRAL_NOTIFICATION_BODY = 'A scheduled clock observation is due. Check your selected clock, then enter the exact displayed value in the open G34 terminal.';

function appleScriptString(value) {
  return '"' + value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ') + '"';
}
export function sendNativeCue(platform = process.platform, notify = execFileSync) {
  try {
    if (platform === 'darwin') {
      const script = 'display notification ' + appleScriptString(NEUTRAL_NOTIFICATION_BODY) +
        ' with title ' + appleScriptString(NEUTRAL_NOTIFICATION_TITLE);
      notify('osascript', ['-e', script], { stdio: 'ignore', timeout: 5000 });
      return { sent: true, platform, method: 'osascript' };
    }
    if (platform === 'win32') {
      const ps = [
        'Add-Type -AssemblyName System.Windows.Forms',
        '$title = ' + JSON.stringify(NEUTRAL_NOTIFICATION_TITLE),
        '$body = ' + JSON.stringify(NEUTRAL_NOTIFICATION_BODY),
        '[void][System.Windows.Forms.MessageBox]::Show($body,$title,[System.Windows.Forms.MessageBoxButtons]::OK,[System.Windows.Forms.MessageBoxIcon]::Information)'
      ].join('; ');
      const encoded = Buffer.from(ps, 'utf16le').toString('base64');
      notify('powershell.exe', ['-NoLogo', '-NoProfile', '-NonInteractive', '-STA', '-EncodedCommand', encoded],
        { stdio: 'ignore', timeout: 60000 });
      return { sent: true, platform, method: 'windows-message-box' };
    }
    if (platform === 'linux') {
      notify('notify-send', ['--app-name=LOGOS G34', '--urgency=normal', NEUTRAL_NOTIFICATION_TITLE, NEUTRAL_NOTIFICATION_BODY],
        { stdio: 'ignore', timeout: 5000 });
      return { sent: true, platform, method: 'notify-send' };
    }
    return { sent: false, platform, reason: 'unsupported platform; terminal cue remains available' };
  } catch (error) {
    return {
      sent: false,
      platform,
      reason: 'native notification unavailable; terminal cue remains available',
      error: error?.code ?? error?.message ?? 'notification command failed'
    };
  }
}
function delay(ms) { return new Promise(resolvePromise=>setTimeout(resolvePromise,Math.max(0,Math.min(ms,60000)))); }

export async function runClockSchedule(schedulePath,manifestPath,logPath,io={}) {
  const root=io.repositoryRoot??process.cwd();
  const scheduleFile=privatePath(schedulePath,'Private G34 schedule',root);
  const manifestFile=privatePath(manifestPath,'Private G34 manifest',root);
  const logFile=privatePath(logPath,'Private G34 attempt log',root);
  const schedule=JSON.parse(readFileSync(scheduleFile,'utf8'));
  validateSchedule(schedule);
  verifySealedStudy(manifestFile,schedule,root);
  const ask=io.ask;
  if(!ask && !io.input && !process.stdin.isTTY) throw new Error('G34 neutral-cue runner requires an interactive terminal.');
  const input=io.input??process.stdin, output=io.output??process.stdout;
  const now=io.now??(()=>Date.now());
  const wait=io.wait??delay;
  const notify=io.notify??(()=>sendNativeCue());
  const existing=existsSync(logFile)?loadAndVerifyAttempts(logFile):{rows:[]};
  validateAttemptRecords(schedule,existing.rows,false);
  const ids=new Set(existing.rows.map(row=>row.attempt_id));
  const rl=ask?null:createInterface({input,output});
  let observed=0,missed=0,already=0,notificationsSent=0,notificationsUnavailable=0;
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
      const notification=notify();
      if(notification?.sent) notificationsSent+=1;
      else notificationsUnavailable+=1;
      output.write('\u0007\nG34 check now. Look at your selected clock and enter the exact displayed time as shown. Do not inspect the private schedule.\n');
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
  const summary={study_id:schedule.study_id,attempts_total:schedule.attempts.length,already_recorded:already,observed_this_run:observed,missed_this_run:missed,native_notifications_sent:notificationsSent,native_notifications_unavailable:notificationsUnavailable,remaining:schedule.attempts.length-ids.size};
  output.write(JSON.stringify(summary,null,2)+'\n');
  return summary;
}
async function main() {
  const [schedulePath,manifestPath,logPath,...extra]=process.argv.slice(2);
  if(!schedulePath || !manifestPath || !logPath || extra.length) {
    throw new Error('Usage: node observatory/G34-clock-runner.mjs <private-schedule.json> <private-manifest.json> <private-attempts.jsonl>');
  }
  await runClockSchedule(schedulePath,manifestPath,logPath);
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  try{await main();}catch(error){process.stderr.write(error.message+'\n');process.exitCode=1;}
}
