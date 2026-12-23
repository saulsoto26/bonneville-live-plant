/**
 * Bonneville Energy Center · workshop summary mailer
 * Google Apps Script web app. Receives a participant's results from the game page,
 * emails them a summary (with the VisualK team in copy) and logs the contact in a Google Sheet.
 *
 * Deploy: Extensions/Apps Script > paste this file > Deploy > New deployment > Web app
 *         Execute as: Me · Who has access: Anyone > copy the /exec URL into MAIL_URL in index.html
 */
const VK_EMAIL = 'saul.soto@visualk.com';
const BOOKING_URL = '';   // optional: booking page (Microsoft Bookings, Calendly…). Empty = no calendar button.
const LOGO_URL = 'https://saulsoto26.github.io/bonneville-live-plant/logo.png';
const DAILY_LIMIT = 300;  // emails per day, to stay inside Google quotas and limit abuse

const STRAT = {CBM: 'Condition-based', TB: 'Time-based PM', FF: 'Failure-finding test', RTF: 'Run to failure', RD: 'Redesign'};
const ROLES = {re: 'Reliability Engineer', te: 'Technician', op: 'Operator', pl: 'Planner', su: 'Maintenance Supervisor', ad: 'Crew Advisor'};
const ASSETS = {A: 'GT-1 · Gas turbine 1', B: 'BFP-1A · HP boiler feed pump', C: 'HRSG-1 · Heat recovery steam generator 1', D: 'GSU-2 · Generator step-up transformer 2'};
const ROLE_LESSON = {
  re: 'As Reliability Engineer you turned field evidence into a number. A risk score is only as good as the failure history and field knowledge behind it.',
  te: 'As Technician you held the field truth. The engineer could not score the risk, and the planner could not reach readiness, without what you know.',
  op: 'As Operator you were the first line of detection. A clear work request with the right priority turns a surprise into planned work.',
  pl: 'As Planner you made work ready before it reached the schedule. Readiness at 85% beats a perfect plan that arrives late.',
  su: 'As Maintenance Supervisor you matched work to real capacity. A schedule built on ready work and true hours is one the crew can actually keep.',
  ad: 'As Crew Advisor you saw the whole chain at once: every decision in one role becomes the input of the next.'
};

function doGet() { return out({ok: true, service: 'Bonneville summary mailer'}); }

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    const email = String(d.email || '').trim().slice(0, 120);
    if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(email)) return out({ok: false, error: 'email'});
    if (d.consent !== true) return out({ok: false, error: 'consent'});
    if (!ROLES[d.role] || !ASSETS[d.crew]) return out({ok: false, error: 'data'});

    // one email per address every 10 minutes, and a daily ceiling
    const cache = CacheService.getScriptCache(), key = 'm:' + email.toLowerCase();
    if (cache.get(key)) return out({ok: true, repeat: true});
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    const props = PropertiesService.getScriptProperties(), day = 'n:' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd');
    const n = Number(props.getProperty(day) || 0);
    if (n >= DAILY_LIMIT) { lock.releaseLock(); return out({ok: false, error: 'limit'}); }
    props.setProperty(day, String(n + 1)); lock.releaseLock();
    cache.put(key, '1', 600);

    const v = clean(d, email);
    MailApp.sendEmail({to: email, cc: VK_EMAIL, replyTo: VK_EMAIL, name: 'VisualK · POWERGEN 2027',
      subject: 'Your Risk-Driven Reliability summary · Bonneville Energy Center', body: plain(v), htmlBody: html(v)});
    log(v);
    return out({ok: true});
  } catch (err) {
    return out({ok: false, error: 'server'});
  }
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
function num(x, lo, hi) { x = Number(x); return isFinite(x) ? Math.max(lo, Math.min(hi, x)) : null; }
function txt(s, n) { return String(s == null ? '' : s).replace(/[\r\n\t]+/g, ' ').replace(/https?:\/\/\S+/gi, '').trim().slice(0, n); }

function clean(d, email) {
  return {
    email: email, name: txt(d.name, 40) || 'there', company: txt(d.company, 80),
    role: d.role, crew: d.crew, game: txt(d.game, 12),
    score: num(d.score, 0, 100), rank: num(d.rank, 1, 4), crews: num(d.crews, 1, 4), stages: num(d.stages, 0, 5),
    rpn: num(d.rpn, 0, 25), ref: num(d.ref, 0, 25), cover: num(d.cover, 0, 100), ready: num(d.ready, 0, 100), comp: num(d.comp, 0, 100), lost: num(d.lost, 0, 1e7),
    weekRun: d.weekRun === true,
    strat: (Array.isArray(d.strat) ? d.strat : []).slice(0, 3).map(function (x) { return {fm: txt(x && x.fm, 80), chosen: STRAT[x && x.chosen] ? x.chosen : '', best: STRAT[x && x.best] ? x.best : ''}; })
  };
}

function recommendations(v) {
  const r = [];
  if (v.rpn == null) r.push(['Quantify the risk of your critical assets', 'Your crew did not finish the risk score. Start with a criticality ranking: Consequence × Probability for your top 20 assets shows where maintenance effort protects the most output.']);
  else if (Math.abs(v.rpn - v.ref) > 2) r.push(['Calibrate how you score risk', 'Your RPN was ' + v.rpn + ' against an expert reference of ' + v.ref + '. Agree one consequence scale and one probability rule (use the higher of life consumed and failure rate) so every asset is scored the same way.']);
  const miss = v.strat.filter(function (x) { return x.best && x.chosen !== x.best; });
  if (miss.length) r.push(['Match the task to the failure mode', miss.length + ' of your ' + v.strat.length + ' strategies differed from the expert choice. RCM logic asks three things: does it give a warning you can measure, does it wear out with age, is it hidden until needed? The answer picks the task.']);
  if (v.ready != null && v.ready < 85) r.push(['Put a readiness gate before the schedule', 'Average work readiness was ' + v.ready + '%. Work that reaches the schedule below 85% (parts, permits, operating window, job walk) is the main source of delays and lost wrench time.']);
  if (v.weekRun && v.comp != null && v.comp < 85) r.push(['Schedule by real capacity and protect it', 'Schedule compliance was ' + v.comp + '%. Load the week slightly above crew capacity with ready work only, and measure compliance every week.']);
  r.push(['Connect the three disciplines', 'Risk analysis, RCM and planning & scheduling only pay off as one chain: the risk ranking sets the strategy, the strategy feeds the work bank, and readiness decides the schedule.']);
  return r.slice(0, 4);
}

function meetingLink(v) {
  return 'mailto:' + VK_EMAIL + '?subject=' + encodeURIComponent('Meeting request · Risk-Driven Reliability') +
    '&body=' + encodeURIComponent('Hello VisualK team,\n\nI took part in the Bonneville Energy Center workshop and would like to schedule a meeting.\n\nName: ' + v.name + (v.company ? '\nCompany: ' + v.company : '') + '\n\nPreferred days and times:\n');
}

function plain(v) {
  const L = ['Hi ' + v.name + ',', '', 'Thank you for playing Risk-Driven Reliability at Bonneville Energy Center.', '',
    'YOUR RESULT', 'Character: ' + ROLES[v.role] + ' · Crew ' + v.crew + ' · ' + ASSETS[v.crew],
    'Crew score: ' + v.score + ' (#' + v.rank + ' of ' + v.crews + ') · stages completed: ' + v.stages + ' of 5',
    'Risk: your RPN ' + (v.rpn == null ? 'not scored' : v.rpn) + ' · expert ' + v.ref];
  v.strat.forEach(function (x) { L.push('Strategy · ' + x.fm + ': you chose ' + (STRAT[x.chosen] || 'none') + ' · expert ' + STRAT[x.best]); });
  L.push('Average work readiness: ' + v.ready + '% (target 85%)');
  if (v.weekRun) L.push('Schedule compliance: ' + v.comp + '% (target 85%)');
  L.push('', 'WHAT YOU PRACTICED', ROLE_LESSON[v.role], '', 'RECOMMENDED NEXT STEPS');
  recommendations(v).forEach(function (x) { L.push('- ' + x[0] + ': ' + x[1]); });
  L.push('', 'Understanding risk is essential to delivery protection.', '', 'Request a meeting with the VisualK team: reply to this email' + (BOOKING_URL ? ' or book here: ' + BOOKING_URL : '') + '.', '', 'VisualK · https://visualk.com/en/', '',
    'You received this email because you asked for it during the workshop. Your contact details were shared with the VisualK team.');
  return L.join('\n');
}

function html(v) {
  const row = function (k, val) { return '<tr><td style="padding:7px 0;border-bottom:1px solid #E5E3DF;color:#6F7073;font-size:14px">' + k + '</td><td style="padding:7px 0;border-bottom:1px solid #E5E3DF;color:#141414;font-size:14px;font-weight:bold;text-align:right">' + val + '</td></tr>'; };
  const h2 = function (t) { return '<p style="margin:26px 0 8px;font:bold 11px Arial,sans-serif;letter-spacing:2px;color:#A11116;text-transform:uppercase">' + t + '</p>'; };
  const btn = function (href, label, dark) { return '<a href="' + href + '" style="display:inline-block;margin:6px 8px 0 0;padding:12px 20px;border-radius:6px;background:' + (dark ? '#1A1A1A' : '#A11116') + ';color:#ffffff;text-decoration:none;font:bold 14px Arial,sans-serif">' + label + '</a>'; };
  let s = '<div style="background:#F3F2F0;padding:24px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">' +
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:10px;overflow:hidden;font-family:Arial,Helvetica,sans-serif">' +
    '<tr><td style="background:#1A1A1A;padding:22px 28px"><img src="' + LOGO_URL + '" alt="VisualK" height="30" style="height:30px;display:block">' +
    '<p style="margin:16px 0 0;font:bold 11px Arial,sans-serif;letter-spacing:2px;color:#C8322C;text-transform:uppercase">Risk-Driven Reliability · Bonneville Energy Center</p>' +
    '<p style="margin:6px 0 0;font:bold 26px Georgia,serif;color:#F5F3EF;line-height:1.2">Your workshop summary</p></td></tr>' +
    '<tr><td style="padding:24px 28px 28px">' +
    '<p style="margin:0;font-size:16px;color:#343436">Hi ' + esc(v.name) + ',</p>' +
    '<p style="margin:10px 0 0;font-size:15px;line-height:1.55;color:#343436">Thank you for keeping the lights on in the Salt Lake Valley. Here is what your crew did, what you practiced and where to go next.</p>';
  s += h2('What you did') + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' +
    row('Your character', esc(ROLES[v.role])) + row('Crew and asset', 'Crew ' + v.crew + ' · ' + esc(ASSETS[v.crew])) +
    row('Crew score', v.score + ' · #' + v.rank + ' of ' + v.crews) + row('Stages completed', v.stages + ' of 5') +
    row('Risk priority number', (v.rpn == null ? 'not scored' : v.rpn) + ' <span style="color:#6F7073;font-weight:normal">(expert ' + v.ref + ')</span>') +
    row('Average work readiness', v.ready + '% <span style="color:#6F7073;font-weight:normal">(target 85%)</span>') +
    (v.weekRun ? row('Schedule compliance', v.comp + '% <span style="color:#6F7073;font-weight:normal">(target 85%)</span>') + row('Energy lost', Number(v.lost).toLocaleString('en-US') + ' MWh') : '') + '</table>';
  if (v.strat.length) {
    s += h2('Your maintenance strategies') + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">';
    v.strat.forEach(function (x) {
      const okk = x.chosen && x.chosen === x.best;
      s += row(esc(x.fm), esc(STRAT[x.chosen] || 'Not chosen') + (okk ? ' <span style="color:#3E6B4F">✓</span>' : ' <span style="color:#6F7073;font-weight:normal">· expert: ' + esc(STRAT[x.best]) + '</span>'));
    });
    s += '</table>';
  }
  s += h2('What you practiced') + '<p style="margin:0;font-size:15px;line-height:1.55;color:#343436">' + esc(ROLE_LESSON[v.role]) + '</p>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px">' +
    [['1', 'Asset Risk Analysis', 'Consequence × Probability = RPN: where is the risk?'], ['2', 'Reliability-Centered Maintenance', 'The right task for each failure mode: what is worth doing?'], ['3', 'Planning & Scheduling', '85% readiness and capacity-based schedules: is the work ready and done on time?']].map(function (x) {
      return '<tr><td width="34" valign="top" style="padding:6px 0"><div style="width:26px;height:26px;border-radius:6px;background:#A11116;color:#fff;font:bold 14px Georgia,serif;text-align:center;line-height:26px">' + x[0] + '</div></td><td style="padding:6px 0;font-size:14px;color:#343436"><b style="color:#141414">' + x[1] + '</b><br>' + x[2] + '</td></tr>';
    }).join('') + '</table>';
  s += h2('Recommended next steps');
  recommendations(v).forEach(function (x) {
    s += '<div style="border:1px solid #E5E3DF;border-left:4px solid #A11116;border-radius:6px;padding:12px 14px;margin-top:8px"><b style="font-size:15px;color:#141414">' + esc(x[0]) + '</b><p style="margin:4px 0 0;font-size:14px;line-height:1.5;color:#343436">' + esc(x[1]) + '</p></div>';
  });
  s += '<div style="background:#1A1A1A;border-radius:8px;padding:22px;margin-top:26px"><p style="margin:0;font:bold 20px Georgia,serif;color:#F5F3EF">Understanding risk is essential to delivery protection.</p>' +
    '<p style="margin:8px 0 6px;font-size:14px;line-height:1.5;color:#D9D9DB">Want to see what this looks like with your own assets and data? Talk with the VisualK team.</p>' +
    (BOOKING_URL ? btn(BOOKING_URL, 'Book a meeting', false) : '') + btn(meetingLink(v), BOOKING_URL ? 'Request by email' : 'Request a meeting', !!BOOKING_URL) + '</div>';
  s += '<p style="margin:22px 0 0;font-size:12px;line-height:1.5;color:#8A8A8D">Sent to ' + esc(v.email) + (v.company ? ' · ' + esc(v.company) : '') + ' because you asked for it during the workshop. Your name, email and results were shared with the VisualK team so they can contact you. Plant and data are simulated for workshop use.<br>VisualK · <a href="https://visualk.com/en/" style="color:#A11116">visualk.com</a></p>' +
    '</td></tr></table></td></tr></table></div>';
  return s;
}

function log(v) {
  try {
    const props = PropertiesService.getScriptProperties();
    let id = props.getProperty('SHEET_ID'), ss;
    if (id) { ss = SpreadsheetApp.openById(id); }
    else {
      ss = SpreadsheetApp.create('Bonneville workshop · contacts');
      props.setProperty('SHEET_ID', ss.getId());
      ss.getSheets()[0].appendRow(['Date (UTC)', 'Name', 'Email', 'Company', 'Character', 'Crew', 'Asset', 'Score', 'Rank', 'Stages', 'RPN', 'Expert RPN', 'Readiness %', 'Compliance %', 'Game']);
    }
    // a leading apostrophe keeps a typed "=..." from being read as a formula
    const safe = function (x) { return /^[=+\-@]/.test(x) ? "'" + x : x; };
    ss.getSheets()[0].appendRow([new Date(), safe(v.name), v.email, safe(v.company), ROLES[v.role], v.crew, ASSETS[v.crew], v.score, v.rank, v.stages, v.rpn, v.ref, v.ready, v.comp, v.game]);
  } catch (err) { /* the email already went out; a logging failure must not fail the request */ }
}

/** Run once from the editor to grant permissions and see where the contact sheet lives. */
function setup() {
  log({name: 'Setup test', email: VK_EMAIL, company: '', role: 'ad', crew: 'A', score: 0, rank: 1, stages: 0, rpn: null, ref: 0, ready: 0, comp: 0, game: 'setup'});
  Logger.log('Contact sheet: https://docs.google.com/spreadsheets/d/' + PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
}

/** Run from the editor to send yourself a sample of the email. */
function sendSample() {
  const v = clean({name: 'Sample', company: 'VisualK', role: 're', crew: 'A', score: 62, rank: 2, crews: 4, stages: 5, rpn: 14.2, ref: 19.4, cover: 67, ready: 71, comp: 60, lost: 1200, weekRun: true,
    strat: [{fm: 'Combustion liner cracking', chosen: 'FF', best: 'CBM'}, {fm: 'Compressor fouling (output loss)', chosen: 'TB', best: 'TB'}, {fm: 'CO2 fire system fails to discharge (hidden)', chosen: 'RTF', best: 'FF'}]}, VK_EMAIL);
  MailApp.sendEmail({to: VK_EMAIL, name: 'VisualK · POWERGEN 2027', subject: '[Sample] Your Risk-Driven Reliability summary', body: plain(v), htmlBody: html(v)});
}
