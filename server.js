const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const app = express();
const PORT = process.env.PORT || 5000;

// Load all users including admin
const users = loadUsers();

// ═══════════════════════════════════════════════════════════════
// BACK BUTTONS: one clearly visible button, top-left, on every page that has somewhere to go back to.
// Admin and teacher pages use the red-and-white style; student pages use their own pill style (public/style.css).
// ═══════════════════════════════════════════════════════════════
const BACK_CSS = '.page-back{display:inline-flex;align-items:center;gap:8px;margin:0 0 16px;padding:10px 18px;background:#fff;color:#c62828;border:2px solid #c62828;border-radius:8px;font:bold 15px/1.2 Arial,sans-serif;text-decoration:none;box-shadow:0 2px 6px rgba(0,0,0,.12);transition:background .15s,color .15s}.page-back:hover,.page-back:focus-visible{background:#c62828;color:#fff;outline:none}@media print{.page-back{display:none}}';
function backButton(href, label) { return `<a href="${href}" class="page-back"><span aria-hidden="true">←</span> ${label}</a>`; }

// Where "back" should lead for whoever is signed in
function homeFor(req) {
  const staff = reportStaff(req);
  if (staff) return staff.role === 'teacher' ? { href: '/teacher/dashboard', label: 'Back to Dashboard' } : { href: '/admin/dashboard', label: 'Back to Dashboard' };
  const u = req.session && req.session.user;
  if (u && users[u]) return { href: '/dashboard', label: 'Back to Portal' };
  return { href: '/', label: 'Back to Login' };
}

// A proper page (instead of bare text) for errors people can land on, always with a visible way back
function sendErrorPage(req, res, status, message, heading) {
  const home = homeFor(req);
  res.status(status).send(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safeHtml(heading || 'Something went wrong')}</title><link rel="icon" type="image/png" href="/images/favicon.png">
<style>body{font-family:Arial,sans-serif;background:#f5f5f5;margin:0;padding:20px;color:#333}.wrap{max-width:560px;margin:40px auto}${BACK_CSS}
.box{background:#fff;border-radius:10px;box-shadow:0 2px 10px rgba(0,0,0,.1);border-top:6px solid #c62828;padding:24px;text-align:center}
.box h1{margin:0 0 10px;color:#c62828;font-size:24px}.box p{margin:0;font-size:16px}.row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:18px}.row .page-back{margin:0}
.solid{background:#c62828;color:#fff}.solid:hover{background:#a31f1f}</style><link rel="stylesheet" href="/admin-theme.css"></head><body><div class="wrap">
<div class="box"><h1>${safeHtml(heading || 'Something went wrong')}</h1><p>${safeHtml(message)}</p>
<div class="row"><a href="javascript:history.back()" class="page-back"><span aria-hidden="true">←</span> Go Back</a><a href="${home.href}" class="page-back solid">${home.label}</a></div></div></div></body></html>`);
}

// ═══════════════════════════════════════════════════════════════
// SCHOOL SETTINGS: the current term, chosen by the admin on the dashboard (data/settings.json).
// Students open straight into it, and report and bill forms start on it (they can still pick another term).
// ═══════════════════════════════════════════════════════════════
const SETTINGS_FILE = path.join(__dirname, 'data', 'settings.json');
const TERM_KEYS = ['term1', 'term2', 'term3'];
const TERM_LABELS = { term1: 'Term 1', term2: 'Term 2', term3: 'Term 3' };

function loadSettings() {
  try {
    const raw = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  } catch (e) {
    if (e.code !== 'ENOENT') console.error('[SETTINGS] Could not read data/settings.json:', e.message);
    return {};
  }
}
let settings = loadSettings();

function getCurrentTerm() { return TERM_KEYS.includes(settings.currentTerm) ? settings.currentTerm : 'term2'; }
// A term from a form or link if it is valid, otherwise the current term
function termOrCurrent(v) { return typeof v === 'string' && TERM_KEYS.includes(v) ? v : getCurrentTerm(); }

function saveSettings(next) {
  fs.mkdirSync(path.dirname(SETTINGS_FILE), { recursive: true });
  fs.writeFileSync(SETTINGS_FILE + '.tmp', JSON.stringify(next, null, 2), 'utf8');
  fs.renameSync(SETTINGS_FILE + '.tmp', SETTINGS_FILE);
  settings = next;
}

// ═══════════════════════════════════════════════════════════════
// TEACHERS: a third kind of account. A teacher can only enter reports, and only for the classes an admin has assigned.
// Kept in data/teachers.json (passwords are stored hashed, never in plain text).
//   { "<username>": { name, hash, pv, classes: ["7_marigold_cl2", ...], createdAt } }
// ═══════════════════════════════════════════════════════════════
const TEACHERS_FILE = path.join(__dirname, 'data', 'teachers.json');

function loadTeachers() {
  try {
    const raw = JSON.parse(fs.readFileSync(TEACHERS_FILE, 'utf8'));
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  } catch (e) {
    if (e.code !== 'ENOENT') {
      console.error('[TEACHERS] Could not read data/teachers.json:', e.message);
      try { fs.renameSync(TEACHERS_FILE, TEACHERS_FILE.replace(/\.json$/, `.corrupt-${Date.now()}.json`)); } catch (_) {}
    }
    return {};
  }
}
let teachers = loadTeachers();

// Saves a changed copy of the teachers, keeping a backup of the previous file. Only replaces the live data once the write worked.
function saveTeachers(next) {
  const dir = path.dirname(TEACHERS_FILE);
  fs.mkdirSync(dir, { recursive: true });
  const backups = path.join(__dirname, 'backups');
  if (fs.existsSync(TEACHERS_FILE)) {
    fs.mkdirSync(backups, { recursive: true });
    fs.copyFileSync(TEACHERS_FILE, path.join(backups, `teachers.${new Date().toISOString().replace(/[:.]/g, '-')}.json.bak`));
    const old = fs.readdirSync(backups).filter(f => f.startsWith('teachers.') && f.endsWith('.json.bak')).sort();
    old.slice(0, Math.max(0, old.length - 15)).forEach(f => { try { fs.unlinkSync(path.join(backups, f)); } catch (_) {} });
  }
  fs.writeFileSync(TEACHERS_FILE + '.tmp', JSON.stringify(next, null, 2), 'utf8');
  fs.renameSync(TEACHERS_FILE + '.tmp', TEACHERS_FILE);
  teachers = next;
}

function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return 'scrypt$' + salt.toString('hex') + '$' + crypto.scryptSync(String(pw), salt, 32).toString('hex');
}
function verifyPassword(pw, stored) {
  try {
    const parts = String(stored).split('$');
    if (parts[0] !== 'scrypt') return false;
    const expected = Buffer.from(parts[2], 'hex');
    const actual = crypto.scryptSync(String(pw), Buffer.from(parts[1], 'hex'), 32);
    return expected.length === actual.length && crypto.timingSafeEqual(actual, expected);
  } catch (e) { return false; }
}
function newVersion() { return crypto.randomBytes(6).toString('hex'); }

function findTeacherKey(username) {
  const low = String(username || '').trim().toLowerCase();
  return Object.keys(teachers).find(k => k.toLowerCase() === low) || null;
}

// Classes a teacher may use: what the admin assigned, limited to classes that still exist
function teacherClasses(username) {
  const t = teachers[username];
  if (!t) return [];
  const existing = new Set(listClassFiles());
  return (Array.isArray(t.classes) ? t.classes : []).filter(c => existing.has(c));
}

// Who is allowed to enter reports right now: an admin (every class) or a teacher (their classes). null = nobody.
function reportStaff(req) {
  const u = req.session && req.session.user;
  if (!u) return null;
  if (users[u] && users[u].isAdmin) return { role: 'admin', username: u, name: users[u].name, classes: null };
  const t = teachers[u];
  if (t && req.session.role === 'teacher' && req.session.tpv === t.pv) return { role: 'teacher', username: u, name: t.name, classes: teacherClasses(u) };
  return null;   // removed, renamed or password-changed teachers are signed out straight away
}
function classAllowed(staff, cls) { return !!staff && (staff.role === 'admin' || staff.classes.includes(cls)); }

// Stops a teacher from submitting a report for a class (or for students) that isn't theirs. Returns true when it blocked.
function reportGuard(staff, res, cls, ids) {
  if (staff.role !== 'teacher') return false;
  let ok = staff.classes.includes(cls);
  if (ok) {
    const roster = readClassFile(cls);
    ok = (ids || []).every(id => roster[String(id).trim()]);
  }
  if (!ok) { sendErrorPage(res.req, res, 403, 'You can only enter reports for the classes assigned to you.', 'Not allowed'); return true; }
  return false;
}

// Each submission gets its own summary page (a shared file would show one teacher another teacher's results)
function registerTempFile(req, name) {
  req.session.tempFiles = (req.session.tempFiles || []).concat(name).slice(-60);
}
function tempFileAllowed(req, name) {
  const staff = reportStaff(req);
  if (!staff) return false;
  return staff.role === 'admin' || (req.session.tempFiles || []).includes(name);
}
function publishSummary(req, res, html, classFilename) {
  const staff = reportStaff(req);
  const dir = path.join(__dirname, 'public', 'temp_reports');
  fs.mkdirSync(dir, { recursive: true });
  try {   // tidy up summary pages older than a day
    fs.readdirSync(dir).filter(f => f.startsWith('summary_')).forEach(f => {
      const fp = path.join(dir, f);
      if (Date.now() - fs.statSync(fp).mtimeMs > 24 * 3600 * 1000) fs.unlinkSync(fp);
    });
  } catch (_) {}
  const name = 'summary_' + crypto.randomBytes(9).toString('hex') + '.html';
  if (staff && staff.role === 'teacher') html = html.split('href="/admin/dashboard"').join('href="/teacher/dashboard"');
  fs.writeFile(path.join(dir, name), html, err => {
    if (err) { console.error('Failed to write file:', err); return sendErrorPage(req, res, 500, 'The summary page could not be created. Your data was saved. Please go back and check the students.', 'Something went wrong'); }
    registerTempFile(req, name);
    if (classFilename) registerTempFile(req, classFilename);
    res.redirect('/temp_reports/' + name);
  });
}

// Map of password -> student IDs sharing it (siblings log in with one password and pick a child).
// Rebuilt whenever students are added, removed or edited from the Manage Users page.
const passwordToUsersMap = {};
function rebuildPasswordMap() {
  Object.keys(passwordToUsersMap).forEach(k => delete passwordToUsersMap[k]);
  Object.keys(users).forEach(username => {
    if (users[username].isAdmin) return;
    const password = users[username].password;
    if (!passwordToUsersMap[password]) passwordToUsersMap[password] = [];
    passwordToUsersMap[password].push(username);
  });
}
rebuildPasswordMap();

// Helper function to load all users from files
function loadUsers() {
  const users = {};
  
  // Load admin user
  try {
    Object.assign(users, require('./users/admin'));
  } catch (e) {
    console.error('Error loading admin user:', e.message);
  }
  
  // Load all student users from files in users directory
  const userFiles = fs.readdirSync('./users').filter(file => 
    file.endsWith('.js') && !file.includes('admin')
  );
  
  userFiles.forEach(file => {
    try {
      const userData = require(`./users/${file}`);
      Object.assign(users, userData);
    } catch (e) {
      console.error(`Error loading user file ${file}:`, e.message);
    }
  });
  
  return users;
}

// Helper function to save user data back to file with pretty formatting
function saveUserToFile(studentId, userData) {
  try {
    const userFiles = fs.readdirSync('./users').filter(file => 
      file.endsWith('.js') && !file.includes('admin')
    );
    
    for (const file of userFiles) {
      const fileData = require(`./users/${file}`);
      if (fileData[studentId]) {
        fileData[studentId] = userData;
        const filePath = path.join(__dirname, 'users', file);
        const fileContent = generatePrettyFileContent(fileData);
        fs.writeFileSync(filePath, fileContent, 'utf8');
        console.log(`[FILE SAVED] Updated ${studentId} in ${file}`);
        return true;
      }
    }
    
    console.error(`[FILE ERROR] Student ${studentId} not found in any user file`);
    return false;
  } catch (e) {
    console.error(`[FILE ERROR] Failed to save ${studentId}:`, e.message);
    return false;
  }
}

// ═══════════════════════════════════════════════════════════════
// TERM SLOT: a student's page for a term can hold a REPORT and a BILL together.
// Each is wrapped in marker comments, so saving one only replaces the earlier version of the same kind.
// Content saved before the markers existed is recognised and kept: a bill is found by its wording and
// separated from whatever else is there (usually the report), so nothing already saved is lost.
// ═══════════════════════════════════════════════════════════════
const SLOT_KINDS = ['report', 'bill'];   // display order on the student page (matches how existing pages are laid out)

// Finds the bill inside older, unmarked content. Returns { before, bill, after } or null if there is no bill.
function splitLegacyBill(text) {
  const titleAt = text.search(/TERM BILL FOR/);
  if (titleAt < 0 || !/NAME OF CHILD:/.test(text)) return null;
  const start = text.lastIndexOf('<div style="page-break-after: always', titleAt);
  const thanks = text.indexOf('Thank you.</p>', titleAt);
  if (start < 0 || thanks < 0) return null;
  let end = thanks;
  for (let closes = 0; closes < 2; closes++) {          // the notes box, then the bill's own wrapper
    const c = text.indexOf('</div>', end);
    if (c < 0) return null;
    end = c + 6;
  }
  return { before: text.slice(0, start), bill: text.slice(start, end), after: text.slice(end) };
}

function parseTermSlots(existing) {
  const slots = {};
  const text = typeof existing === 'string' ? existing : '';
  if (!text.trim()) return slots;

  const re = /<!--slot:(bill|report)-->([\s\S]*?)<!--\/slot:\1-->/g;
  let m, found = false;
  while ((m = re.exec(text)) !== null) { slots[m[1]] = m[2].trim(); found = true; }

  const leftover = text.replace(re, '').trim();
  if (found) {
    if (leftover) slots.other = leftover;               // anything outside the markers is preserved untouched
  } else {
    const split = splitLegacyBill(leftover);
    if (split) {
      slots.bill = split.bill.trim();
      const rest = (split.before + '\n' + split.after).trim();
      if (rest) slots.report = rest;
    } else {
      slots.report = leftover;
    }
  }
  return slots;
}

function mergeTermSlot(existing, kind, html) {
  const slots = parseTermSlots(existing);
  slots[kind] = String(html).trim();
  const parts = SLOT_KINDS.filter(k => slots[k]).map(k => `<!--slot:${k}-->\n${slots[k]}\n<!--/slot:${k}-->`);
  if (slots.other) parts.push(slots.other);
  return parts.join('\n');
}

// ═══════════════════════════════════════════════════════════════
// BILL PAYMENTS (imported from a Ledger backup)
// A student's payment for a term is kept on their account as billPayments[term] = { paid, billTotal, updatedAt, ... }.
// The balance is always worked out from the CURRENT bill total, so re-entering a bill never leaves a stale balance.
// ═══════════════════════════════════════════════════════════════
const BILL_TERMS = ['term1', 'term2', 'term3'];

// Reads the total from a student's saved bill for a term (null when there is no bill)
function getBillTotal(user, term) {
  const html = user && user.customHTML && user.customHTML[term];
  if (typeof html !== 'string' || !html.trim()) return null;
  const bill = parseTermSlots(html).bill;
  if (!bill) return null;
  const m = bill.match(/TOTAL<\/h2>[\s\S]*?GH₵\s*([\d,]+(?:\.\d+)?)/);
  if (!m) return null;
  const n = parseFloat(m[1].replace(/,/g, ''));
  return isNaN(n) ? null : n;
}

function paymentFigures(user, term) {
  const rec = user && user.billPayments && user.billPayments[term];
  if (!rec || typeof rec.paid !== 'number') return null;
  const total = getBillTotal(user, term);
  if (total === null) return null;
  return { total, paid: rec.paid, remaining: Math.max(0, total - rec.paid), over: Math.max(0, rec.paid - total), updatedAt: rec.updatedAt };
}

function paymentBoxHTML(f) {
  const money = n => 'GH₵ ' + n.toFixed(2);
  const row = (label, value, style) => `<tr><td style="padding: 8px 10px; text-align: left; border-bottom: 1px solid #f3c9c9;">${label}</td><td style="padding: 8px 10px; text-align: right; border-bottom: 1px solid #f3c9c9; ${style || ''}">${value}</td></tr>`;
  const done = f.remaining <= 0;
  const when = f.updatedAt ? new Date(f.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  return `<div class="pay-status" style="max-width: 420px; margin: 18px auto; background: #fff; border: 2px solid #c62828; border-radius: 12px; padding: 14px 16px; font-family: Arial, sans-serif; color: #222;">
<h3 style="margin: 0 0 8px; color: #c62828; text-align: center;">Payment Status</h3>
<table style="width: 100%; border-collapse: collapse; font-size: 15px;">
${row('Total bill', money(f.total))}
${row('Amount paid', money(f.paid), 'color: #1b7f3b; font-weight: bold;')}
${row('Amount remaining', money(f.remaining), `font-weight: bold; color: ${done ? '#1b7f3b' : '#c62828'};`)}
</table>
<p style="margin: 10px 0 0; text-align: center; font-size: 13px; color: #555;">${done ? (f.over > 0 ? `Fully paid. Credit of ${money(f.over)}. Thank you!` : 'Fully paid. Thank you!') : 'Please clear the remaining balance.'}${when ? `<br>Updated ${when}` : ''}</p>
</div>`;
}

// Puts the payment box straight after the bill on the student's page (or at the end if the bill can't be located)
function insertAfterBill(html, box) {
  if (html.includes('<!--/slot:bill-->')) return html.replace('<!--/slot:bill-->', '<!--/slot:bill-->\n' + box);
  const split = splitLegacyBill(html);
  if (split) return split.before + split.bill + '\n' + box + split.after;
  return html + '\n' + box;
}

// ───── Ledger backup (.lbak) reading ─────
// Format (version 2): "LBAK" | 0x02 | salt(16) | iv(12) | authTag(16) | AES-256-GCM ciphertext, key = scrypt(passphrase, salt).
// Only student IDs, names and payment totals are used. Everything else in the backup is discarded, and neither the
// file nor the passphrase is ever stored.
function decryptLbak(blob, passphrase) {
  if (blob.length < 5 || blob.slice(0, 4).toString() !== 'LBAK') throw new Error('That is not a Ledger backup file (.lbak).');
  const version = blob[4];
  if (version === 1) throw new Error('This is an older-format backup that cannot be read here. Please download a new backup from Ledger and set a passphrase.');
  if (version !== 2) throw new Error('This backup version is not supported.');
  if (blob.length < 49) throw new Error('The backup file is damaged or incomplete.');
  const salt = blob.slice(5, 21), iv = blob.slice(21, 33), tag = blob.slice(33, 49), ct = blob.slice(49);
  try {
    const key = crypto.scryptSync(passphrase, salt, 32, { N: 16384, r: 8, p: 1 });
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return JSON.parse(Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8'));
  } catch (e) {
    throw new Error('Could not open the backup. The passphrase is wrong, or the file is damaged.');
  }
}

// Total received from one ledger student this term (same definition the ledger itself uses)
function ledgerPaidTotal(s) {
  const num = v => (typeof v === 'number' && isFinite(v) ? v : parseFloat(v) || 0);
  const fromFields = num(s.feePaid) + num(s.feedingFeePaid) + num(s.examFeePaid) + num(s.arrearsPaid) +
    (Array.isArray(s.customFees) ? s.customFees.reduce((t, cf) => t + num(cf && cf.paid), 0) : 0);
  const fromPayments = Array.isArray(s.payments) ? s.payments.reduce((t, p) => t + num(p && p.amount), 0) : 0;
  const paid = fromFields === 0 && fromPayments > 0 ? fromPayments : fromFields;
  return Math.round(paid * 100) / 100;
}

// "1st Term, September" / "Second term" / "Term 3" -> term1 | term2 | term3 (or '' when unclear)
function detectTermKey(label) {
  const t = String(label || '').toLowerCase();
  if (/\b(1st|first)\b/.test(t) || /term\s*1\b/.test(t)) return 'term1';
  if (/\b(2nd|second)\b/.test(t) || /term\s*2\b/.test(t)) return 'term2';
  if (/\b(3rd|third)\b/.test(t) || /term\s*3\b/.test(t)) return 'term3';
  return '';
}

function generatePrettyFileContent(data) {
  let content = 'module.exports = {\n';
  const fieldOrder = ['name', 'password', 'info', 'image', 'showExtraDiv', 'links', 'gallery', 'customHTML'];
  const studentIds = Object.keys(data).sort();
  
  studentIds.forEach((studentId, index) => {
    const studentData = data[studentId];
    const isLastStudent = index === studentIds.length - 1;
    content += `  ${JSON.stringify(studentId)}: `;
    content += formatStudentObject(studentData, '  ');
    content += isLastStudent ? '\n' : ',\n';
  });
  
  content += '};\n';
  return content;
}

function formatStudentObject(obj, indent) {
  if (!obj || typeof obj !== 'object') return JSON.stringify(obj);
  const lines = ['{'];
  const fieldOrder = ['name', 'password', 'info', 'image', 'showExtraDiv', 'links', 'gallery', 'customHTML'];
  const hasExtraFields = Object.keys(obj).some(field => !fieldOrder.includes(field));
  
  fieldOrder.forEach(field => {
    if (field in obj) {
      const value = obj[field];
      if (field === 'customHTML' && typeof value === 'object') {
        lines.push(`${indent}  "customHTML": {`);
        const termKeys = Object.keys(value || {}).sort();
        termKeys.forEach((termKey, termIndex) => {
          const termValue = value[termKey];
          const isLastTerm = termIndex === termKeys.length - 1;
          if (typeof termValue === 'string' && termValue.includes('<')) {
            lines.push(`${indent}    "${termKey}": ` + formatHTMLString(termValue, `${indent}      `));
          } else {
            lines.push(`${indent}    "${termKey}": ${JSON.stringify(termValue)}`);
          }
          if (!isLastTerm) lines[lines.length - 1] += ',';
        });
        lines.push(`${indent}  }`);
      } else if (field === 'gallery' && typeof value === 'object') {
        lines.push(`${indent}  "gallery": ${JSON.stringify(value, null, 2).replace(/\n/g, '\n' + indent + '  ')}`);
      } else if (field === 'links' && Array.isArray(value)) {
        lines.push(`${indent}  "links": ${JSON.stringify(value, null, 2).replace(/\n/g, '\n' + indent + '  ')}`);
      } else {
        lines.push(`${indent}  "${field}": ${JSON.stringify(value)}`);
      }
      const remainingFields = fieldOrder.slice(fieldOrder.indexOf(field) + 1).filter(f => f in obj);
      if (remainingFields.length > 0 || hasExtraFields) lines[lines.length - 1] += ',';
    }
  });
  
  const otherFields = Object.keys(obj).filter(field => !fieldOrder.includes(field));
  if (otherFields.length > 0) {
    otherFields.forEach((field, idx) => {
      const value = obj[field];
      const isLast = idx === otherFields.length - 1;
      lines.push(`${indent}  "${field}": ${JSON.stringify(value)}${!isLast ? ',' : ''}`);
    });
  }
  
  lines.push(indent + '}');
  return lines.join('\n');
}

function formatHTMLString(html, indent) {
  if (!html || typeof html !== 'string') return JSON.stringify(html);
  const lines = html.split('\n').map(line => line.trim()).filter(line => line);
  if (lines.length <= 1) return JSON.stringify(html);
  let result = '`\n';
  lines.forEach(line => { result += indent + line + '\n'; });
  result += indent.slice(0, -2) + '`';
  return result;
}

function getClientIP(req) {
  return req.headers['x-forwarded-for']?.split(',')[0] || 
         req.ip || req.connection.remoteAddress || 
         req.socket.remoteAddress ||
         (req.connection.socket ? req.connection.socket.remoteAddress : null);
}

function gradeFromScore(score) {
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 60) return 'C';
  if (score >= 50) return 'D';
  if (score >= 40) return 'E';
  return 'F';
}

function remarkFromGrade(grade) {
  switch (grade) {
    case 'A': return 'Excellent';
    case 'B': return 'Very Good';
    case 'C': return 'Good';
    case 'D': return 'Average';
    case 'E': return 'Below Average';
    case 'F': return 'Weak';
    default: return '';
  }
}

function bestGrade(subjects) {
  const gradeOrder = { 'A': 1, 'B': 2, 'C': 3, 'D': 4, 'E': 5, 'F': 6 };
  return subjects.sort((a, b) => gradeOrder[a.grade] - gradeOrder[b.grade])[0]?.grade || 'N/A';
}

function worstGrade(subjects) {
  const gradeOrder = { 'A': 1, 'B': 2, 'C': 3, 'D': 4, 'E': 5, 'F': 6 };
  return subjects.sort((a, b) => gradeOrder[b.grade] - gradeOrder[a.grade])[0]?.grade || 'N/A';
}

// Middleware
app.use(bodyParser.urlencoded({ extended: true, limit: '15mb', parameterLimit: 20000 }));
app.use(session({ secret: 'secret-key', resave: false, saveUninitialized: true }));
app.use('/temp_reports', (req, res, next) => {
  const name = decodeURIComponent(req.path.replace(/^\//, ''));
  if (!tempFileAllowed(req, path.basename(name))) return sendErrorPage(req, res, 403, 'You do not have access to this file.', 'Access denied');
  next();
});
app.use(express.static('public'));

// Login Handler
app.post('/login', (req, res) => {
  const username = String(req.body.username).trim();
  const password = req.body.password;
  const user = users[username];
  const ip = getClientIP(req);

  if (user && user.password === password) {
    req.session.user = username;
    console.log(`[LOGIN] ${username} logged in successfully from IP: ${ip} at ${new Date().toLocaleString()}`);

    if (user.isAdmin) {
      req.session.isAdmin = true;
      return res.redirect('/admin/dashboard');
    }

    const usersWithSamePassword = passwordToUsersMap[password];
    if (usersWithSamePassword.length > 1) {
      req.session.usersWithSamePassword = usersWithSamePassword;
      res.redirect('/multi');
    } else {
      res.redirect('/dashboard');
    }
  } else if (!user && findTeacherKey(username) && verifyPassword(password, teachers[findTeacherKey(username)].hash)) {
    const key = findTeacherKey(username);
    req.session.user = key;
    req.session.role = 'teacher';
    req.session.tpv = teachers[key].pv;
    console.log(`[LOGIN] teacher ${key} logged in successfully from IP: ${ip} at ${new Date().toLocaleString()}`);
    res.redirect('/teacher/dashboard');
  } else if (!user && findTeacherKey(username)) {
    res.redirect('login_error.html?error=1');
    console.log(`[LOGIN FAILED] teacher ${username} from IP: ${ip} at ${new Date().toLocaleString()}`);
  } else {
    res.redirect('login_error.html?error=1');
    console.log(`[LOGIN FAILED] ID: ${username} PASSWORD: ${password} from IP: ${ip} at ${new Date().toLocaleString()}`);
  }
});

app.get('/multi', (req, res) => {
  const usersWithSamePassword = req.session.usersWithSamePassword;
  if (!usersWithSamePassword || usersWithSamePassword.length <= 1) return res.redirect('/dashboard');

  const userLinks = usersWithSamePassword.map(username => 
    `<div class="user-card"><a href="/select-user?username=${encodeURIComponent(username)}">${safeHtml(users[username].name)}</a></div>`
  ).join('');

  res.send(`
  <!DOCTYPE html><html><head>
    <title>Select User</title>
    <link rel="icon" type="image/jpg" href="images/favicon.png">
    <link rel="stylesheet" href="style1.css">
  </head><body class="multi">
    <div class="back-row"><a href="/logout" class="page-back">← Back to Login</a></div>
    <div class="container">
      <h2>Choose who to view<br>Available wards:</h2>
      ${userLinks}
    </div>
  </body></html>`);
});

app.get('/select-user', (req, res) => {
  const selectedUsername = req.query.username;
  const usersWithSamePassword = req.session.usersWithSamePassword;
  const ip = getClientIP(req);
  
  if (usersWithSamePassword && usersWithSamePassword.includes(selectedUsername)) {
    req.session.user = selectedUsername;
    console.log(`[LOGIN] ${selectedUsername} logged in successfully from IP: ${ip} at ${new Date().toLocaleString()}`);
    res.redirect('/dashboard');
  } else {
    res.redirect('/multi');
  }
});

app.get('/dashboard', (req, res) => {
  let username = req.session.user;
  if (!username || !users[username]) return res.redirect('/login.html');
  // An admin who opened a student from Manage Users sees that student's portal (the admin session itself is unchanged)
  const adminViewing = !!users[username].isAdmin;
  if (adminViewing) {
    const target = req.session.viewAs;
    if (!target || !users[target] || users[target].isAdmin) return res.redirect('/admin/dashboard');
    username = target;
  }

  const user = users[username];
  const term = termOrCurrent(req.query.term);
  const termGallery = user.gallery[term] || [];
  let customHTML = user.customHTML && user.customHTML[term] ? user.customHTML[term] : '';
  const pay = paymentFigures(user, term);
  if (pay && customHTML) customHTML = insertAfterBill(customHTML, paymentBoxHTML(pay));

  res.send(`
  <!DOCTYPE html><html><head>
    <title>Dashboard</title>
    <link rel="stylesheet" href="style.css">
    <link rel="icon" type="image/jpg" href="images/favicon.png">
    <script>
      document.addEventListener('DOMContentLoaded', function() {
        const printButton = document.getElementById('print');
        if (printButton) printButton.addEventListener('click', function() { window.print(); });
      });
    </script>
    <style>
            .admin-banner { position: sticky; top: 0; z-index: 50; display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; justify-content: space-between; background: #c62828; color: #fff; padding: 10px 16px; font: 14px/1.3 Arial, sans-serif; }
      .admin-banner a { color: #c62828; background: #fff; text-decoration: none; font-weight: bold; padding: 6px 12px; border-radius: 6px; }
      @media print { .admin-banner { display: none; } }
      .custom-html { margin-top: 20px; width: 100%; overflow-x: auto; }
      .custom-html th, .custom-html td { text-align: center; }
      .pay-status td { background: transparent; border: 0; }
    </style>
  </head><body>
    ${adminViewing ? `<div class="admin-banner"><span>Admin view: you are looking at <b>${safeHtml(user.name)}</b>'s portal</span><a href="/admin/exit-view">← Back to Manage Users</a></div>` : ''}
    ${adminViewing ? '' : `<div class="back-row">${(req.session.usersWithSamePassword || []).length > 1
      ? '<a href="/multi" class="page-back">← View Another Ward</a>'
      : '<a href="/logout" class="page-back">← Back to Login</a>'}</div>`}
    <div class="card">
      <img src="${user.image}" alt="${user.name}" class="profile-img">
      <h1><b>${user.name}</b></h1>
      <p>${user.info}</p>
      <div class="buttons">
        <a href="/dashboard?term=term1" class="${term === 'term1' ? 'active' : ''}">Term1</a>
        <a href="/dashboard?term=term2" class="${term === 'term2' ? 'active' : ''}">Term2</a>
        <a href="/dashboard?term=term3" class="${term === 'term3' ? 'active' : ''}">Term3</a>
      </div>
      <div class="gallery">
        ${termGallery.length > 0 ? termGallery.map(img => `<img src="${img}" alt="Bill/Report/Booklist">`).join('') : '<p style="font-size:30pt;"></p>'}
      </div>
      <div class="custom-html">${customHTML}</div>
      ${user.showExtraDiv ? `
        <div class="extra-section">
          <h3>Objective Exam</h3>
          <div class="link-buttons">
            ${user.links && user.links.length ? user.links.map(link => `<a href="${link.url}" class="btn" target="_blank">${link.label}</a>`).join('') : '<p>No links provided.</p>'}
          </div>
        </div>` : ''}
      <div style="height:20px;"></div>
      <button id="print">Print | Save</button>
      <br><br>
      ${adminViewing ? '<a href="/admin/exit-view" class="page-back" style="margin-top:20px;">← Back to Manage Users</a>' : ''}
    </div>
  </body></html>`);
});

app.get('/admin/dashboard', (req, res) => {
  const username = req.session.user;
  if (!username || !users[username] || !users[username].isAdmin) return res.redirect('/login.html');

  res.send(`
  <!DOCTYPE html><html><head>
    <title>Admin Dashboard</title>
    <link rel="icon" type="image/jpg" href="images/favicon.png">
    <style>
      body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; background-color: #f5f5f5; }
      .header { background: #c62828; color: white; padding: 20px; border-radius: 10px; margin-bottom: 30px; text-align: center; }
      .menu { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
      .menu-item { background: white; padding: 25px; border-radius: 10px; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.1); text-decoration: none; color: #333; transition: transform 0.3s, box-shadow 0.3s; }
      .menu-item:hover { transform: translateY(-5px); box-shadow: 0 5px 20px rgba(0,0,0,0.2); }
      .menu-item h3 { margin-top: 0; color: #c62828; }
      .term-panel { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); text-align: center; margin-bottom: 10px; }
      .term-panel h3 { margin: 0 0 6px; color: #c62828; }
      .term-panel p { margin: 0 0 14px; color: #555; font-size: 14px; }
      .term-choices { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; }
      .term-choices button { min-width: 110px; padding: 11px 18px; border: 2px solid #c62828; background: #fff; color: #c62828; border-radius: 8px; font-size: 15px; font-weight: bold; cursor: pointer; }
      .term-choices button:hover { background: #fdecec; }
      .term-choices button.on { background: #c62828; color: #fff; cursor: default; }
      .term-choices button:disabled { opacity: .6; }
      .term-msg { min-height: 20px; margin-top: 10px; font-size: 14px; font-weight: bold; }
      .logout { display: inline-block; padding: 10px 20px; background: #8e1b1b; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
      .logout:hover { background: #6f1414; }
    </style>
  <link rel="stylesheet" href="/admin-theme.css"></head><body>
    <div class="header">
      <h1>School Administration Dashboard</h1>
      <p>Welcome, ${users[username].name}</p>
    </div>
    <div class="menu">
      <a href="/admin/report-entry" class="menu-item"><h3>📝 Enter Report</h3><p>Enter terminal reports for a class</p></a>
      <a href="/admin/manage-users" class="menu-item"><h3>👥 Manage Users</h3><p>Add, remove and edit student accounts</p></a>
      <a href="/admin/bill-entry" class="menu-item"><h3>💰 Bill Entry</h3><p>Enter term bills for a class</p></a>
      <a href="/admin/update-bills" class="menu-item"><h3>🧾 Update User Bills</h3><p>Import payments from a Ledger backup (.lbak)</p></a>
      <a href="/admin/manage-teachers" class="menu-item"><h3>🧑‍🏫 Manage Teachers</h3><p>Add teachers and assign their classes</p></a>
    </div>
    <div class="term-panel">
      <h3>📅 Current Term</h3>
      <p>Students open straight into this term, and new reports and bills start on it. You can still pick another term while filling a report or bill.</p>
      <div class="term-choices" id="termChoices">
        ${['term1', 'term2', 'term3'].map(t => `<button type="button" data-term="${t}" class="${getCurrentTerm() === t ? 'on' : ''}">${TERM_LABELS[t]}</button>`).join('')}
      </div>
      <div id="termMsg" class="term-msg"></div>
    </div>
    <div style="text-align: center;"><a href="/logout" class="logout">Logout</a></div>
    <script>
      (function () {
        var box = document.getElementById('termChoices'), msg = document.getElementById('termMsg');
        box.addEventListener('click', function (e) {
          var b = e.target.closest('button[data-term]'); if (!b || b.classList.contains('on')) return;
          var all = box.querySelectorAll('button'); Array.prototype.forEach.call(all, function (x) { x.disabled = true; });
          fetch('/admin/api/current-term', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ term: b.getAttribute('data-term') }) })
            .then(function (r) { if (r.status === 401) { location.href = '/login.html'; throw new Error('Session expired'); } return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Something went wrong.'); return j; }); })
            .then(function (j) {
              Array.prototype.forEach.call(all, function (x) { x.classList.toggle('on', x.getAttribute('data-term') === j.term); });
              msg.style.color = '#1b7f3b'; msg.textContent = '✓ Current term is now ' + j.label;
            })
            .catch(function (err) { msg.style.color = '#a31f1f'; msg.textContent = err.message; })
            .then(function () { Array.prototype.forEach.call(all, function (x) { x.disabled = false; }); });
        });
      })();
    </script>
  </body></html>`);
});

function getClassNames() {
  const classFiles = fs.readdirSync('./users').filter(file => file.endsWith('.js') && !file.includes('admin') && file !== '99_graduates.js');
  return classFiles.map(file => {
    const name = file.replace(/\d+_/, '').replace('.js', '');
    return { filename: file.replace('.js', ''), displayName: name.replace(/_/g, ' ').toUpperCase(), studentIds: getStudentIdsFromClassFile(file) };
  });
}

function getStudentIdsFromClassFile(filename) {
  try {
    const fileData = require(`./users/${filename}`);
    return Object.keys(fileData).filter(key => !key.includes('isAdmin'));
  } catch (e) {
    console.error(`Error reading student IDs from ${filename}:`, e.message);
    return [];
  }
}

// Admin Report Entry - level selector (Nursery / Primary / JHS)
app.get('/admin/report-entry', (req, res) => {
  const username = req.session.user;
  const staff = reportStaff(req); if (!staff) return res.redirect('/login.html');
  const dashUrl = staff.role === 'teacher' ? '/teacher/dashboard' : '/admin/dashboard';
  const mine = f => classAllowed(staff, f);
  const showNursery = NURSERY_CLASS_FILES.some(mine);
  const showJhs = JHS_CLASS_FILES.some(mine);
  const showPrimary = listClassFiles().some(f => f !== GRADUATES_CLASS && !NURSERY_CLASS_FILES.includes(f) && !JHS_CLASS_FILES.includes(f) && mine(f))
    || staff.role === 'admin';

  res.send(`
  <!DOCTYPE html><html><head>
    <title>Enter Report</title>
    <link rel="icon" type="image/jpg" href="images/favicon.png">
    <style>
      body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; background-color: #f5f5f5; }
      .header { background: #c62828; color: white; padding: 20px; border-radius: 10px; margin-bottom: 30px; text-align: center; }
      .menu { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
      .menu-item { background: white; padding: 25px; border-radius: 10px; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.1); text-decoration: none; color: #333; transition: transform 0.3s, box-shadow 0.3s; }
      .menu-item:hover { transform: translateY(-5px); box-shadow: 0 5px 20px rgba(0,0,0,0.2); }
      .menu-item h3 { margin-top: 0; color: #c62828; }
      ${BACK_CSS}
    </style>
  <link rel="stylesheet" href="/admin-theme.css"></head><body>
    ${backButton(dashUrl, 'Back to Dashboard')}
    <div class="header">
      <h1>📝 Enter Report</h1>
      <p>Select the school level</p>
    </div>
    <div class="menu">
      ${showNursery ? '<a href="/admin/report-entry/nursery" class="menu-item"><h3>🧸 Nursery</h3><p>Enter nursery reports</p></a>' : ''}
      ${showPrimary ? '<a href="/admin/report-entry/primary" class="menu-item"><h3>📚 Primary</h3><p>Enter primary reports</p></a>' : ''}
      ${showJhs ? '<a href="/admin/report-entry/jhs" class="menu-item"><h3>🎓 JHS</h3><p>Enter JHS reports</p></a>' : ''}
    </div>
    ${!(showNursery || showPrimary || showJhs) ? '<p style="text-align:center;color:#555;">You have no class assigned yet. Please ask the administrator to assign you a class.</p>' : ''}

  </body></html>`);
});

// ═══════════════════════════════════════════════════════════════
// BILL ENTRY
// ═══════════════════════════════════════════════════════════════

const BILL_SCHOOL_NAME = 'GRACE TENDER CARE SCHOOL NSUMIA';
const BILL_TERM_WORDS = { term1: 'FIRST', term2: 'SECOND', term3: 'THIRD' };

// Logo for the downloadable class file (embedded, so it still shows when the file is opened outside the site).
function getBillLogoInfo() {
  try {
    const buf = fs.readFileSync(path.join(__dirname, 'public', 'images', 'logo1.png'));
    const h = buf.readUInt32BE(20), w = buf.readUInt32BE(16);
    return { dataUri: 'data:image/png;base64,' + buf.toString('base64'), width: Math.round(80 * w / h) };
  } catch (e) {
    return null;
  }
}

// One child's bill. Fully inline-styled so it looks the same on the student dashboard and in the class file.
function generateBillHTML(b, ctx) {
  const logo = side => ctx.logo
    ? `<span class="bill-logo" style="float: ${side};"></span>`
    : `<img src="images/logo1.png" style="height: 80px; float: ${side};">`;
  const line = (label, amount, extra) =>
    `<p style="text-align: left; margin: 10px 0;"><span style="font-weight: bold;">${label}</span> = ${amount.toFixed(2)}${extra || ''}</p>`;
  const feedingExtra = ctx.feedingNote ? ` / ${safeHtml(ctx.feedingNote)}` : '';
  const notes = ctx.notes.length
    ? `<p><strong>NOTE:</strong></p>\n<ol>\n${ctx.notes.map(n => `<li>${safeHtml(n)}</li>`).join('\n')}\n</ol>\n`
    : '';

  return `
<div class="bill" style="page-break-after: always; margin-bottom: 50px; background-color: white; border-radius: 20px; padding: 13px; color: #000; font-family: Georgia, serif; overflow: hidden; text-align: left;">
<div style="text-align: center;">
${logo('left')}
${logo('right')}
<h2 style="color: red; margin: 10px 0;">${safeHtml(BILL_SCHOOL_NAME)}</h2>
<h3 style="color: red; margin: 10px 0;">${safeHtml(ctx.termWord)} TERM BILL FOR ${safeHtml(ctx.className)}</h3>
</div>
<div style="clear: both; margin-top: 40px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 20px;">
<div style="flex: 1 1 320px;">
<p style="text-align: left; margin: 10px 0;"><span style="font-weight: bold;">NAME OF CHILD:</span> ${safeHtml(b.name)}</p>
${line('SCHOOL FEES', b.schoolFees)}
${line('FEEDING FEE', b.feedingFee, feedingExtra)}
${line('EXAMS', b.exams)}
${line('ARREARS', b.arrears)}
</div>
<div style="border: 1px solid #000; width: 200px; padding: 10px; text-align: center; margin-right: 40px;">
<h2 style="font-weight: bold; margin: 8px 0;">TOTAL</h2>
<h2 style="margin: 8px 0;"><strong>GH₵ ${b.total.toFixed(2)}</strong></h2>
</div>
</div>
<div style="clear: both; margin-top: 40px;">
${notes}<p>Thank you.</p>
</div>
</div>`;
}

// Whole-class file (downloaded after submission) - one bill per page, ready to print.
function generateBillClassHTML(students, ctx) {
  const logo = ctx.logo;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${safeHtml(ctx.termWord)} TERM BILLS - ${safeHtml(ctx.className)}</title>
<style>
body { font-family: Georgia, serif; padding: 40px; background-color: #f5f5f5; }
.bill-logo { display: inline-block; height: 80px; width: ${logo ? logo.width : 80}px; ${logo ? `background: url(${logo.dataUri}) no-repeat center / contain;` : ''} }
@media print { body { background-color: white; padding: 0; } }
</style>
</head>
<body>
${students.map(s => generateBillHTML(s, ctx)).join('\n')}
</body>
</html>`;
}

// Admin Bill Entry page
app.get('/admin/bill-entry', (req, res) => {
  const username = req.session.user;
  if (!username || !users[username] || !users[username].isAdmin) return res.redirect('/login.html');

  const billClassOptions = getClassNames()
    .sort((a, b) => (parseInt(a.filename, 10) || 0) - (parseInt(b.filename, 10) || 0))
    .map(cls => `<option value="${cls.filename}">${cls.displayName} (${cls.studentIds.length} students)</option>`)
    .join('');

  res.send(`
  <!DOCTYPE html>
  <html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Bill Entry</title>
    <link rel="stylesheet" href="/reportentry.css">
    <style>
      .wrap { max-width: 1250px; margin: 0 auto; padding: 0 12px 60px; }
      h2 { margin: 18px 0 8px; font-size: 1.25em; }
      .btn-small { width: auto !important; height: 32px !important; padding: 0 16px; font-size: 13px; cursor: pointer; }
      .form-actions { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; margin-top: 10px; }
      .btn-submit { background: #c62828; color: #fff; border: none; border-radius: 35px; font-size: 16px; font-weight: bold; cursor: pointer; transition: background 0.2s, transform 0.15s; height: 50px; }
      .btn-submit:hover { background: #a31f1f; transform: translateY(-2px); }
      .warn-note { font-size: 12px; color: #8a6d00; max-width: 520px; line-height: 1.5; }

      .toolbar { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin: 6px 0 4px; }
      .toolbar label.filebtn { display: inline-flex; align-items: center; height: 32px; padding: 0 16px; font-size: 13px; cursor: pointer; background: #f1f1f1; border: 1px solid #aaa; border-radius: 20px; margin: 0; }
      .toolbar label.filebtn:hover { background: #e4e4e4; }
      #saveStatus { font-style: italic; color: green; font-size: 13px; }

      .settings { display: grid; grid-template-columns: 1fr 2fr; gap: 14px; margin: 8px 0; }
      @media (max-width: 800px) { .settings { grid-template-columns: 1fr; } }
      .settings label { display: flex; flex-direction: column; gap: 3px; font-size: 12px; color: #555; }
      .settings input[type=text] { width: 100%; height: 32px; margin: 0; padding: 0 12px; box-sizing: border-box; border-radius: 8px; }
      .settings textarea { width: 100%; box-sizing: border-box; border-radius: 8px; padding: 8px 12px; font-family: inherit; font-size: 13px; border: 1px solid #aaa; }

      .defaults-box { background: #eef4ff; border: 1px solid #c9dafc; border-radius: 10px; padding: 10px 14px; margin: 14px 0; }
      .defaults-box h3 { margin: 0 0 2px; font-size: 1em; color: #2f4b8a; }
      .defaults-box small { color: #5a6b8c; }
      .defaults-grid { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }
      .defaults-grid label { display: flex; flex-direction: column; gap: 3px; font-size: 12px; color: #435; flex: 1 1 150px; }
      .defaults-grid input { width: 100%; height: 32px; margin: 0; padding: 0 12px; box-sizing: border-box; border-radius: 8px; }

      .tips { font-size: 12px; color: #5a6270; background: #fffdf3; border: 1px solid #f0e6b8; border-radius: 8px; padding: 6px 12px; margin-bottom: 12px; line-height: 1.6; }
      .tips kbd { background: #eee; border: 1px solid #ccc; border-bottom-width: 2px; border-radius: 4px; padding: 0 5px; font-size: 11px; }
      .sticky-bar { position: sticky; top: 0; z-index: 30; height: 30px; background: #fff; border: 1px solid #d9dde3; border-radius: 10px; padding: 8px 14px; margin: 8px 0 8px; display: flex; gap: 14px; align-items: center; box-shadow: 0 2px 8px rgba(0,0,0,.08); }
      .sticky-bar .meter { flex: 1 1 140px; height: 8px; background: #e6e9ee; border-radius: 6px; overflow: hidden; }
      .sticky-bar .meter > span { display: block; height: 100%; width: 0; background: rgb(67,215,145); transition: width .2s; }
      .sticky-bar button { width: auto; height: 30px; padding: 0 14px; font-size: 13px; cursor: pointer; }
      .sticky-bar button:disabled { opacity: .45; cursor: default; }

      .tablewrap { background: #fff; border-radius: 10px; box-shadow: 0 1px 8px rgba(0,0,0,.08); padding: 4px 6px 8px; }
      table.btable { width: 100%; border-collapse: collapse; table-layout: fixed; }
      .btable th { position: sticky; top: 52px; z-index: 10; background: #f2f4f8; font-size: 12px; padding: 8px 2px; border-bottom: 2px solid #cfd5df; }
      .btable td { padding: 2px 3px; border-bottom: 1px solid #eef0f4; text-align: center; }
      .btable tr.complete td { background: #f3fcf7; }
      .btable tr:focus-within td { background: #eef4ff; }
      .btable .c-num { width: 34px; font-weight: bold; color: #555; }
      .btable .c-id { width: 86px; }
      .btable .c-name { width: auto; }
      .btable .c-money { width: 112px; }
      .btable .c-total { width: 104px; font-weight: bold; }
      .btable .c-del { width: 34px; }
      .btable input[type=text] { margin: 0; height: 30px; box-sizing: border-box; border-radius: 8px; padding: 0 8px; width: 100%; font-size: 14px; }
      .btable input.f-name { font-weight: bold; }
      .btable input.money { text-align: right; padding-right: 10px; scroll-margin-top: 110px; scroll-margin-bottom: 40px; }
      .btable input[tabindex="-1"] { background: #f4f5f7; border-color: #e1e3e8; }
      .btable .btn-remove { width: 26px; height: 26px; padding: 0; border-radius: 50%; background: #f1f1f1; border: 1px solid #ccc; box-shadow: none; color: #666; font-size: 11px; cursor: pointer; }
      .btable .btn-remove:hover { background: #ffd6d6; color: #b52535; }
      .btable tfoot td { border-top: 2px solid #cfd5df; font-weight: bold; padding: 8px 4px; background: #f8f9fb; }
      .btable tfoot .lbl { text-align: right; }
      input.bad { border-color: #dc3545 !important; background: #fff0f0 !important; }
      input.auto { background: #eef4ff !important; font-style: italic; }
      @media (max-width: 1000px) { .tablewrap { overflow-x: auto; } table.btable { min-width: 900px; } .btable th { position: static; } }
    </style>
  <link rel="stylesheet" href="/admin-theme.css"></head>
  <body>
   <div class="wrap">
    ${backButton('/admin/dashboard', 'Back to Dashboard')}
    <h1>💰 Bill Entry</h1>

    <div class="class-selection">
      <h3 style="margin-top:0;">Select Class for Bills</h3>
      <select id="classSelect">
        <option value="">-- Select a class --</option>
        ${billClassOptions}
      </select>
      <div id="classInfo" style="margin-top: 10px;"></div>
      <div id="classStudentsList" style="margin-top:10px; padding:10px 14px;"><p style="margin:0;">Select a class — all its students will be loaded automatically.</p></div>
    </div>

    <form action="/admin/submit-bills" method="POST" id="billForm" autocomplete="off">
      <input type="hidden" id="selectedClass" name="selectedClass" value="">
      <input type="hidden" id="term" name="term" value="${getCurrentTerm()}">

      <h2>Term &amp; Bill Details</h2>
      <div style="margin-bottom: 10px;">
        <label><input type="radio" name="termSelect" value="term1" ${getCurrentTerm() === 'term1' ? 'checked' : ''} style="width:auto;height:auto;margin:0 4px 0 0;"> Term 1 (First term bill)</label>
        <label style="margin-left: 20px;"><input type="radio" name="termSelect" value="term2" ${getCurrentTerm() === 'term2' ? 'checked' : ''} style="width:auto;height:auto;margin:0 4px 0 0;"> Term 2 (Second term bill)</label>
        <label style="margin-left: 20px;"><input type="radio" name="termSelect" value="term3" ${getCurrentTerm() === 'term3' ? 'checked' : ''} style="width:auto;height:auto;margin:0 4px 0 0;"> Term 3 (Third term bill)</label>
      </div>
      <div class="settings">
        <label>Feeding fee note (shown after the amount — clear it to hide)
          <input type="text" id="feedingNote" name="feeding_note" value="GHC 10 per day">
        </label>
        <label>Notes at the bottom of every bill (one per line)
          <textarea id="notes" name="notes" rows="4">Parents are reminded to pay at least half of the fees before or on reopening of school.
This terms P.T.A. comes off on the 20th of September, 2026, at 2:00 o'clock at the school's premises. Failure to attend will cost you a fine.</textarea>
        </label>
      </div>

      <div class="toolbar">
        <button type="button" class="btn-small" id="saveProgressBtn">💾 Save Progress</button>
        <label for="loadFileInput" class="filebtn">📂 Load Progress</label>
        <input type="file" id="loadFileInput" accept="application/json,.json" style="display:none;">
        <span id="saveStatus"></span>
      </div>

      <div class="defaults-box">
        <h3>⚡ Default fees <small>— optional. Fills every student's blank box; just type over any student who is different.</small></h3>
        <div class="defaults-grid">
          <label>School fees<input type="text" id="defSchoolFees" inputmode="decimal" placeholder="e.g. 350"></label>
          <label>Feeding fee<input type="text" id="defFeedingFee" inputmode="decimal" placeholder="e.g. 756"></label>
          <label>Exams<input type="text" id="defExams" inputmode="decimal" placeholder="e.g. 20"></label>
          <label>Arrears<input type="text" id="defArrears" inputmode="decimal" placeholder="e.g. 0"></label>
        </div>
      </div>

      <h2>Students</h2>
      <div class="tips">
        <b>Speed tips:</b> <kbd>Enter</kbd> = next box · <kbd>↑</kbd>/<kbd>↓</kbd> = same fee, previous/next student · paste a block of amounts copied from Excel into any fee box · use <b>✕</b> to leave a student out, or <b>Add another student</b> to include one.
      </div>
      <div class="sticky-bar" id="progressBar">
        <span id="progText">No students yet</span>
        <div class="meter"><span id="meterFill"></span></div>
        <button type="button" id="nextIncompleteBtn" disabled>Next incomplete ▶</button>
      </div>

      <div class="tablewrap">
        <table class="btable">
          <thead><tr>
            <th class="c-num">#</th><th class="c-id">ID</th><th class="c-name" style="text-align:left;">Name</th>
            <th class="c-money">School fees</th><th class="c-money">Feeding fee</th><th class="c-money">Exams</th><th class="c-money">Arrears</th>
            <th class="c-total">Total</th><th class="c-del"></th>
          </tr></thead>
          <tbody id="students"></tbody>
          <tfoot><tr>
            <td colspan="3" class="lbl">Class totals</td>
            <td id="sumSchool">0.00</td><td id="sumFeeding">0.00</td><td id="sumExams">0.00</td><td id="sumArrears">0.00</td>
            <td id="sumTotal">0.00</td><td></td>
          </tr></tfoot>
        </table>
      </div>

      <br>
      <button type="button" class="btn-small" id="addStudentBtn">➕ Add another student</button>
      <br><br>

      <div class="form-actions">
        <button type="button" class="btn-submit" id="submitBtn">✅ Generate &amp; Save Bills</button>
        <span class="warn-note">Each bill is saved to the student's page for the selected term, alongside that term's report (if there is one). Entering a bill again replaces only the earlier bill.</span>
      </div>

      <datalist id="dl-ids"></datalist>
    </form>
   </div>

    <script>
      var FIELDS = ['schoolFees', 'feedingFee', 'exams', 'arrears'];
      var form = document.getElementById('billForm');
      var classSelect = document.getElementById('classSelect');
      var studentsBody = document.getElementById('students');
      var progText = document.getElementById('progText');
      var meterFill = document.getElementById('meterFill');
      var nextBtn = document.getElementById('nextIncompleteBtn');
      var prevClass = '', dirty = false, progQueued = false, rosterAll = {};

      function escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
      }
      function rows() { return Array.prototype.slice.call(studentsBody.querySelectorAll('tr.srow')); }
      function val(id) { return document.getElementById(id).value.trim(); }
      function cleanMoney(s) {
        s = String(s).replace(/[^0-9.\\-]/g, '');
        var neg = s.charAt(0) === '-';
        s = s.replace(/-/g, '');
        var p = s.split('.'), out = p[0];
        if (p.length > 1) out += '.' + p.slice(1).join('').slice(0, 2);
        return (neg ? '-' : '') + out;
      }
      function validMoney(v) { return /^-?(\\d+\\.?\\d*|\\.\\d+)$/.test(v); }
      function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }

      // ════════════ Rows ════════════
      function rowHTML(stu, roster) {
        stu = stu || {};
        var tab = roster ? ' tabindex="-1"' : '', list = roster ? '' : ' list="dl-ids"';
        function m(name, req) {
          return '<td class="c-money"><input type="text" class="money" name="' + name + '[]" data-def="' + name + '" inputmode="decimal"' + (req ? ' required' : '') + ' value="' + escapeHtml(stu[name] === undefined ? '' : stu[name]) + '"></td>';
        }
        return '<tr class="srow">' +
          '<td class="c-num"></td>' +
          '<td class="c-id"><input type="text" class="f-id" name="studentId[]" placeholder="ID" required' + list + ' value="' + escapeHtml(stu.studentId || '') + '"' + tab + '></td>' +
          '<td class="c-name"><input type="text" class="f-name" name="name[]" placeholder="Full name" required value="' + escapeHtml(stu.name || '') + '"' + tab + '></td>' +
          m('schoolFees') + m('feedingFee') + m('exams') + m('arrears', true) +
          '<td class="c-total"></td>' +
          '<td class="c-del"><button type="button" class="btn-remove" title="Remove this student" tabindex="-1">✕</button></td></tr>';
      }
      function reindex() { rows().forEach(function(tr, i) { tr.querySelector('.c-num').textContent = i + 1; }); }
      function moneyInputs(tr) { return tr.querySelectorAll('input.money'); }
      function rowTouched(tr) {
        var m = moneyInputs(tr);
        for (var i = 0; i < m.length; i++) if (m[i].value !== '' && m[i].getAttribute('data-auto') !== '1') return true;
        return false;
      }
      function rowComplete(tr) {
        if (!tr.querySelector('.f-id').value.trim() || !tr.querySelector('.f-name').value.trim()) return false;
        var inputs = moneyInputs(tr);
        for (var i = 0; i < inputs.length; i++) {
          if (inputs[i].classList.contains('bad')) return false;
          if (inputs[i].hasAttribute('required') && inputs[i].value.trim() === '') return false;
        }
        return true;
      }
      function fmt(n) { return n.toFixed(2); }
      function recalc() {
        var sums = [0, 0, 0, 0];
        rows().forEach(function(tr) {
          var inputs = moneyInputs(tr), total = 0, any = false;
          Array.prototype.forEach.call(inputs, function(inp, k) {
            var n = validMoney(inp.value) ? num(inp.value) : 0;
            if (inp.value !== '') any = true;
            total += n; sums[k] += n;
          });
          tr.querySelector('.c-total').textContent = any ? fmt(total) : '';
        });
        document.getElementById('sumSchool').textContent = fmt(sums[0]);
        document.getElementById('sumFeeding').textContent = fmt(sums[1]);
        document.getElementById('sumExams').textContent = fmt(sums[2]);
        document.getElementById('sumArrears').textContent = fmt(sums[3]);
        document.getElementById('sumTotal').textContent = fmt(sums[0] + sums[1] + sums[2] + sums[3]);
      }
      function scheduleProgress() {
        if (progQueued) return;
        progQueued = true;
        (window.requestAnimationFrame || setTimeout)(function() { progQueued = false; updateProgress(); });
      }
      function updateProgress() {
        recalc();
        var rs = rows(), done = 0;
        rs.forEach(function(tr) {
          var ok = rowComplete(tr);
          tr.classList.toggle('complete', ok);
          if (ok) done++;
        });
        var total = rs.length;
        progText.textContent = total ? (done + ' of ' + total + ' students ready' + (done < total ? ' · ' + (total - done) + ' to go' : ' 🎉')) : 'No students yet';
        meterFill.style.width = total ? (done / total * 100) + '%' : '0';
        nextBtn.disabled = !total || done === total;
      }
      function defaultsMap() {
        return { schoolFees: val('defSchoolFees'), feedingFee: val('defFeedingFee'), exams: val('defExams'), arrears: val('defArrears') };
      }
      // Boxes the user has not typed in follow the default fees
      function applyDefaults() {
        var defs = defaultsMap();
        rows().forEach(function(tr) {
          Object.keys(defs).forEach(function(k) {
            var inp = tr.querySelector('[data-def="' + k + '"]');
            if (!inp) return;
            if (inp.getAttribute('data-auto') === '1') {
              inp.value = defs[k];
              if (defs[k] === '') { inp.setAttribute('data-auto', ''); inp.classList.remove('auto'); }
            } else if (inp.value === '' && defs[k] !== '') {
              inp.value = defs[k];
              inp.setAttribute('data-auto', '1');
              inp.classList.add('auto');
            }
          });
        });
      }
      function addRows(list, roster) {
        studentsBody.insertAdjacentHTML('beforeend', list.map(function(s) { return rowHTML(s, roster); }).join(''));
        reindex();
        applyDefaults();
        scheduleProgress();
      }
      function clearRows() { studentsBody.innerHTML = ''; scheduleProgress(); }

      // ════════════ Navigation ════════════
      function stops() {
        return Array.prototype.slice.call(form.querySelectorAll('#students input:not([type=hidden]):not([readonly]):not([disabled]), .defaults-grid input, #feedingNote')).filter(function(el) {
          return el.tabIndex >= 0 && el.offsetParent !== null;
        });
      }
      function focusEl(el) { el.focus(); if (el.select) el.select(); }
      function moveFocus(el, dir) {
        var s = stops(), i = s.indexOf(el), t = i < 0 ? null : s[i + dir];
        if (t) focusEl(t); else if (dir > 0) document.getElementById('submitBtn').focus();
      }
      form.addEventListener('keydown', function(e) {
        var t = e.target;
        if (e.key === 'Enter' && t.tagName === 'INPUT' && t.type !== 'radio') {
          if (t.hasAttribute('list')) {
            setTimeout(function() { moveFocus(t, e.shiftKey ? -1 : 1); }, 0);
          } else {
            e.preventDefault();
            moveFocus(t, e.shiftKey ? -1 : 1);
          }
        } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && t.classList && t.classList.contains('money')) {
          var tr = t.closest('tr'), rs = rows(), other = rs[rs.indexOf(tr) + (e.key === 'ArrowDown' ? 1 : -1)];
          if (other) {
            var k = Array.prototype.indexOf.call(moneyInputs(tr), t);
            e.preventDefault();
            focusEl(moneyInputs(other)[k]);
          }
        }
      });
      form.addEventListener('focusin', function(e) {
        if (e.target.classList && e.target.classList.contains('money')) e.target.select();
      });

      // ════════════ Input handling ════════════
      form.addEventListener('input', function(e) {
        var t = e.target;
        dirty = true;
        if (t.classList.contains('money') || /^def(SchoolFees|FeedingFee|Exams|Arrears)$/.test(t.id)) {
          var clean = cleanMoney(t.value);
          if (clean !== t.value) t.value = clean;
        }
        if (t.classList.contains('money')) {
          var bad = t.value !== '' && !validMoney(t.value);
          t.classList.toggle('bad', bad);
          t.setCustomValidity(bad ? 'Enter a valid amount' : '');
          if (t.getAttribute('data-auto') === '1') { t.setAttribute('data-auto', ''); t.classList.remove('auto'); }
        } else if (t.id === 'defSchoolFees' || t.id === 'defFeedingFee' || t.id === 'defExams' || t.id === 'defArrears') {
          applyDefaults();
        }
        scheduleProgress();
      });
      form.addEventListener('change', function(e) {
        var t = e.target;
        if (t.name === 'termSelect') document.getElementById('term').value = t.value;
        if (t.classList && t.classList.contains('f-id') && t.getAttribute('list')) {
          var found = rosterAll[t.value.trim()], nameInp = t.closest('tr').querySelector('.f-name');
          if (found && !nameInp.value.trim()) nameInp.value = found;
          scheduleProgress();
        }
      });
      form.addEventListener('paste', function(e) {
        var t = e.target;
        if (!t.classList || !t.classList.contains('money')) return;
        var text = (e.clipboardData || window.clipboardData).getData('text') || '';
        var lines = text.replace(/\\s+$/, '').split(/\\r?\\n/).map(function(l) {
          return l.split(/\\t|;|\\s+/).map(function(x) { return x.replace(/,/g, ''); }).filter(function(x) { return /^-?\\d+(\\.\\d+)?$/.test(x); });
        });
        var count = lines.reduce(function(n, l) { return n + l.length; }, 0);
        if (count <= 1) return;
        e.preventDefault();
        var rs = rows(), ri = rs.indexOf(t.closest('tr')), start = Array.prototype.indexOf.call(moneyInputs(t.closest('tr')), t), last = t;
        lines.forEach(function(tokens, r) {
          var tr = rs[ri + r];
          if (!tr) return;
          var inputs = moneyInputs(tr);
          tokens.forEach(function(tok, k) {
            var inp = inputs[(r === 0 ? start : 0) + k];
            if (!inp) return;
            inp.value = tok;
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            last = inp;
          });
        });
        focusEl(last);
      });

      // ════════════ Clicks ════════════
      studentsBody.addEventListener('click', function(e) {
        var b = e.target.closest ? e.target.closest('.btn-remove') : null;
        if (!b) return;
        var tr = b.closest('tr'), nm = tr.querySelector('.f-name').value || 'this student';
        if (rowTouched(tr) && !confirm('Remove ' + nm + ' and the amounts entered for them?')) return;
        tr.parentNode.removeChild(tr);
        reindex();
        scheduleProgress();
      });
      document.getElementById('addStudentBtn').addEventListener('click', function() {
        if (!document.getElementById('selectedClass').value) { alert('Please select a class first.'); return; }
        addRows([{}], false);
        var rs = rows(), first = rs[rs.length - 1].querySelector('.f-id');
        first.focus();
        first.scrollIntoView({ block: 'center' });
      });
      nextBtn.addEventListener('click', function() {
        var rs = rows(), start = 0, active = document.activeElement;
        var cur = active && active.closest ? active.closest('tr.srow') : null;
        if (cur) start = rs.indexOf(cur) + 1;
        var order = rs.slice(start).concat(rs.slice(0, start));
        for (var i = 0; i < order.length; i++) {
          if (rowComplete(order[i])) continue;
          var inputs = order[i].querySelectorAll('input[type=text]');
          for (var j = 0; j < inputs.length; j++) {
            if ((inputs[j].hasAttribute('required') && !inputs[j].value.trim()) || inputs[j].classList.contains('bad')) {
              inputs[j].focus();
              inputs[j].scrollIntoView({ block: 'center' });
              if (inputs[j].select) inputs[j].select();
              return;
            }
          }
        }
      });
      document.getElementById('submitBtn').addEventListener('click', function() {
        if (form.requestSubmit) form.requestSubmit();
        else if (preSubmit() && form.reportValidity()) { dirty = false; form.submit(); }
      });

      function preSubmit() {
        reindex();
        if (!document.getElementById('selectedClass').value) { alert('Please select a class first.'); return false; }
        var rs = rows();
        if (rs.length === 0) { alert('There are no students to bill.'); return false; }
        var seen = {};
        for (var i = 0; i < rs.length; i++) {
          var id = rs[i].querySelector('.f-id').value.trim();
          if (id && seen[id]) { alert('Student ID ' + id + ' appears more than once (rows ' + seen[id] + ' and ' + (i + 1) + '). Remove one of them.'); return false; }
          seen[id] = i + 1;
        }
        return true;
      }
      form.addEventListener('submit', function(e) {
        if (!preSubmit()) { e.preventDefault(); return; }
        dirty = false;
      });
      window.addEventListener('beforeunload', function(e) {
        if (dirty) { e.preventDefault(); e.returnValue = ''; }
      });

      // ════════════ Class selection → auto-load every student ════════════
      function setClassHeader(sel) {
        var infoDiv = document.getElementById('classInfo');
        if (sel) {
          var className = sel.replace(/^\\d+_/, '').replace(/_/g, ' ').toUpperCase();
          infoDiv.innerHTML = 'Selected: <strong>' + escapeHtml(className) + '</strong>';
        } else {
          infoDiv.innerHTML = '';
        }
      }
      function loadRoster(sel, thenRows) {
        var list = document.getElementById('classStudentsList');
        return fetch('/admin/get-class-students?class=' + encodeURIComponent(sel))
          .then(function(r) { return r.json(); })
          .then(function(data) {
            if (classSelect.value !== sel) return;
            var students = data.students || [];
            rosterAll = {};
            students.forEach(function(s) { rosterAll[s.id] = s.name; });
            document.getElementById('dl-ids').innerHTML = students.map(function(s) {
              return '<option value="' + escapeHtml(s.id) + '" label="' + escapeHtml(s.name) + '">';
            }).join('');
            if (!thenRows) return;
            if (students.length) {
              addRows(students.map(function(s) { return { studentId: s.id, name: s.name }; }), true);
              list.innerHTML = '<p style="margin:0;color:green;">✅ ' + students.length + ' student(s) loaded — enter their fees. Use ✕ to remove anyone, or “Add another student”.</p>';
              var first = studentsBody.querySelector('input.money');
              var defs = document.getElementById('defSchoolFees');
              if (document.activeElement === classSelect || document.activeElement === document.body) focusEl(defs.value ? first : defs);
            } else {
              list.innerHTML = '<p style="margin:0;">No existing students found in this class. Use “Add another student”.</p>';
            }
          })
          .catch(function(err) {
            console.error('Error fetching students:', err);
            if (thenRows) list.innerHTML = '<p style="margin:0;color:#b52535;">Error loading students.</p>';
          });
      }
      function updateFormForClass() {
        var sel = classSelect.value, list = document.getElementById('classStudentsList');
        document.getElementById('selectedClass').value = sel;
        setClassHeader(sel);
        clearRows();
        rosterAll = {};
        if (!sel) { list.innerHTML = '<p style="margin:0;">Select a class — all its students will be loaded automatically.</p>'; return; }
        list.innerHTML = '<p style="margin:0;">Loading students…</p>';
        loadRoster(sel, true);
      }
      classSelect.addEventListener('change', function() {
        if (rows().some(rowTouched) && !confirm('Changing the class will clear the amounts entered so far. Continue?')) {
          classSelect.value = prevClass;
          return;
        }
        prevClass = classSelect.value;
        updateFormForClass();
      });

      // ════════════ Save / Load progress (JSON file) ════════════
      function showSaveStatus(message) {
        var s = document.getElementById('saveStatus');
        s.textContent = message;
        setTimeout(function() { s.textContent = ''; }, 3000);
      }
      function collectStudents() {
        return rows().map(function(tr) {
          var g = function(n) { return tr.querySelector('[name="' + n + '[]"]').value; };
          return { studentId: g('studentId'), name: g('name'), schoolFees: g('schoolFees'), feedingFee: g('feedingFee'), exams: g('exams'), arrears: g('arrears') };
        });
      }
      function saveProgress() {
        var progress = {
          savedAt: new Date().toISOString(),
          class: classSelect.value,
          term: document.getElementById('term').value,
          feedingNote: document.getElementById('feedingNote').value,
          notes: document.getElementById('notes').value,
          defaults: defaultsMap(),
          students: collectStudents()
        };
        var blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = 'bill-progress-' + (classSelect.value || 'class') + '-' + new Date().toISOString().replace(/[:.]/g, '-') + '.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        dirty = false;
        showSaveStatus('Progress saved!');
      }
      function loadProgress(event) {
        var file = event.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function(e) {
          var progress;
          try { progress = JSON.parse(e.target.result); }
          catch (err) { alert('That file is not a valid saved-progress JSON file.'); return; }

          if (progress.class) {
            var found = Array.prototype.some.call(classSelect.options, function(o) { return o.value === progress.class; });
            if (!found) { alert('The class saved in this file (' + progress.class + ') is not available here.'); return; }
            classSelect.value = progress.class;
            prevClass = progress.class;
            document.getElementById('selectedClass').value = progress.class;
            setClassHeader(progress.class);
            document.getElementById('classStudentsList').innerHTML = '<p style="margin:0;color:green;">✅ Progress loaded.</p>';
            loadRoster(progress.class, false);
          }
          if (progress.term) {
            document.getElementById('term').value = progress.term;
            Array.prototype.forEach.call(document.querySelectorAll('input[name="termSelect"]'), function(r) { r.checked = (r.value === progress.term); });
          }
          if (progress.feedingNote !== undefined) document.getElementById('feedingNote').value = progress.feedingNote;
          if (progress.notes !== undefined) document.getElementById('notes').value = progress.notes;
          var d = progress.defaults || {};
          document.getElementById('defSchoolFees').value = d.schoolFees || '';
          document.getElementById('defFeedingFee').value = d.feedingFee || '';
          document.getElementById('defExams').value = d.exams || '';
          document.getElementById('defArrears').value = d.arrears || '';

          clearRows();
          var students = Array.isArray(progress.students) ? progress.students : [];
          // rows that already carry an ID behave like roster rows (ID/name skipped when tabbing)
          studentsBody.insertAdjacentHTML('beforeend', students.map(function(s) { return rowHTML(s, !!s.studentId); }).join(''));
          reindex();
          scheduleProgress();
          dirty = false;
          showSaveStatus('Progress loaded!');
          event.target.value = '';
        };
        reader.onerror = function() { alert('Could not read that file.'); };
        reader.readAsText(file);
      }
      document.getElementById('saveProgressBtn').addEventListener('click', saveProgress);
      document.getElementById('loadFileInput').addEventListener('change', loadProgress);
    </script>
  </body>
  </html>`);
});

// Handle bill submission (saves each student's bill to their user file for the chosen term)
app.post('/admin/submit-bills', (req, res) => {
  const username = req.session.user;
  if (!username || !users[username] || !users[username].isAdmin) return res.redirect('/login.html');

  const data = req.body;
  const toArr = v => v === undefined ? [] : (Array.isArray(v) ? v : [v]);
  const money = v => { const n = parseFloat(v); return isNaN(n) ? 0 : n; };

  const selectedClass = String(data.selectedClass || '');
  const term = termOrCurrent(data.term);
  const classDisplayName = selectedClass.replace(/^\d+_/, '').replace(/_/g, ' ').toUpperCase();
  const feedingNote = String(data.feeding_note || '').trim();
  const notes = String(data.notes || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  const ids = toArr(data.studentId);
  const names = toArr(data.name);
  const schoolFees = toArr(data.schoolFees);
  const feedingFees = toArr(data.feedingFee);
  const exams = toArr(data.exams);
  const arrears = toArr(data.arrears);

  if (ids.length === 0) return sendErrorPage(req, res, 400, 'No students were submitted. Go back and fill in at least one student.', 'Nothing to save');

  const students = ids.map((id, i) => {
    const b = {
      studentId: String(id).trim(),
      name: String(names[i] || '').trim(),
      schoolFees: money(schoolFees[i]),
      feedingFee: money(feedingFees[i]),
      exams: money(exams[i]),
      arrears: money(arrears[i])
    };
    b.total = b.schoolFees + b.feedingFee + b.exams + b.arrears;
    return b;
  });

  const ctx = { className: classDisplayName, termWord: BILL_TERM_WORDS[term], feedingNote, notes, logo: null };

  const reportResults = [];
  students.forEach(student => {
    const billHTML = generateBillHTML(student, ctx);
    const detail = `Total bill: GH₵ ${student.total.toFixed(2)}`;
    if (users[student.studentId]) {
      const updatedUserData = { ...users[student.studentId] };
      if (!updatedUserData.customHTML) updatedUserData.customHTML = {};
      updatedUserData.customHTML[term] = mergeTermSlot(updatedUserData.customHTML[term], 'bill', billHTML);
      const saved = saveUserToFile(student.studentId, updatedUserData);
      if (saved) {
        users[student.studentId] = updatedUserData;
        reportResults.push({ studentId: student.studentId, name: student.name, saved: true, detail });
        console.log(`[BILL SAVED] ${student.studentId} (${student.name}) saved to file in ${term}`);
      } else {
        reportResults.push({ studentId: student.studentId, name: student.name, saved: false, error: 'Failed to save to file' });
      }
    } else {
      reportResults.push({ studentId: student.studentId, name: student.name, saved: false, error: 'Student ID not found in system' });
      console.log(`[BILL WARNING] Student ${student.studentId} not found in system`);
    }
  });

  const classCtx = { ...ctx, logo: getBillLogoInfo() };
  const classBillHTML = generateBillClassHTML(students, classCtx);
  const safeClassName = classDisplayName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  const filename = `${safeClassName}_${term}_bills_${timestamp}.html`;
  const tempDir = path.join(__dirname, 'public', 'temp_reports');
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
  fs.writeFileSync(path.join(tempDir, filename), classBillHTML, 'utf8');

  const summaryHTML = generateSummaryHTML(classDisplayName, term, '', '', '', reportResults, filename, 'bill');
  publishSummary(req, res, summaryHTML, filename);
});

// ═══════════════════════════════════════════════════════════════
// NURSERY ASSESSMENT REPORTS
// ═══════════════════════════════════════════════════════════════

// Class files (in /users, without ".js") that count as Nursery. Add a new nursery class here.
const NURSERY_CLASS_FILES = ['1_little_daisy', '2_rose', '3_lily', '4_tulip_kg1', '5_sunflower_kg2'];

const NURSERY_CATEGORIES = [
  "Keeps self clean and follows rules of cleanliness. Eg. Washing hands",
  "Is the child active",
  "Keen participation in group activities",
  "Understand and speak English",
  "Listen to stories and recite them",
  "Play with other children and willing to share",
  "Can sing songs",
  "Can retain rhymes and recite them",
  "Can name and recognize colours and shapes",
  "Keen attitude towards lessons",
  "Can sound letters from 'a' to 'z'",
  "Can count from '0' to '30'",
  "Can trace a pattern",
  "Is child well-adjusted to start school"
];

const NURSERY_RATINGS = {
  A: { label: 'Always', color: '#27ae60' },
  S: { label: 'Sometimes', color: '#f39c12' },
  N: { label: 'No', color: '#e74c3c' }
};

// Escapes text for HTML. Backslash, backtick and "${" are also neutralised because
// report HTML is written into the student files inside a JavaScript template literal.
function safeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/\\/g, '&#92;').replace(/`/g, '&#96;').replace(/\$\{/g, '&#36;{');
}

// One child's report, inline-styled so it drops straight into the student dashboard.
function generateNurseryStudentReport(s, ctx) {
  const pct = ctx.totalDays > 0 ? Math.min(100, Math.round(s.present / ctx.totalDays * 100)) : 0;
  const cell = 'border: 1px solid #bdc3c7; padding: 10px;';
  const rows = s.assessments.map(a => {
    const m = NURSERY_RATINGS[a.rating];
    return `<tr>
<td style="${cell} text-align: left;">${safeHtml(a.category)}</td>
<td style="${cell} text-align: center; width: 150px;"><span style="display: inline-block; min-width: 100px; padding: 4px 8px; border-radius: 4px; font-weight: bold; color: #fff; background-color: ${m.color};">${a.rating} - ${m.label}</span></td>
</tr>`;
  }).join('\n');

  return `
<div class="nursery-report" style="background-color: #fff; border-radius: 10px; padding: 24px; text-align: left; color: #2c3e50; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
<div style="text-align: center; border-bottom: 3px solid #3498db; padding-bottom: 10px; margin-bottom: 16px;">
<h2 style="margin: 0; color: #2c3e50;">Early Childhood Development Assessment Report</h2>
<h3 style="margin: 6px 0 0; color: #7f8c8d;">${safeHtml(ctx.className)} - ${safeHtml(ctx.term.toUpperCase())}</h3>
</div>
<div style="background-color: #ecf0f1; padding: 12px 15px; border-radius: 8px; margin-bottom: 16px; overflow: hidden;">
<span style="font-size: 22px; font-weight: bold; color: #2c3e50;">${safeHtml(s.name)}</span>
<span style="float: right; font-size: 17px; color: #7f8c8d;">Index: ${safeHtml(s.studentId)}</span>
</div>
<h3 style="color: #34495e; margin: 16px 0 8px;">Developmental Assessment</h3>
<table style="width: 100%; border-collapse: collapse; margin: 8px 0 16px;">
<thead>
<tr>
<th style="${cell} text-align: left; background-color: #3498db; color: #fff;">Category</th>
<th style="${cell} text-align: center; background-color: #3498db; color: #fff; width: 150px;">Rating</th>
</tr>
</thead>
<tbody>
${rows}
</tbody>
</table>
<div style="background-color: #fff9e6; padding: 12px 15px; border-left: 4px solid #f1c40f; margin: 16px 0; font-style: italic;">
<strong>Class Teacher's Remarks:</strong> ${s.teacherRemarks ? safeHtml(s.teacherRemarks) : 'No remarks provided.'}
</div>
<div style="display: flex; flex-wrap: wrap; gap: 16px; margin-top: 16px;">
<div style="flex: 1 1 240px; background-color: #ecf0f1; padding: 12px 15px; border-radius: 8px;">
<h3 style="margin: 0 0 8px; color: #2c3e50; border-bottom: 2px solid #bdc3c7; padding-bottom: 5px;">Attendance</h3>
<p style="margin: 6px 0;"><strong>Days Present:</strong> ${s.present} out of ${ctx.totalDays}</p>
<div style="background-color: #fff; height: 16px; border-radius: 8px; overflow: hidden;"><div style="height: 100%; width: ${pct}%; background-color: #27ae60;"></div></div>
</div>
<div style="flex: 1 1 240px; background-color: #ecf0f1; padding: 12px 15px; border-radius: 8px;">
<h3 style="margin: 0 0 8px; color: #2c3e50; border-bottom: 2px solid #bdc3c7; padding-bottom: 5px;">Term Dates</h3>
<p style="margin: 6px 0;"><strong>Vacation Date:</strong> ${safeHtml(ctx.vacationDate) || 'Not specified'}</p>
<p style="margin: 6px 0;"><strong>Reopening Date:</strong> ${safeHtml(ctx.reopeningDate) || 'Not specified'}</p>
</div>
</div>
</div>`;
}

// Whole-class document (downloaded after submission) - one report per page.
function generateNurseryClassReportHTML(students, ctx) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${safeHtml(ctx.className)} - ${safeHtml(ctx.term.toUpperCase())} Assessment Report</title>
<style>
body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; background-color: #f5f5f5; }
.report-container { max-width: 1200px; margin: 0 auto; }
.student-report { margin-bottom: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); border-radius: 10px; page-break-after: always; }
@media print { body { background-color: white; padding: 0; } .student-report { box-shadow: none; margin: 0; } }
</style>
</head>
<body>
<div class="report-container">
${students.map(s => `<div class="student-report">${generateNurseryStudentReport(s, ctx)}</div>`).join('\n')}
</div>
</body>
</html>`;
}

// Admin Report Entry - Nursery
app.get('/admin/report-entry/nursery', (req, res) => {
  const username = req.session.user;
  const staff = reportStaff(req); if (!staff) return res.redirect('/login.html');

  const nurseryClassOptions = getClassNames()
    .filter(cls => NURSERY_CLASS_FILES.includes(cls.filename) && classAllowed(staff, cls.filename))
    .sort((a, b) => NURSERY_CLASS_FILES.indexOf(a.filename) - NURSERY_CLASS_FILES.indexOf(b.filename))
    .map(cls => `<option value="${cls.filename}">${cls.displayName} (${cls.studentIds.length} children)</option>`)
    .join('');

  res.send(`
  <!DOCTYPE html>
  <html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Nursery Report Entry</title>
    <link rel="stylesheet" href="/reportentry.css">
    <style>
      .wrap { max-width: 1250px; margin: 0 auto; padding: 0 12px 60px; }
      h2 { margin: 18px 0 8px; font-size: 1.25em; }

      /* ── Buttons ── */
      .btn-small { width: auto !important; height: 32px !important; padding: 0 16px; font-size: 13px; cursor: pointer; }
      .form-actions { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; margin-top: 10px; }
      .btn-submit { background: #c62828; color: #fff; border: none; border-radius: 35px; font-size: 16px; font-weight: bold; cursor: pointer; transition: background 0.2s, transform 0.15s; height: 50px; }
      .btn-submit:hover { background: #a31f1f; transform: translateY(-2px); }

      /* ── Class info row ── */
      .info-row { display: flex; flex-wrap: wrap; gap: 14px; align-items: flex-end; margin-bottom: 8px; }
      .info-row label { display: flex; flex-direction: column; gap: 3px; font-size: 12px; color: #555; }
      .info-row input[type=text], .info-row input[type=date] { width: 190px; height: 32px; margin: 0; padding: 0 12px; box-sizing: border-box; border-radius: 8px; }
      .info-row input[readonly] { background-color: #f0f0f0; }

      /* ── Legend / tips ── */
      .legend { display: flex; gap: 22px; flex-wrap: wrap; background: #fff; border-radius: 10px; padding: 8px 16px; margin: 8px 0 10px; box-shadow: 0 1px 6px rgba(0,0,0,.08); font-size: 13px; }
      .legend span { display: inline-flex; align-items: center; gap: 6px; }
      .legend i { display: inline-block; width: 18px; height: 18px; border-radius: 4px; }
      .tips { font-size: 12px; color: #5a6270; background: #fffdf3; border: 1px solid #f0e6b8; border-radius: 8px; padding: 6px 12px; margin-bottom: 12px; line-height: 1.6; }
      .tips kbd { background: #eee; border: 1px solid #ccc; border-bottom-width: 2px; border-radius: 4px; padding: 0 5px; font-size: 11px; }

      /* ── Progress bar ── */
      .sticky-bar { position: sticky; top: 0; z-index: 20; background: #fff; border: 1px solid #d9dde3; border-radius: 10px; padding: 8px 14px; margin: 8px 0 12px; display: flex; gap: 14px; align-items: center; flex-wrap: wrap; box-shadow: 0 2px 8px rgba(0,0,0,.08); }
      .sticky-bar .meter { flex: 1 1 140px; height: 8px; background: #e6e9ee; border-radius: 6px; overflow: hidden; }
      .sticky-bar .meter > span { display: block; height: 100%; width: 0; background: rgb(67,215,145); transition: width .2s; }
      .sticky-bar button { width: auto; height: 30px; padding: 0 14px; font-size: 13px; cursor: pointer; }
      .sticky-bar button:disabled { opacity: .45; cursor: default; }

      /* ── Student cards ── */
      .student-card { background: #fff; border: 1.5px solid #4e4e4e4d; border-left: 6px solid #f0ad4e; border-radius: 10px; padding: 10px 14px; margin-bottom: 14px; }
      .student-card.complete { border-left-color: rgb(67,215,145); }
      .card-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
      .card-head .num { font-weight: bold; min-width: 28px; color: #444; }
      .card-head .status { width: 20px; text-align: center; }
      .card-head .count { font-size: 12px; color: #777; white-space: nowrap; }
      .student-card input[type=text] { margin: 0; height: 30px; box-sizing: border-box; border-radius: 8px; padding: 0 10px; width: 100%; font-size: 14px; }
      .card-head .f-id { width: 110px; flex: 0 0 110px; }
      .card-head .f-name { flex: 1 1 200px; width: auto; font-weight: bold; }
      .card-head input[tabindex="-1"] { background: #f4f5f7; border-color: #e1e3e8; }
      .student-card .btn-remove { width: 28px; height: 28px; padding: 0; border-radius: 50%; background: #f1f1f1; border: 1px solid #ccc; box-shadow: none; color: #666; font-size: 12px; cursor: pointer; margin-left: auto; }
      .student-card .btn-remove:hover { background: #ffd6d6; color: #b52535; }
      .card-body { display: grid; grid-template-columns: 1fr; gap: 14px; }
      @media (min-width: 900px) { .card-body { grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); } }

      /* ── Rating rows ── */
      .quick { display: flex; gap: 6px; align-items: center; margin-bottom: 6px; font-size: 12px; color: #666; flex-wrap: wrap; }
      .student-card .qf { width: auto; height: 24px; padding: 0 12px; border-radius: 12px; font-size: 12px; font-weight: bold; color: #fff; border: none; box-shadow: none; cursor: pointer; }
      .qf.qA { background: #27ae60; } .qf.qS { background: #f39c12; } .qf.qN { background: #e74c3c; }
      .rate-row { display: flex; align-items: center; gap: 10px; padding: 3px 6px; border-radius: 8px; border-bottom: 1px solid #f0f0f0; }
      .rate-row:focus-within { background: #eef4ff; }
      .rate-label { flex: 1; font-size: 13px; line-height: 1.3; color: #333; }
      .rate-opts { position: relative; display: inline-flex; gap: 4px; flex-shrink: 0; }
      .rate-opts input { position: absolute; opacity: 0; width: 1px !important; height: 1px !important; margin: 0 !important; padding: 0; border: 0; scroll-margin-top: 90px; scroll-margin-bottom: 40px; }
      .pill { display: inline-block; min-width: 34px; text-align: center; padding: 4px 0; border-radius: 6px; font-weight: bold; font-size: 13px; cursor: pointer; background: #eceef1; color: #888; user-select: none; }
      .pill:hover { background: #dfe3e8; }
      .rate-opts input:checked + .pA { background: #27ae60; color: #fff; }
      .rate-opts input:checked + .pS { background: #f39c12; color: #fff; }
      .rate-opts input:checked + .pN { background: #e74c3c; color: #fff; }
      .rate-opts input:focus-visible + .pill { outline: 2px solid #c62828; outline-offset: 1px; }

      /* ── Side fields ── */
      .side { display: flex; flex-direction: column; gap: 10px; align-content: start; }
      .side label { font-size: 12px; color: #555; display: flex; flex-direction: column; gap: 3px; }
      .side .present-row { display: flex; align-items: center; gap: 8px; }
      .side .present-row input { width: 90px !important; }
      .side .of-total { font-size: 13px; color: #555; }
      input.bad { border-color: #dc3545 !important; background: #fff0f0 !important; }
    </style>
  <link rel="stylesheet" href="/admin-theme.css"></head>
  <body>
   <div class="wrap">
    ${backButton('/admin/report-entry', 'Back to Report Entry')}
    <h1>🧸 Nursery Assessment Report</h1>

    <div class="class-selection">
      <h3 style="margin-top:0;">Select Class for Report</h3>
      <select id="classSelect">
        <option value="">-- Select a class --</option>
        ${nurseryClassOptions}
      </select>
      <div id="classInfo" style="margin-top: 10px;"></div>
      <div id="classStudentsList" style="margin-top:10px; padding:10px 14px;"><p style="margin:0;">Select a class — all its children will be loaded automatically.</p></div>
    </div>

    <form action="/admin/submit-nursery-report" method="POST" id="classForm" autocomplete="off">
      <input type="hidden" id="selectedClass" name="selectedClass" value="">
      <input type="hidden" id="term" name="term" value="${getCurrentTerm()}">

      <h2>Term &amp; Class Info</h2>
      <div style="margin-bottom: 10px;">
        <label><input type="radio" name="termSelect" value="term1" ${getCurrentTerm() === 'term1' ? 'checked' : ''} style="width:auto;height:auto;margin:0 4px 0 0;"> Term 1</label>
        <label style="margin-left: 20px;"><input type="radio" name="termSelect" value="term2" ${getCurrentTerm() === 'term2' ? 'checked' : ''} style="width:auto;height:auto;margin:0 4px 0 0;"> Term 2</label>
        <label style="margin-left: 20px;"><input type="radio" name="termSelect" value="term3" ${getCurrentTerm() === 'term3' ? 'checked' : ''} style="width:auto;height:auto;margin:0 4px 0 0;"> Term 3</label>
      </div>
      <div class="info-row">
        <span id="classInfoFields"></span>
        <label>Total days<input type="text" id="totalDays" name="total_days" inputmode="numeric" placeholder="e.g. 60" required></label>
        <label>Vacation date<input type="date" name="vacation_date" required></label>
        <label>Reopening date<input type="date" name="reopening_date" required></label>
      </div>
      <p style="margin:0; font-size:12px; color:#5a6270;">Entered once here — applied to every child (no need to copy it from Student 1).</p>

      <h2>Children</h2>
      <div class="legend">
        <span><i style="background:#27ae60"></i> A – Always</span>
        <span><i style="background:#f39c12"></i> S – Sometimes</span>
        <span><i style="background:#e74c3c"></i> N – No</span>
      </div>
      <div class="tips">
        <b>Speed tips:</b> on any row press <kbd>A</kbd> <kbd>S</kbd> or <kbd>N</kbd> (or <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>) to rate it and jump to the next row · <kbd>↑</kbd>/<kbd>↓</kbd> move between rows · <kbd>Enter</kbd> = next field · use <b>Fill all</b> then change only the exceptions.
      </div>
      <div class="sticky-bar" id="progressBar">
        <span id="progText">No children yet</span>
        <div class="meter"><span id="meterFill"></span></div>
        <button type="button" id="nextIncompleteBtn" disabled>Next incomplete ▶</button>
      </div>
      <div id="students"></div>

      <button type="button" class="btn-small" id="addStudentBtn">➕ Add a child not in the list</button>
      <br><br>

      <div class="form-actions">
        <button type="button" class="btn-submit" id="submitBtn">✅ Submit Reports for Class</button>
      </div>

      <datalist id="dl-remarks"></datalist>
    </form>
   </div>

    <script>
      var CATEGORIES = ${JSON.stringify(NURSERY_CATEGORIES)};
      var form = document.getElementById('classForm');
      var classSelect = document.getElementById('classSelect');
      var studentsDiv = document.getElementById('students');
      var totalDaysInput = document.getElementById('totalDays');
      var progText = document.getElementById('progText');
      var meterFill = document.getElementById('meterFill');
      var nextBtn = document.getElementById('nextIncompleteBtn');
      var uidCounter = 0, prevClass = '', dirty = false, progQueued = false;

      var SUG = { remarks: ['Satisfactory work done.', 'Satisfactory performance.', 'Good performance. Keep it up.'] };

      function escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
      }
      function cards() { return Array.prototype.slice.call(studentsDiv.querySelectorAll('.student-card')); }

      // ════════════ Suggestions (learned from remarks typed this session) ════════════
      function renderSug(k) {
        var dl = document.getElementById('dl-' + k);
        if (dl) dl.innerHTML = SUG[k].map(function(v) { return '<option value="' + escapeHtml(v) + '">'; }).join('');
      }
      function learn(k, v) {
        v = (v || '').trim();
        if (!v || !SUG[k]) return;
        var a = SUG[k], i = a.indexOf(v);
        if (i > -1) a.splice(i, 1);
        a.unshift(v);
        if (a.length > 60) a.pop();
        renderSug(k);
      }
      renderSug('remarks');

      // ════════════ Cards ════════════
      function ratingRowHTML(uid, j) {
        var base = 'assessment_' + uid + '_' + j, id = 'r_' + uid + '_' + j + '_';
        function opt(v, cls, title) {
          return '<input type="radio" name="' + base + '" value="' + v + '" id="' + id + v + '" required>' +
                 '<label for="' + id + v + '" class="pill ' + cls + '" title="' + title + '">' + v + '</label>';
        }
        return '<div class="rate-row"><span class="rate-label">' + (j + 1) + '. ' + escapeHtml(CATEGORIES[j]) + '</span>' +
               '<span class="rate-opts">' + opt('A', 'pA', 'Always') + opt('S', 'pS', 'Sometimes') + opt('N', 'pN', 'No') + '</span></div>';
      }
      function cardHTML(stu, roster) {
        stu = stu || {};
        var uid = 'c' + (++uidCounter);
        var rows = '';
        for (var j = 0; j < CATEGORIES.length; j++) rows += ratingRowHTML(uid, j);
        return '<div class="student-card" data-uid="' + uid + '">' +
          '<div class="card-head"><span class="status">⏳</span><span class="num"></span>' +
            '<input type="hidden" name="uid[]" value="' + uid + '">' +
            '<input type="text" class="f-id" name="studentId[]" placeholder="Index / ID" required value="' + escapeHtml(stu.studentId || '') + '"' + (roster ? ' tabindex="-1"' : '') + '>' +
            '<input type="text" class="f-name" name="name[]" placeholder="Full name" required value="' + escapeHtml(stu.name || '') + '"' + (roster ? ' tabindex="-1"' : '') + '>' +
            '<span class="count">0/' + CATEGORIES.length + ' rated</span>' +
            '<button type="button" class="btn-remove" title="Remove this child" tabindex="-1">✕</button></div>' +
          '<div class="card-body"><div class="ratings">' +
            '<div class="quick">Fill all: ' +
              '<button type="button" class="qf qA" data-v="A" tabindex="-1">A</button>' +
              '<button type="button" class="qf qS" data-v="S" tabindex="-1">S</button>' +
              '<button type="button" class="qf qN" data-v="N" tabindex="-1">N</button>' +
              '<span>then change only the exceptions</span></div>' + rows +
          '</div><div class="side">' +
            '<label>Class teacher\\'s remarks<input type="text" name="teacherRemarks[]" list="dl-remarks"></label>' +
            '<label>Days present<span class="present-row"><input type="text" class="f-present" name="daysPresent[]" inputmode="numeric" required>' +
              '<span class="of-total"></span></span></label>' +
          '</div></div></div>';
      }
      function reindex() {
        cards().forEach(function(card, i) { card.querySelector('.num').textContent = (i + 1) + '.'; });
      }
      function ratedCount(card) { return card.querySelectorAll('.rate-row input:checked').length; }
      function cardTouched(card) {
        return ratedCount(card) > 0 || card.querySelector('[name="teacherRemarks[]"]').value !== '' || card.querySelector('.f-present').value !== '';
      }
      function totalDays() { return parseInt(totalDaysInput.value, 10) || 0; }
      function validatePresent(inp) {
        var v = inp.value === '' ? NaN : parseInt(inp.value, 10), total = totalDays();
        var bad = !isNaN(v) && total > 0 && v > total;
        inp.classList.toggle('bad', bad);
        inp.setCustomValidity(bad ? 'Days present cannot be greater than total days (' + total + ')' : '');
      }
      function refreshTotals() {
        var t = totalDays();
        cards().forEach(function(card) {
          card.querySelector('.of-total').textContent = t ? 'out of ' + t : '';
          validatePresent(card.querySelector('.f-present'));
        });
      }
      function cardComplete(card) {
        if (ratedCount(card) < CATEGORIES.length) return false;
        var req = card.querySelectorAll('input[type=text][required]');
        for (var i = 0; i < req.length; i++) {
          if (!req[i].value.trim() || req[i].classList.contains('bad')) return false;
        }
        return true;
      }
      function scheduleProgress() {
        if (progQueued) return;
        progQueued = true;
        (window.requestAnimationFrame || setTimeout)(function() { progQueued = false; updateProgress(); });
      }
      function updateProgress() {
        var cs = cards(), done = 0;
        cs.forEach(function(c) {
          var ok = cardComplete(c);
          c.classList.toggle('complete', ok);
          c.querySelector('.status').textContent = ok ? '✅' : '⏳';
          c.querySelector('.count').textContent = ratedCount(c) + '/' + CATEGORIES.length + ' rated';
          if (ok) done++;
        });
        var total = cs.length;
        progText.textContent = total ? (done + ' of ' + total + ' children complete' + (done < total ? ' · ' + (total - done) + ' to go' : ' 🎉')) : 'No children yet';
        meterFill.style.width = total ? (done / total * 100) + '%' : '0';
        nextBtn.disabled = !total || done === total;
      }
      function addCards(list, roster) {
        studentsDiv.insertAdjacentHTML('beforeend', list.map(function(s) { return cardHTML(s, roster); }).join(''));
        reindex();
        refreshTotals();
        scheduleProgress();
      }
      function clearCards() { studentsDiv.innerHTML = ''; scheduleProgress(); }

      // ════════════ Keyboard navigation ════════════
      function isRating(el) { return el.type === 'radio' && el.name && el.name.indexOf('assessment_') === 0; }
      function rowKey(el) { return isRating(el) ? el.closest('.rate-row').querySelector('input[value="A"]') : el; }
      // One "stop" per text field, and one per rating row (represented by its first radio)
      function stops() {
        return Array.prototype.slice.call(form.querySelectorAll('input:not([type=hidden]):not([readonly]):not([disabled])')).filter(function(el) {
          if (el.tabIndex < 0 || el.offsetParent === null) return false;
          if (el.type === 'radio') return isRating(el) && el.value === 'A';
          return true;
        });
      }
      function focusStop(el) {
        if (isRating(el)) {
          var chk = el.closest('.rate-row').querySelector('input:checked');
          (chk || el).focus();
        } else {
          el.focus();
          if (el.select) el.select();
        }
      }
      function moveFocus(el, dir) {
        var s = stops(), i = s.indexOf(rowKey(el)), t = i < 0 ? null : s[i + dir];
        if (t) focusStop(t);
        else if (dir > 0) document.getElementById('submitBtn').focus();
      }
      function selectRating(radio, v) {
        var r = radio.closest('.rate-row').querySelector('input[value="' + v + '"]');
        r.checked = true;
        r.dispatchEvent(new Event('change', { bubbles: true }));
      }
      var KEYMAP = { a: 'A', s: 'S', n: 'N', '1': 'A', '2': 'S', '3': 'N' };
      form.addEventListener('keydown', function(e) {
        var t = e.target;
        if (isRating(t)) {
          var k = KEYMAP[e.key.toLowerCase()];
          if (k && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); selectRating(t, k); moveFocus(t, 1); return; }
          if (e.key === 'Enter') { e.preventDefault(); moveFocus(t, e.shiftKey ? -1 : 1); return; }
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            var rows = Array.prototype.slice.call(form.querySelectorAll('.rate-row'));
            var i = rows.indexOf(t.closest('.rate-row')), target = rows[i + (e.key === 'ArrowDown' ? 1 : -1)];
            if (target) focusStop(target.querySelector('input[value="A"]'));
          }
          return;
        }
        if (e.key === 'Enter' && t.tagName === 'INPUT' && t.type !== 'radio') {
          if (t.hasAttribute('list')) {
            setTimeout(function() { moveFocus(t, e.shiftKey ? -1 : 1); }, 0);   // let a picked suggestion apply first
          } else {
            e.preventDefault();
            moveFocus(t, e.shiftKey ? -1 : 1);
          }
        }
      });

      // ════════════ Input handling ════════════
      form.addEventListener('input', function(e) {
        var t = e.target;
        dirty = true;
        if (t.classList.contains('f-present') || t.id === 'totalDays') {
          var clean = t.value.replace(/\\D/g, '');
          if (clean !== t.value) t.value = clean;
          if (t.id === 'totalDays') refreshTotals(); else validatePresent(t);
        }
        scheduleProgress();
      });
      form.addEventListener('change', function(e) {
        var t = e.target;
        if (t.name === 'termSelect') document.getElementById('term').value = t.value;
        if (t.hasAttribute && t.getAttribute('list') === 'dl-remarks') learn('remarks', t.value);
        if (isRating(t)) dirty = true;
        scheduleProgress();
      });

      // ════════════ Clicks ════════════
      studentsDiv.addEventListener('click', function(e) {
        var q = e.target.closest ? e.target.closest('.qf') : null;
        if (q) {
          var card = q.closest('.student-card');
          Array.prototype.forEach.call(card.querySelectorAll('.rate-row'), function(row) {
            row.querySelector('input[value="' + q.getAttribute('data-v') + '"]').checked = true;
          });
          dirty = true;
          scheduleProgress();
          return;
        }
        var b = e.target.closest ? e.target.closest('.btn-remove') : null;
        if (!b) return;
        var c = b.closest('.student-card');
        var nm = c.querySelector('.f-name').value || 'this child';
        if (cardTouched(c) && !confirm('Remove ' + nm + ' and the data entered for them?')) return;
        c.parentNode.removeChild(c);
        reindex();
        scheduleProgress();
      });
      document.getElementById('addStudentBtn').addEventListener('click', function() {
        if (!document.getElementById('selectedClass').value) { alert('Please select a class first.'); return; }
        addCards([{}], false);
        var c = cards(), first = c[c.length - 1].querySelector('.f-id');
        first.focus();
        first.scrollIntoView({ block: 'center' });
      });
      nextBtn.addEventListener('click', function() {
        var cs = cards(), start = 0, active = document.activeElement;
        var cur = active && active.closest ? active.closest('.student-card') : null;
        if (cur) start = cs.indexOf(cur) + 1;
        var order = cs.slice(start).concat(cs.slice(0, start));
        for (var i = 0; i < order.length; i++) {
          if (cardComplete(order[i])) continue;
          var rows = order[i].querySelectorAll('.rate-row');
          for (var j = 0; j < rows.length; j++) {
            if (!rows[j].querySelector('input:checked')) { var r = rows[j].querySelector('input[value="A"]'); r.focus(); r.scrollIntoView({ block: 'center' }); return; }
          }
          var req = order[i].querySelectorAll('input[type=text][required]');
          for (var k = 0; k < req.length; k++) {
            if (!req[k].value.trim() || req[k].classList.contains('bad')) { req[k].focus(); req[k].scrollIntoView({ block: 'center' }); if (req[k].select) req[k].select(); return; }
          }
        }
      });
      document.getElementById('submitBtn').addEventListener('click', function() {
        if (form.requestSubmit) form.requestSubmit();
        else if (preSubmit() && form.reportValidity()) { dirty = false; form.submit(); }
      });

      function preSubmit() {
        reindex();
        if (!document.getElementById('selectedClass').value) { alert('Please select a class first.'); return false; }
        if (cards().length === 0) { alert('There are no children to submit.'); return false; }
        return true;
      }
      form.addEventListener('submit', function(e) {
        if (!preSubmit()) { e.preventDefault(); return; }
        dirty = false;
      });
      window.addEventListener('beforeunload', function(e) {
        if (dirty) { e.preventDefault(); e.returnValue = ''; }
      });

      // ════════════ Class selection → auto-load every child ════════════
      function setClassHeader(sel) {
        var infoDiv = document.getElementById('classInfo'), fields = document.getElementById('classInfoFields');
        if (sel) {
          var className = sel.replace(/^\\d+_/, '').replace(/_/g, ' ').toUpperCase();
          fields.innerHTML = '<label>Class<input type="text" name="class" value="' + escapeHtml(className) + '" readonly></label>';
          infoDiv.innerHTML = 'Selected: <strong>' + escapeHtml(className) + '</strong>';
        } else {
          fields.innerHTML = '';
          infoDiv.innerHTML = '';
        }
      }
      function updateFormForClass() {
        var sel = classSelect.value;
        var list = document.getElementById('classStudentsList');
        document.getElementById('selectedClass').value = sel;
        setClassHeader(sel);
        clearCards();
        if (!sel) { list.innerHTML = '<p style="margin:0;">Select a class — all its children will be loaded automatically.</p>'; return; }
        list.innerHTML = '<p style="margin:0;">Loading children…</p>';
        fetch('/admin/get-class-students?class=' + encodeURIComponent(sel))
          .then(function(r) { return r.json(); })
          .then(function(data) {
            if (classSelect.value !== sel) return;
            var students = (data.students || []).map(function(s) { return { studentId: s.id, name: s.name }; });
            if (students.length) {
              addCards(students, true);
              list.innerHTML = '<p style="margin:0;color:green;">✅ ' + students.length + ' child(ren) loaded — rate each one and enter days present.</p>';
              if (!totalDaysInput.value && (document.activeElement === classSelect || document.activeElement === document.body)) totalDaysInput.focus();
            } else {
              list.innerHTML = '<p style="margin:0;">No existing children found in this class. Use “Add a child not in the list”.</p>';
            }
          })
          .catch(function(err) {
            console.error('Error fetching students:', err);
            list.innerHTML = '<p style="margin:0;color:#b52535;">Error loading children.</p>';
          });
      }
      classSelect.addEventListener('change', function() {
        if (cards().some(cardTouched) && !confirm('Changing the class will clear the children entered so far. Continue?')) {
          classSelect.value = prevClass;
          return;
        }
        prevClass = classSelect.value;
        updateFormForClass();
      });
    </script>
  </body>
  </html>`);
});

// Handle nursery assessment submission (saves each child's report to their user file)
app.post('/admin/submit-nursery-report', (req, res) => {
  const username = req.session.user;
  const staff = reportStaff(req); if (!staff) return res.redirect('/login.html');

  const data = req.body;
  const toArr = v => v === undefined ? [] : (Array.isArray(v) ? v : [v]);

  const selectedClass = String(data.selectedClass || '');
  const term = termOrCurrent(data.term);
  const classDisplayName = selectedClass.replace(/^\d+_/, '').replace(/_/g, ' ').toUpperCase();
  const totalDays = parseInt(data.total_days, 10) || 0;
  const vacationDate = String(data.vacation_date || '');
  const reopeningDate = String(data.reopening_date || '');
  const ctx = { className: classDisplayName, term, totalDays, vacationDate, reopeningDate };

  const ids = toArr(data.studentId);
  if (reportGuard(staff, res, selectedClass, ids)) return;
  const names = toArr(data.name);
  const uids = toArr(data.uid);
  const presents = toArr(data.daysPresent);
  const remarks = toArr(data.teacherRemarks);

  if (ids.length === 0) return sendErrorPage(req, res, 400, 'No children were submitted. Go back and fill in at least one student.', 'Nothing to save');

  const students = ids.map((id, i) => ({
    studentId: String(id).trim(),
    name: String(names[i] || '').trim(),
    assessments: NURSERY_CATEGORIES.map((category, j) => {
      const v = data[`assessment_${uids[i]}_${j}`];
      return { category, rating: NURSERY_RATINGS[v] ? v : 'N' };
    }),
    teacherRemarks: String(remarks[i] || '').trim(),
    present: Math.max(0, parseInt(presents[i], 10) || 0)
  }));

  const reportResults = [];
  students.forEach(student => {
    const reportHTML = generateNurseryStudentReport(student, ctx);
    if (users[student.studentId]) {
      const updatedUserData = { ...users[student.studentId] };
      if (!updatedUserData.customHTML) updatedUserData.customHTML = {};
      updatedUserData.customHTML[term] = mergeTermSlot(updatedUserData.customHTML[term], 'report', reportHTML);
      const saved = saveUserToFile(student.studentId, updatedUserData);
      if (saved) {
        users[student.studentId] = updatedUserData;
        reportResults.push({ studentId: student.studentId, name: student.name, saved: true });
        console.log(`[NURSERY REPORT SAVED] ${student.studentId} (${student.name}) saved to file in ${term}`);
      } else {
        reportResults.push({ studentId: student.studentId, name: student.name, saved: false, error: 'Failed to save to file' });
      }
    } else {
      reportResults.push({ studentId: student.studentId, name: student.name, saved: false, error: 'Student ID not found in system' });
      console.log(`[NURSERY REPORT WARNING] Student ${student.studentId} not found in system`);
    }
  });

  const classReportHTML = generateNurseryClassReportHTML(students, ctx);
  const safeClassName = classDisplayName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  const filename = `${safeClassName}_${term}_assessment_${timestamp}.html`;
  const tempDir = path.join(__dirname, 'public', 'temp_reports');
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
  fs.writeFileSync(path.join(tempDir, filename), classReportHTML, 'utf8');

  const summaryHTML = generateSummaryHTML(classDisplayName, term, totalDays, vacationDate, reopeningDate, reportResults, filename);
  publishSummary(req, res, summaryHTML, filename);
});

// ═══════════════════════════════════════════════════════════════
// JHS TERMINAL REPORTS
// ═══════════════════════════════════════════════════════════════

// Class files (in /users, without ".js") that count as JHS. Add a new JHS class here.
const JHS_CLASS_FILES = ['12_morning-glory_jhs1', '13_camellia_jhs2', '14_orchid_jhs3'];

const JHS_SUBJECTS = [
  "English Language",
  "Social Studies",
  "Integrated Science",
  "Mathematics",
  "Religious & Moral Education",
  "Computing",
  "Career Technology",
  "Twi",
  "Creative Arts"
];

const JHS_CORE_SUBJECTS = ["English Language", "Social Studies", "Integrated Science", "Mathematics"];

// NOTE: jhsGradeFromMark and jhsAggregate are also sent to the entry page (via toString),
// so the live preview always uses exactly the same rules as the saved report.
function jhsGradeFromMark(mark) {
  if (mark >= 80) return 1;
  if (mark >= 75) return 2;
  if (mark >= 70) return 3;
  if (mark >= 65) return 4;
  if (mark >= 60) return 5;
  if (mark >= 55) return 6;
  if (mark >= 50) return 7;
  if (mark >= 40) return 8;
  return 9;
}

// Aggregate = the 4 core grades + the best 2 grades among the other subjects (lower is better)
function jhsAggregate(subjects) {
  var sortedGrades = function(list) { return list.map(function(s) { return s.grade; }).sort(function(a, b) { return a - b; }); };
  var core = sortedGrades(subjects.filter(function(s) { return JHS_CORE_SUBJECTS.indexOf(s.name) !== -1; })).slice(0, 4);
  var others = sortedGrades(subjects.filter(function(s) { return JHS_CORE_SUBJECTS.indexOf(s.name) === -1; })).slice(0, 2);
  return core.concat(others).reduce(function(a, b) { return a + b; }, 0);
}

// One student's result slip, inline-styled so it drops straight into the student dashboard.
function generateJhsStudentReport(s, ctx) {
  const cell = 'border: 1px solid #333; padding: 8px;';
  const rows = s.subjects.map(sub => `<tr>
<td style="${cell} text-align: left;">${safeHtml(sub.name)}</td>
<td style="${cell} text-align: center;">${sub.mark}</td>
<td style="${cell} text-align: center; font-weight: bold;">${sub.grade}</td>
</tr>`).join('\n');

  return `
<div class="jhs-report" style="background-color: #fff; border-radius: 10px; padding: 24px; text-align: left; color: #222;">
<div style="text-align: center; margin-bottom: 24px; border-bottom: 2px solid #333; padding-bottom: 16px;">
<h2 style="margin: 10px 0; color: #555;">RESULT SLIP</h2>
<h3 style="margin: 5px 0; color: #777;">${safeHtml(ctx.className)} - ${safeHtml(ctx.term.toUpperCase())}</h3>
</div>
<h2 style="color: #333; margin-bottom: 15px;">${safeHtml(s.name)}</h2>
<table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 1px solid #333;">
<tr>
<td style="${cell} width: 50%; text-align: left;"><strong>Student ID:</strong> ${safeHtml(s.studentId)}</td>
<td style="${cell} width: 50%; text-align: left;"><strong>Position:</strong> ${s.position} out of ${ctx.totalStudents}</td>
</tr>
</table>
<table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
<thead>
<tr style="background-color: #f2f2f2;">
<th style="${cell} text-align: center;">Subject</th>
<th style="${cell} text-align: center;">Mark</th>
<th style="${cell} text-align: center;">Grade</th>
</tr>
</thead>
<tbody>
${rows}
</tbody>
</table>
<p style="font-size: 1.1em;"><strong>Aggregate:</strong> ${s.aggregate}</p>
</div>`;
}

// Whole-class document (downloaded after submission) - one result slip per page.
function generateJhsClassReportHTML(students, ctx) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${safeHtml(ctx.className)} - ${safeHtml(ctx.term.toUpperCase())} Report</title>
<style>
body { font-family: sans-serif; padding: 20px; background-color: #f5f5f5; }
.report-container { max-width: 900px; margin: 0 auto; }
.student-report { margin-bottom: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); border-radius: 10px; page-break-after: always; }
@media print { body { background-color: white; padding: 0; } .student-report { box-shadow: none; margin: 0; } }
</style>
</head>
<body>
<div class="report-container">
${students.map(s => `<div class="student-report">${generateJhsStudentReport(s, ctx)}</div>`).join('\n')}
</div>
</body>
</html>`;
}

// Admin Report Entry - JHS
app.get('/admin/report-entry/jhs', (req, res) => {
  const username = req.session.user;
  const staff = reportStaff(req); if (!staff) return res.redirect('/login.html');

  const jhsClassOptions = getClassNames()
    .filter(cls => JHS_CLASS_FILES.includes(cls.filename) && classAllowed(staff, cls.filename))
    .sort((a, b) => JHS_CLASS_FILES.indexOf(a.filename) - JHS_CLASS_FILES.indexOf(b.filename))
    .map(cls => `<option value="${cls.filename}">${cls.displayName} (${cls.studentIds.length} students)</option>`)
    .join('');

  const jhsShared = [
    `var JHS_SUBJECTS = ${JSON.stringify(JHS_SUBJECTS)};`,
    `var JHS_CORE_SUBJECTS = ${JSON.stringify(JHS_CORE_SUBJECTS)};`,
    jhsGradeFromMark.toString(),
    jhsAggregate.toString()
  ].join('\n');

  res.send(`
  <!DOCTYPE html>
  <html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>JHS Report Entry</title>
    <link rel="stylesheet" href="/reportentry.css">
    <style>
      .wrap { max-width: 1300px; margin: 0 auto; padding: 0 12px 60px; }
      h2 { margin: 18px 0 8px; font-size: 1.25em; }
      .btn-small { width: auto !important; height: 32px !important; padding: 0 16px; font-size: 13px; cursor: pointer; }
      .form-actions { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; margin-top: 10px; }
      .btn-submit { background: #c62828; color: #fff; border: none; border-radius: 35px; font-size: 16px; font-weight: bold; cursor: pointer; transition: background 0.2s, transform 0.15s; height: 50px; }
      .btn-submit:hover { background: #a31f1f; transform: translateY(-2px); }
      .info-row { display: flex; flex-wrap: wrap; gap: 14px; align-items: flex-end; margin-bottom: 8px; }
      .info-row label { display: flex; flex-direction: column; gap: 3px; font-size: 12px; color: #555; }
      .info-row input[type=text] { width: 190px; height: 32px; margin: 0; padding: 0 12px; box-sizing: border-box; border-radius: 8px; }
      .info-row input[readonly] { background-color: #f0f0f0; }

      .note { font-size: 12px; color: #5a6270; background: #f6f8fb; border: 1px solid #dde3ec; border-radius: 8px; padding: 6px 12px; margin-bottom: 8px; line-height: 1.6; }
      .tips { font-size: 12px; color: #5a6270; background: #fffdf3; border: 1px solid #f0e6b8; border-radius: 8px; padding: 6px 12px; margin-bottom: 12px; line-height: 1.6; }
      .tips kbd { background: #eee; border: 1px solid #ccc; border-bottom-width: 2px; border-radius: 4px; padding: 0 5px; font-size: 11px; }

      .sticky-bar { position: sticky; top: 0; z-index: 30; height: 30px; background: #fff; border: 1px solid #d9dde3; border-radius: 10px; padding: 8px 14px; margin: 8px 0 8px; display: flex; gap: 14px; align-items: center; box-shadow: 0 2px 8px rgba(0,0,0,.08); }
      .sticky-bar .meter { flex: 1 1 140px; height: 8px; background: #e6e9ee; border-radius: 6px; overflow: hidden; }
      .sticky-bar .meter > span { display: block; height: 100%; width: 0; background: rgb(67,215,145); transition: width .2s; }
      .sticky-bar button { width: auto; height: 30px; padding: 0 14px; font-size: 13px; cursor: pointer; }
      .sticky-bar button:disabled { opacity: .45; cursor: default; }

      /* ── Marks grid ── */
      .tablewrap { background: #fff; border-radius: 10px; box-shadow: 0 1px 8px rgba(0,0,0,.08); padding: 4px 6px 8px; }
      table.jtable { width: 100%; border-collapse: collapse; table-layout: fixed; }
      .jtable th { position: sticky; top: 52px; z-index: 10; background: #f2f4f8; font-size: 11px; line-height: 1.15; padding: 6px 2px; border-bottom: 2px solid #cfd5df; vertical-align: bottom; }
      .jtable th.core { background: #e8f1ff; }
      .jtable th small { display: block; color: #3b6fd4; font-weight: normal; }
      .jtable td { padding: 2px 2px; border-bottom: 1px solid #eef0f4; text-align: center; }
      .jtable tr.complete td { background: #f3fcf7; }
      .jtable tr:focus-within td { background: #eef4ff; }
      .jtable .c-num { width: 34px; font-weight: bold; color: #555; }
      .jtable .c-id { width: 82px; }
      .jtable .c-name { width: 170px; }
      .jtable .c-mark { width: auto; white-space: nowrap; }
      .jtable .c-agg, .jtable .c-pos { width: 56px; font-weight: bold; }
      .jtable .c-del { width: 34px; }
      .jtable input[type=text] { margin: 0; height: 30px; box-sizing: border-box; border-radius: 8px; padding: 0 8px; width: 100%; font-size: 14px; }
      .jtable input.f-name { font-weight: bold; }
      .jtable input[tabindex="-1"] { background: #f4f5f7; border-color: #e1e3e8; }
      .jtable input.mark { width: 48px; text-align: center; padding: 0 2px; scroll-margin-top: 110px; scroll-margin-bottom: 40px; }
      .jtable .g { display: inline-block; min-width: 18px; margin-left: 3px; font-size: 11px; font-weight: bold; border-radius: 4px; padding: 1px 3px; color: #fff; vertical-align: middle; }
      .jtable .g:empty { display: none; }
      .g.hi { background: #27ae60; } .g.mid { background: #f39c12; } .g.lo { background: #e74c3c; }
      .jtable .btn-remove { width: 26px; height: 26px; padding: 0; border-radius: 50%; background: #f1f1f1; border: 1px solid #ccc; box-shadow: none; color: #666; font-size: 11px; cursor: pointer; }
      .jtable .btn-remove:hover { background: #ffd6d6; color: #b52535; }
      input.bad { border-color: #dc3545 !important; background: #fff0f0 !important; }
      @media (max-width: 1150px) { .tablewrap { overflow-x: auto; } table.jtable { min-width: 1080px; } .jtable th { position: static; } }
    </style>
  <link rel="stylesheet" href="/admin-theme.css"></head>
  <body>
   <div class="wrap">
    ${backButton('/admin/report-entry', 'Back to Report Entry')}
    <h1>🎓 JHS Terminal Report</h1>

    <div class="class-selection">
      <h3 style="margin-top:0;">Select Class for Report</h3>
      <select id="classSelect">
        <option value="">-- Select a class --</option>
        ${jhsClassOptions}
      </select>
      <div id="classInfo" style="margin-top: 10px;"></div>
      <div id="classStudentsList" style="margin-top:10px; padding:10px 14px;"><p style="margin:0;">Select a class — all its students will be loaded automatically.</p></div>
    </div>

    <form action="/admin/submit-jhs-report" method="POST" id="classForm" autocomplete="off">
      <input type="hidden" id="selectedClass" name="selectedClass" value="">
      <input type="hidden" id="term" name="term" value="${getCurrentTerm()}">

      <h2>Term</h2>
      <div style="margin-bottom: 10px;">
        <label><input type="radio" name="termSelect" value="term1" ${getCurrentTerm() === 'term1' ? 'checked' : ''} style="width:auto;height:auto;margin:0 4px 0 0;"> Term 1</label>
        <label style="margin-left: 20px;"><input type="radio" name="termSelect" value="term2" ${getCurrentTerm() === 'term2' ? 'checked' : ''} style="width:auto;height:auto;margin:0 4px 0 0;"> Term 2</label>
        <label style="margin-left: 20px;"><input type="radio" name="termSelect" value="term3" ${getCurrentTerm() === 'term3' ? 'checked' : ''} style="width:auto;height:auto;margin:0 4px 0 0;"> Term 3</label>
        <span id="classInfoFields" style="margin-left:24px;"></span>
      </div>

      <h2>Marks</h2>
      <div class="note">
        <b>Grades:</b> 80+ = 1 · 75 = 2 · 70 = 3 · 65 = 4 · 60 = 5 · 55 = 6 · 50 = 7 · 40 = 8 · below 40 = 9 &nbsp;|&nbsp;
        <b>Aggregate</b> = the 4 core subjects + the best 2 other subjects (lower is better). Position goes to the lowest aggregate.
      </div>
      <div class="tips">
        <b>Speed tips:</b> type a mark — it jumps to the next box on its own (press <kbd>Enter</kbd> after a single digit) · <kbd>↑</kbd>/<kbd>↓</kbd> = same subject, previous/next student · paste a block of marks copied from Excel into any box.
      </div>
      <div class="sticky-bar" id="progressBar">
        <span id="progText">No students yet</span>
        <div class="meter"><span id="meterFill"></span></div>
        <button type="button" id="nextIncompleteBtn" disabled>Next incomplete ▶</button>
      </div>

      <div class="tablewrap">
        <table class="jtable">
          <thead><tr id="headRow"></tr></thead>
          <tbody id="students"></tbody>
        </table>
      </div>

      <br>
      <button type="button" class="btn-small" id="addStudentBtn">➕ Add a student not in the list</button>
      <br><br>

      <div class="form-actions">
        <button type="button" class="btn-submit" id="submitBtn">✅ Submit Reports for Class</button>
      </div>
    </form>
   </div>

    <script>
      ${jhsShared}

      var form = document.getElementById('classForm');
      var classSelect = document.getElementById('classSelect');
      var studentsBody = document.getElementById('students');
      var progText = document.getElementById('progText');
      var meterFill = document.getElementById('meterFill');
      var nextBtn = document.getElementById('nextIncompleteBtn');
      var uidCounter = 0, prevClass = '', dirty = false, progQueued = false;

      function escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
      }
      function rows() { return Array.prototype.slice.call(studentsBody.querySelectorAll('tr.srow')); }

      // ════════════ Header ════════════
      (function buildHeader() {
        var h = '<th class="c-num">#</th><th class="c-id">ID</th><th class="c-name" style="text-align:left;">Name</th>';
        JHS_SUBJECTS.forEach(function(s) {
          var core = JHS_CORE_SUBJECTS.indexOf(s) !== -1;
          h += '<th class="c-mark' + (core ? ' core' : '') + '">' + escapeHtml(s) + (core ? '<small>core</small>' : '') + '</th>';
        });
        h += '<th class="c-agg" title="Aggregate (shown when all 9 marks are in)">Agg.</th><th class="c-pos" title="Position (updates as students are completed)">Pos.</th><th class="c-del"></th>';
        document.getElementById('headRow').innerHTML = h;
      })();

      // ════════════ Rows ════════════
      function rowHTML(stu, roster) {
        stu = stu || {};
        var uid = 'r' + (++uidCounter), tab = roster ? ' tabindex="-1"' : '';
        var marks = '';
        for (var j = 0; j < JHS_SUBJECTS.length; j++) {
          marks += '<td class="c-mark"><input type="text" class="mark" name="mark_' + uid + '_' + j + '" data-j="' + j + '" inputmode="numeric" maxlength="3" required title="' + escapeHtml(JHS_SUBJECTS[j]) + '"><span class="g"></span></td>';
        }
        return '<tr class="srow" data-uid="' + uid + '">' +
          '<td class="c-num"></td>' +
          '<td class="c-id"><input type="hidden" name="uid[]" value="' + uid + '"><input type="text" class="f-id" name="studentId[]" placeholder="ID" required value="' + escapeHtml(stu.studentId || '') + '"' + tab + '></td>' +
          '<td class="c-name"><input type="text" class="f-name" name="name[]" placeholder="Full name" required value="' + escapeHtml(stu.name || '') + '"' + tab + '></td>' +
          marks +
          '<td class="c-agg">–</td><td class="c-pos">–</td>' +
          '<td class="c-del"><button type="button" class="btn-remove" title="Remove this student" tabindex="-1">✕</button></td></tr>';
      }
      function reindex() {
        rows().forEach(function(tr, i) { tr.querySelector('.c-num').textContent = i + 1; });
      }
      function markInputs(tr) { return tr.querySelectorAll('input.mark'); }
      function rowTouched(tr) {
        var m = markInputs(tr);
        for (var i = 0; i < m.length; i++) if (m[i].value !== '') return true;
        return false;
      }
      function rowMarks(tr) {
        return Array.prototype.map.call(markInputs(tr), function(inp) {
          var v = inp.value === '' ? NaN : parseInt(inp.value, 10);
          return (isNaN(v) || v > 100) ? NaN : v;
        });
      }
      function rowComplete(tr) {
        if (!tr.querySelector('.f-id').value.trim() || !tr.querySelector('.f-name').value.trim()) return false;
        return rowMarks(tr).every(function(v) { return !isNaN(v); });
      }

      // Grades, aggregates and positions — same functions the server uses
      function recalc() {
        var list = [];
        rows().forEach(function(tr, i) {
          var marks = rowMarks(tr);
          Array.prototype.forEach.call(markInputs(tr), function(inp, j) {
            var g = tr.querySelectorAll('.g')[j];
            if (isNaN(marks[j])) { g.textContent = ''; g.className = 'g'; return; }
            var gr = jhsGradeFromMark(marks[j]);
            g.textContent = gr;
            g.className = 'g ' + (gr <= 3 ? 'hi' : gr <= 6 ? 'mid' : 'lo');
          });
          var ready = marks.every(function(v) { return !isNaN(v); });
          tr.querySelector('.c-agg').textContent = '–';
          tr.querySelector('.c-pos').textContent = '–';
          if (ready) {
            var subjects = JHS_SUBJECTS.map(function(n, j) { return { name: n, grade: jhsGradeFromMark(marks[j]) }; });
            list.push({ tr: tr, agg: jhsAggregate(subjects), i: i });
          }
        });
        list.sort(function(a, b) { return a.agg - b.agg || a.i - b.i; });
        list.forEach(function(x, idx) {
          x.tr.querySelector('.c-agg').textContent = x.agg;
          x.tr.querySelector('.c-pos').textContent = idx + 1;
        });
      }
      function scheduleProgress() {
        if (progQueued) return;
        progQueued = true;
        (window.requestAnimationFrame || setTimeout)(function() { progQueued = false; updateProgress(); });
      }
      function updateProgress() {
        recalc();
        var rs = rows(), done = 0;
        rs.forEach(function(tr) {
          var ok = rowComplete(tr);
          tr.classList.toggle('complete', ok);
          if (ok) done++;
        });
        var total = rs.length;
        progText.textContent = total ? (done + ' of ' + total + ' students complete' + (done < total ? ' · ' + (total - done) + ' to go' : ' 🎉')) : 'No students yet';
        meterFill.style.width = total ? (done / total * 100) + '%' : '0';
        nextBtn.disabled = !total || done === total;
      }
      function addRows(list, roster) {
        studentsBody.insertAdjacentHTML('beforeend', list.map(function(s) { return rowHTML(s, roster); }).join(''));
        reindex();
        scheduleProgress();
      }
      function clearRows() { studentsBody.innerHTML = ''; scheduleProgress(); }

      // ════════════ Navigation ════════════
      function stops() {
        return Array.prototype.slice.call(form.querySelectorAll('input:not([type=hidden]):not([type=radio]):not([readonly]):not([disabled])')).filter(function(el) {
          return el.tabIndex >= 0 && el.offsetParent !== null;
        });
      }
      function focusEl(el) { el.focus(); if (el.select) el.select(); }
      function moveFocus(el, dir) {
        var s = stops(), i = s.indexOf(el), t = i < 0 ? null : s[i + dir];
        if (t) focusEl(t); else if (dir > 0) document.getElementById('submitBtn').focus();
      }
      form.addEventListener('keydown', function(e) {
        var t = e.target;
        if (e.key === 'Enter' && t.tagName === 'INPUT' && t.type !== 'radio') {
          e.preventDefault();
          moveFocus(t, e.shiftKey ? -1 : 1);
        } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && t.classList && t.classList.contains('mark')) {
          var tr = t.closest('tr'), rs = rows(), other = rs[rs.indexOf(tr) + (e.key === 'ArrowDown' ? 1 : -1)];
          if (other) { e.preventDefault(); focusEl(other.querySelectorAll('input.mark')[parseInt(t.getAttribute('data-j'), 10)]); }
        }
      });
      form.addEventListener('focusin', function(e) {
        if (e.target.classList && e.target.classList.contains('mark')) e.target.select();
      });

      // ════════════ Input handling ════════════
      form.addEventListener('input', function(e) {
        var t = e.target;
        dirty = true;
        if (t.classList.contains('mark')) {
          var clean = t.value.replace(/\\D/g, '').replace(/^0+(?=\\d)/, '');
          if (clean !== t.value) t.value = clean;
          var v = t.value === '' ? NaN : parseInt(t.value, 10);
          var bad = !isNaN(v) && v > 100;
          t.classList.toggle('bad', bad);
          t.setCustomValidity(bad ? 'Marks cannot be more than 100' : '');
          var typed = e.inputType && e.inputType.indexOf('insert') === 0 && e.inputType !== 'insertFromPaste';
          // jump on when the mark cannot get any longer: 3 digits, or 2 digits above 10 (10 could still become 100)
          if (typed && !bad && t.value !== '' && (t.value.length >= 3 || (t.value.length === 2 && v > 10))) moveFocus(t, 1);
        }
        scheduleProgress();
      });
      form.addEventListener('change', function(e) {
        if (e.target.name === 'termSelect') document.getElementById('term').value = e.target.value;
      });
      form.addEventListener('paste', function(e) {
        var t = e.target;
        if (!t.classList || !t.classList.contains('mark')) return;
        var text = (e.clipboardData || window.clipboardData).getData('text') || '';
        var lines = text.replace(/\\s+$/, '').split(/\\r?\\n/).map(function(l) {
          return l.split(/\\t|,|;|\\s+/).filter(function(x) { return /^\\d{1,3}$/.test(x); });   // only numbers (IDs/names in the paste are skipped)
        });
        var count = lines.reduce(function(n, l) { return n + l.length; }, 0);
        if (count <= 1) return;
        e.preventDefault();
        var rs = rows(), ri = rs.indexOf(t.closest('tr')), start = parseInt(t.getAttribute('data-j'), 10), last = t;
        lines.forEach(function(tokens, r) {
          var tr = rs[ri + r];
          if (!tr) return;
          var inputs = markInputs(tr);
          tokens.forEach(function(tok, k) {
            var inp = inputs[(r === 0 ? start : 0) + k];
            if (!inp) return;
            inp.value = tok;
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            last = inp;
          });
        });
        focusEl(last);
      });

      // ════════════ Clicks ════════════
      studentsBody.addEventListener('click', function(e) {
        var b = e.target.closest ? e.target.closest('.btn-remove') : null;
        if (!b) return;
        var tr = b.closest('tr'), nm = tr.querySelector('.f-name').value || 'this student';
        if (rowTouched(tr) && !confirm('Remove ' + nm + ' and the marks entered for them?')) return;
        tr.parentNode.removeChild(tr);
        reindex();
        scheduleProgress();
      });
      document.getElementById('addStudentBtn').addEventListener('click', function() {
        if (!document.getElementById('selectedClass').value) { alert('Please select a class first.'); return; }
        addRows([{}], false);
        var rs = rows(), first = rs[rs.length - 1].querySelector('.f-id');
        first.focus();
        first.scrollIntoView({ block: 'center' });
      });
      nextBtn.addEventListener('click', function() {
        var rs = rows(), start = 0, active = document.activeElement;
        var cur = active && active.closest ? active.closest('tr.srow') : null;
        if (cur) start = rs.indexOf(cur) + 1;
        var order = rs.slice(start).concat(rs.slice(0, start));
        for (var i = 0; i < order.length; i++) {
          if (rowComplete(order[i])) continue;
          var inputs = order[i].querySelectorAll('input[type=text]');
          for (var j = 0; j < inputs.length; j++) {
            var v = inputs[j].value.trim();
            if (!v || inputs[j].classList.contains('bad')) {
              inputs[j].focus();
              inputs[j].scrollIntoView({ block: 'center' });
              if (inputs[j].select) inputs[j].select();
              return;
            }
          }
        }
      });
      document.getElementById('submitBtn').addEventListener('click', function() {
        if (form.requestSubmit) form.requestSubmit();
        else if (preSubmit() && form.reportValidity()) { dirty = false; form.submit(); }
      });

      function preSubmit() {
        reindex();
        if (!document.getElementById('selectedClass').value) { alert('Please select a class first.'); return false; }
        if (rows().length === 0) { alert('There are no students to submit.'); return false; }
        return true;
      }
      form.addEventListener('submit', function(e) {
        if (!preSubmit()) { e.preventDefault(); return; }
        dirty = false;
      });
      window.addEventListener('beforeunload', function(e) {
        if (dirty) { e.preventDefault(); e.returnValue = ''; }
      });

      // ════════════ Class selection → auto-load every student ════════════
      function setClassHeader(sel) {
        var infoDiv = document.getElementById('classInfo'), fields = document.getElementById('classInfoFields');
        if (sel) {
          var className = sel.replace(/^\\d+_/, '').replace(/_/g, ' ').toUpperCase();
          fields.innerHTML = '<input type="text" name="class" value="' + escapeHtml(className) + '" readonly style="background-color:#f0f0f0;width:200px;height:28px;margin:0;padding:0 10px;box-sizing:border-box;border-radius:8px;">';
          infoDiv.innerHTML = 'Selected: <strong>' + escapeHtml(className) + '</strong>';
        } else {
          fields.innerHTML = '';
          infoDiv.innerHTML = '';
        }
      }
      function updateFormForClass() {
        var sel = classSelect.value, list = document.getElementById('classStudentsList');
        document.getElementById('selectedClass').value = sel;
        setClassHeader(sel);
        clearRows();
        if (!sel) { list.innerHTML = '<p style="margin:0;">Select a class — all its students will be loaded automatically.</p>'; return; }
        list.innerHTML = '<p style="margin:0;">Loading students…</p>';
        fetch('/admin/get-class-students?class=' + encodeURIComponent(sel))
          .then(function(r) { return r.json(); })
          .then(function(data) {
            if (classSelect.value !== sel) return;
            var students = (data.students || []).map(function(s) { return { studentId: s.id, name: s.name }; });
            if (students.length) {
              addRows(students, true);
              list.innerHTML = '<p style="margin:0;color:green;">✅ ' + students.length + ' student(s) loaded — just enter the marks.</p>';
              var first = studentsBody.querySelector('input.mark');
              if (first && (document.activeElement === classSelect || document.activeElement === document.body)) focusEl(first);
            } else {
              list.innerHTML = '<p style="margin:0;">No existing students found in this class. Use “Add a student not in the list”.</p>';
            }
          })
          .catch(function(err) {
            console.error('Error fetching students:', err);
            list.innerHTML = '<p style="margin:0;color:#b52535;">Error loading students.</p>';
          });
      }
      classSelect.addEventListener('change', function() {
        if (rows().some(rowTouched) && !confirm('Changing the class will clear the marks entered so far. Continue?')) {
          classSelect.value = prevClass;
          return;
        }
        prevClass = classSelect.value;
        updateFormForClass();
      });
    </script>
  </body>
  </html>`);
});

// Handle JHS submission (saves each student's result slip to their user file)
app.post('/admin/submit-jhs-report', (req, res) => {
  const username = req.session.user;
  const staff = reportStaff(req); if (!staff) return res.redirect('/login.html');

  const data = req.body;
  const toArr = v => v === undefined ? [] : (Array.isArray(v) ? v : [v]);

  const selectedClass = String(data.selectedClass || '');
  const term = termOrCurrent(data.term);
  const classDisplayName = selectedClass.replace(/^\d+_/, '').replace(/_/g, ' ').toUpperCase();

  const ids = toArr(data.studentId);
  if (reportGuard(staff, res, selectedClass, ids)) return;
  const names = toArr(data.name);
  const uids = toArr(data.uid);

  if (ids.length === 0) return sendErrorPage(req, res, 400, 'No students were submitted. Go back and fill in at least one student.', 'Nothing to save');

  const students = ids.map((id, i) => {
    const subjects = JHS_SUBJECTS.map((name, j) => {
      let mark = parseInt(data[`mark_${uids[i]}_${j}`], 10);
      if (isNaN(mark) || mark < 0) mark = 0;
      if (mark > 100) mark = 100;
      return { name, mark, grade: jhsGradeFromMark(mark) };
    });
    return { studentId: String(id).trim(), name: String(names[i] || '').trim(), subjects, aggregate: jhsAggregate(subjects) };
  });

  // Position: lowest aggregate first (students with equal aggregates keep the order they were entered in)
  students
    .map((s, i) => ({ s, i }))
    .sort((a, b) => a.s.aggregate - b.s.aggregate || a.i - b.i)
    .forEach((x, idx) => { x.s.position = idx + 1; });

  const ctx = { className: classDisplayName, term, totalStudents: students.length };

  const reportResults = [];
  students.forEach(student => {
    const reportHTML = generateJhsStudentReport(student, ctx);
    const detail = `Position: ${student.position} | Aggregate: ${student.aggregate}`;
    if (users[student.studentId]) {
      const updatedUserData = { ...users[student.studentId] };
      if (!updatedUserData.customHTML) updatedUserData.customHTML = {};
      updatedUserData.customHTML[term] = mergeTermSlot(updatedUserData.customHTML[term], 'report', reportHTML);
      const saved = saveUserToFile(student.studentId, updatedUserData);
      if (saved) {
        users[student.studentId] = updatedUserData;
        reportResults.push({ studentId: student.studentId, name: student.name, saved: true, detail });
        console.log(`[JHS REPORT SAVED] ${student.studentId} (${student.name}) saved to file in ${term}`);
      } else {
        reportResults.push({ studentId: student.studentId, name: student.name, saved: false, error: 'Failed to save to file' });
      }
    } else {
      reportResults.push({ studentId: student.studentId, name: student.name, saved: false, error: 'Student ID not found in system' });
      console.log(`[JHS REPORT WARNING] Student ${student.studentId} not found in system`);
    }
  });

  const classReportHTML = generateJhsClassReportHTML(students, ctx);
  const safeClassName = classDisplayName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  const filename = `${safeClassName}_${term}_report_${timestamp}.html`;
  const tempDir = path.join(__dirname, 'public', 'temp_reports');
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
  fs.writeFileSync(path.join(tempDir, filename), classReportHTML, 'utf8');

  const summaryHTML = generateSummaryHTML(classDisplayName, term, '', '', '', reportResults, filename);
  publishSummary(req, res, summaryHTML, filename);
});

// Admin Report Entry - Primary (the original report entry page) - with "Continue Unfinished" and "Unfinished" draft button
app.get('/admin/report-entry/primary', (req, res) => {
  const username = req.session.user;
  const staff = reportStaff(req); if (!staff) return res.redirect('/login.html');

  const dashUrl = staff.role === 'teacher' ? '/teacher/dashboard' : '/admin/dashboard';
  const classes = getClassNames().filter(cls => staff.role === 'admin'
    || (classAllowed(staff, cls.filename) && !NURSERY_CLASS_FILES.includes(cls.filename) && !JHS_CLASS_FILES.includes(cls.filename)));
  const classOptions = classes.map(cls => 
    `<option value="${cls.filename}">${cls.displayName} (${cls.studentIds.length} students)</option>`
  ).join('');

  res.send(`
  <!DOCTYPE html>
  <html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Report Entry</title>
    <link rel="stylesheet" href="/reportentry.css">
    <style>
      .wrap { max-width: 1250px; margin: 0 auto; padding: 0 12px 60px; }

      /* ── Continue Unfinished Section ── */
      .continue-section { background: linear-gradient(135deg, #fff8e1 0%, #fff3cd 100%); border: 2px dashed #f0ad4e; border-radius: 12px; padding: 16px 22px; margin-bottom: 20px; display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
      .continue-section .continue-icon { font-size: 30px; flex-shrink: 0; }
      .continue-section .continue-text h3 { margin: 0 0 4px 0; color: #7d5a00; font-size: 1.05em; }
      .continue-section .continue-text p { margin: 0; color: #a07800; font-size: 0.9em; }
      .continue-section .continue-btn { margin-left: auto; background: #f0ad4e; color: #fff; border: none; border-radius: 20px; font-size: 15px; font-weight: bold; cursor: pointer; transition: background 0.2s, transform 0.15s; white-space: nowrap; }
      .continue-section .continue-btn:hover { background: #d49a2e; transform: translateY(-2px); }

      /* ── Action Buttons Row ── */
      .form-actions { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; margin-top: 10px; }
      .btn-submit { background: #c62828; color: #fff; border: none; border-radius: 35px; font-size: 16px; font-weight: bold; cursor: pointer; transition: background 0.2s, transform 0.15s; height: 50px; }
      .btn-submit:hover { background: #a31f1f; transform: translateY(-2px); }
      .btn-unfinished { background: #dc3545; color: #fff; border: none; border-radius: 35px; font-size: 16px; font-weight: bold; cursor: pointer; transition: background 0.2s, transform 0.15s; height: 50px; }
      .btn-unfinished:hover { background: #b52535; transform: translateY(-2px); }
      .btn-unfinished-label { font-size: 11px; display: block; font-weight: normal; opacity: 0.85; margin-top: 2px; }

      /* ── Compact header inputs ── */
      .info-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 8px; }
      .info-row input { width: 190px; height: 32px; margin: 0; padding: 0 12px; box-sizing: border-box; border-radius: 8px; }
      h2 { margin: 18px 0 8px; font-size: 1.25em; }

      /* ── Subjects ── */
      #subjectsSection { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
      .subj-row { display: flex; align-items: center; gap: 4px; }
      .subj-row input { width: 190px; height: 32px; margin: 0; padding: 0 12px; box-sizing: border-box; border-radius: 8px; }
      .btn-x { width: 28px !important; height: 28px !important; min-width: 0; padding: 0; border-radius: 50% !important; background: #f1f1f1 !important; border: 1px solid #ccc !important; box-shadow: none !important; color: #666; font-size: 12px; cursor: pointer; }
      .btn-x:hover { background: #ffd6d6 !important; color: #b52535; }
      .btn-small { width: auto !important; height: 32px !important; padding: 0 16px; font-size: 13px; cursor: pointer; }

      /* ── Class defaults ── */
      .defaults-box { background: #eef4ff; border: 1px solid #c9dafc; border-radius: 10px; padding: 10px 14px; margin: 14px 0; }
      .defaults-box h3 { margin: 0 0 2px; font-size: 1em; color: #2f4b8a; }
      .defaults-box small { color: #5a6b8c; }
      .defaults-grid { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }
      .defaults-grid label { display: flex; flex-direction: column; gap: 3px; font-size: 12px; color: #435; flex: 1 1 200px; }
      .defaults-grid input { width: 100%; height: 32px; margin: 0; padding: 0 12px; box-sizing: border-box; border-radius: 8px; }

      /* ── Progress bar ── */
      .sticky-bar { position: sticky; top: 0; z-index: 20; background: #fff; border: 1px solid #d9dde3; border-radius: 10px; padding: 8px 14px; margin: 8px 0 12px; display: flex; gap: 14px; align-items: center; flex-wrap: wrap; box-shadow: 0 2px 8px rgba(0,0,0,.08); }
      .sticky-bar .meter { flex: 1 1 140px; height: 8px; background: #e6e9ee; border-radius: 6px; overflow: hidden; }
      .sticky-bar .meter > span { display: block; height: 100%; width: 0; background: rgb(67,215,145); transition: width .2s; }
      .sticky-bar button { width: auto; height: 30px; padding: 0 14px; font-size: 13px; cursor: pointer; }
      .sticky-bar button:disabled { opacity: .45; cursor: default; }
      .tips { font-size: 12px; color: #5a6270; background: #fffdf3; border: 1px solid #f0e6b8; border-radius: 8px; padding: 6px 12px; margin-bottom: 12px; line-height: 1.6; }
      .tips kbd { background: #eee; border: 1px solid #ccc; border-bottom-width: 2px; border-radius: 4px; padding: 0 5px; font-size: 11px; }

      /* ── Student cards ── */
      .student-card { background: #fff; border: 1.5px solid #4e4e4e4d; border-left: 6px solid #f0ad4e; border-radius: 10px; padding: 10px 14px; margin-bottom: 12px; }
      .student-card.complete { border-left-color: rgb(67,215,145); }
      .card-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
      .card-head .num { font-weight: bold; min-width: 28px; color: #444; }
      .card-head .status { width: 20px; text-align: center; }
      .student-card input[type=text] { margin: 0; height: 30px; box-sizing: border-box; border-radius: 8px; padding: 0 10px; width: 100%; font-size: 14px; }
      .card-head .f-id { width: 110px; flex: 0 0 110px; }
      .card-head .f-name { flex: 1 1 200px; width: auto; font-weight: bold; }
      .card-head input[tabindex="-1"] { background: #f4f5f7; border-color: #e1e3e8; }
      .student-card .btn-remove { width: 28px; height: 28px; padding: 0; border-radius: 50%; background: #f1f1f1; border: 1px solid #ccc; box-shadow: none; color: #666; font-size: 12px; cursor: pointer; margin-left: auto; }
      .student-card .btn-remove:hover { background: #ffd6d6; color: #b52535; }
      .card-body { display: grid; grid-template-columns: 1fr; gap: 14px; }
      @media (min-width: 900px) { .card-body { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); } }
      .fields { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; align-content: start; }
      .fields label { font-size: 12px; color: #555; display: flex; flex-direction: column; gap: 3px; }
      .fields .s2 { grid-column: span 2; } .fields .s4 { grid-column: span 4; } .fields .s6 { grid-column: span 6; }
      .score-table { width: 100%; border-collapse: collapse; }
      .score-table th { font-size: 12px; color: #555; text-align: left; padding: 2px 4px; }
      .score-table td { padding: 1px 4px; }
      .score-table .sname { border: none !important; background: transparent !important; font-weight: 600; padding: 0 !important; }
      .score-table input.score { width: 64px; text-align: center; }
      .score-table .tot, .score-table .sum { font-weight: bold; text-align: center; width: 56px; }
      .score-table tfoot td { border-top: 2px solid #ddd; font-weight: bold; font-size: 13px; }
      .empty-msg { color: #a07800; font-size: 13px; margin: 6px 0; }
      .empty-msg[hidden] { display: none; }
      .student-card input { scroll-margin-top: 90px; scroll-margin-bottom: 40px; }
      input.bad { border-color: #dc3545 !important; background: #fff0f0 !important; }
      input.auto { background: #eef4ff !important; font-style: italic; }
      .btn-add-student { margin-top: 4px; }
    </style>
  <link rel="stylesheet" href="/admin-theme.css"></head>
  <body>
   <div class="wrap">
    ${backButton('/admin/report-entry', 'Back to Report Entry')}
    <h1>Terminal Report Form</h1>

    <div class="continue-section">
      <div class="continue-icon">📂</div>
      <div class="continue-text">
        <h3>Continue an Unfinished Report</h3>
        <p>Load a previously saved draft (.html file) to resume entry where you left off.</p>
      </div>
      <button type="button" class="continue-btn" id="loadDraftBtn">📁 Load Draft Report</button>
      <input type="file" id="draftFileInput" accept=".html" style="display:none;">
    </div>

    <div class="class-selection">
      <h3 style="margin-top:0;">Select Class for Report</h3>
      <select id="classSelect">
        <option value="">-- Select a class --</option>
        ${classOptions}
      </select>
      <div id="classInfo" style="margin-top: 10px;"></div>
      <div id="classStudentsList" style="margin-top:10px; padding:10px 14px;"><p style="margin:0;">Select a class — all its students will be loaded automatically.</p></div>
    </div>

    <form action="/admin/submit-report" method="POST" id="classForm" autocomplete="off">
      <input type="hidden" id="selectedClass" name="selectedClass" value="">
      <input type="hidden" id="term" name="term" value="${getCurrentTerm()}">

      <h2>Term &amp; Class Info</h2>
      <div style="margin-bottom: 10px;">
        <label><input type="radio" name="termSelect" value="term1" ${getCurrentTerm() === 'term1' ? 'checked' : ''} style="width:auto;height:auto;margin:0 4px 0 0;"> Term 1</label>
        <label style="margin-left: 20px;"><input type="radio" name="termSelect" value="term2" ${getCurrentTerm() === 'term2' ? 'checked' : ''} style="width:auto;height:auto;margin:0 4px 0 0;"> Term 2</label>
        <label style="margin-left: 20px;"><input type="radio" name="termSelect" value="term3" ${getCurrentTerm() === 'term3' ? 'checked' : ''} style="width:auto;height:auto;margin:0 4px 0 0;"> Term 3</label>
      </div>
      <div class="info-row">
        <span id="classInfoFields"></span>
        <input type="text" name="t-attend" placeholder="Total attendance" required>
        <input type="text" name="v-date" placeholder="Vacation date" required>
        <input type="text" name="r-date" placeholder="Reopen date" required>
      </div>

      <h2>Subjects</h2>
      <p style="margin:0 0 6px; font-size:12px; color:#5a6270;">Press <kbd>Enter</kbd> to add the next subject, <kbd>Enter</kbd> on an empty one to finish. You can also paste a list like <em>English, Maths, Science</em>.</p>
      <div id="subjectsSection"></div>
      <button type="button" class="btn-small" id="addSubjectBtn">➕ Add another subject</button>

      <div class="defaults-box">
        <h3>⚡ Class defaults <small>— optional. Fills every student once; just type over any student who is different.</small></h3>
        <div class="defaults-grid">
          <label>Promoted to<input type="text" id="defPromotion" list="dl-promotion" placeholder="e.g. Class 4"></label>
          <label>HOD's comment<input type="text" id="defHod" list="dl-hodComment" placeholder="Same comment for all"></label>
          <label>Attendance<input type="text" id="defAttend" placeholder="Same attendance for all"></label>
        </div>
      </div>

      <h2>Student Info</h2>
      <div class="tips">
        <b>Speed tips:</b> <kbd>Enter</kbd> = next field · scores jump to the next box by themselves · <kbd>↑</kbd>/<kbd>↓</kbd> in a score = same subject, previous/next student · paste a row (or block) of marks copied from Excel into any score box.
      </div>
      <div class="sticky-bar" id="progressBar">
        <span id="progText">No students yet</span>
        <div class="meter"><span id="meterFill"></span></div>
        <button type="button" id="nextIncompleteBtn" disabled>Next incomplete ▶</button>
      </div>
      <div id="students"></div>

      <button type="button" class="btn-small btn-add-student" id="addStudentBtn">➕ Add a student not in the list</button>
      <br><br>

      <div class="form-actions">
        <button type="button" class="btn-submit" id="submitBtn">✅ Submit Reports for Class</button>
        <button type="button" class="btn-unfinished" id="draftBtn">
          🔴 Unfinished
          <span class="btn-unfinished-label">Download draft (no save)</span>
        </button>
      </div>

      <datalist id="dl-house"></datalist>
      <datalist id="dl-promotion"></datalist>
      <datalist id="dl-teacherComment"></datalist>
      <datalist id="dl-interest"></datalist>
      <datalist id="dl-hodComment"></datalist>
    </form>
   </div>

    <script>
      var PREFIX = { sn: 'subjectName_', cs: 'classScore_', es: 'examScore_' };
      var form = document.getElementById('classForm');
      var classSelect = document.getElementById('classSelect');
      var studentsDiv = document.getElementById('students');
      var subjectsSection = document.getElementById('subjectsSection');
      var progText = document.getElementById('progText');
      var meterFill = document.getElementById('meterFill');
      var nextBtn = document.getElementById('nextIncompleteBtn');
      var uidCounter = 0, prevClass = '', dirty = false, syncQueued = false, progQueued = false;

      // Suggestions (learned from what is typed in this session, plus a few neutral starters)
      var SUG = {
        house: [], promotion: [], hodComment: [],
        teacherComment: ['Excellent performance. Keep it up.', 'Very good work. Keep improving.', 'Good effort. Can do better.', 'Needs to put in more effort.'],
        interest: ['Reading', 'Drawing', 'Singing', 'Football', 'Dancing']
      };

      function escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
      }
      function cards() { return Array.prototype.slice.call(studentsDiv.querySelectorAll('.student-card')); }
      function val(id) { return document.getElementById(id).value.trim(); }

      // ════════════ Suggestions ════════════
      function renderSug(k) {
        var dl = document.getElementById('dl-' + k);
        if (!dl) return;
        dl.innerHTML = SUG[k].map(function(v) { return '<option value="' + escapeHtml(v) + '">'; }).join('');
      }
      function learn(k, v) {
        v = (v || '').trim();
        if (!v || !SUG[k]) return;
        var a = SUG[k], i = a.indexOf(v);
        if (i > -1) a.splice(i, 1);
        a.unshift(v);
        if (a.length > 60) a.pop();
        renderSug(k);
      }
      Object.keys(SUG).forEach(renderSug);

      // ════════════ Subjects ════════════
      function subjectRowHTML(uid, name) {
        return '<div class="subj-row" data-uid="' + uid + '">' +
          '<input type="text" name="subjectNames[]" placeholder="Subject name" required value="' + escapeHtml(name || '') + '">' +
          '<button type="button" class="btn-x" title="Remove subject" tabindex="-1">✕</button></div>';
      }
      function addSubject(name, focus) {
        var uid = 's' + (++uidCounter);
        subjectsSection.insertAdjacentHTML('beforeend', subjectRowHTML(uid, name));
        var inp = subjectsSection.lastElementChild.querySelector('input');
        if (focus) inp.focus();
        syncSubjects();
        return inp;
      }
      function getSubjectList() {
        return Array.prototype.slice.call(subjectsSection.querySelectorAll('.subj-row')).map(function(r) {
          return { uid: r.getAttribute('data-uid'), name: r.querySelector('input').value.trim() };
        }).filter(function(s) { return s.name; });
      }
      function makeScoreRow(uid) {
        var tr = document.createElement('tr');
        tr.setAttribute('data-uid', uid);
        tr.innerHTML =
          '<td><input type="text" class="sname" data-k="sn" readonly tabindex="-1"></td>' +
          '<td><input type="text" class="score cs" data-k="cs" data-max="30" inputmode="numeric" maxlength="2" placeholder="/30" required></td>' +
          '<td><input type="text" class="score es" data-k="es" data-max="70" inputmode="numeric" maxlength="2" placeholder="/70" required></td>' +
          '<td class="tot"></td>';
        return tr;
      }
      // Keeps every student's score rows in step with the subject list (scores are kept when a subject is renamed or reordered)
      function syncSubjects() {
        var list = getSubjectList();
        var wanted = {};
        list.forEach(function(s) { wanted[s.uid] = true; });
        cards().forEach(function(card) {
          var tbody = card.querySelector('tbody');
          var existing = {};
          Array.prototype.slice.call(tbody.children).forEach(function(tr) {
            var u = tr.getAttribute('data-uid');
            if (!wanted[u]) tr.parentNode.removeChild(tr); else existing[u] = tr;
          });
          list.forEach(function(s, idx) {
            var tr = existing[s.uid] || makeScoreRow(s.uid);
            var nm = tr.querySelector('.sname');
            if (nm.value !== s.name) nm.value = s.name;
            if (tbody.children[idx] !== tr) tbody.insertBefore(tr, tbody.children[idx] || null);
          });
          card.querySelector('.empty-msg').hidden = list.length > 0;
          updateTotals(card);
        });
        reindex();
        scheduleProgress();
      }
      function scheduleSync() {
        if (syncQueued) return;
        syncQueued = true;
        (window.requestAnimationFrame || setTimeout)(function() { syncQueued = false; syncSubjects(); });
      }

      // ════════════ Cards ════════════
      function cardHTML(stu, roster) {
        stu = stu || {};
        var ro = roster ? ' tabindex="-1"' : '';
        function f(label, name, span, o) {
          o = o || {};
          return '<label class="s' + span + '">' + label +
            '<input type="text" name="' + name + '[]"' + (o.list ? ' list="dl-' + o.list + '"' : '') + (o.req ? ' required' : '') +
            (o.def ? ' data-def="' + o.def + '"' : '') + ' value="' + escapeHtml(stu[name] || '') + '"></label>';
        }
        return '<div class="student-card">' +
          '<div class="card-head"><span class="status">⏳</span><span class="num"></span>' +
            '<input type="text" class="f-id" name="studentId[]" placeholder="Student ID" required value="' + escapeHtml(stu.studentId || '') + '"' + ro + '>' +
            '<input type="text" class="f-name" name="name[]" placeholder="Full name" required value="' + escapeHtml(stu.name || '') + '"' + ro + '>' +
            '<button type="button" class="btn-remove" title="Remove this student" tabindex="-1">✕</button></div>' +
          '<div class="card-body"><div class="fields">' +
            f('Attendance', 'attendance', 2, { req: 1, def: 'attendance' }) +
            f('House number', 'house', 2, { req: 1, list: 'house' }) +
            f('Promoted to', 'promotion', 2, { list: 'promotion', def: 'promotion' }) +
            f('Teacher comment', 'teacherComment', 6, { list: 'teacherComment' }) +
            f('Interest', 'interest', 2, { list: 'interest' }) +
            f("HOD's comment", 'hodComment', 4, { list: 'hodComment', def: 'hodComment' }) +
          '</div><div class="scores"><table class="score-table"><thead><tr><th>Subject</th><th>Class /30</th><th>Exam /70</th><th>Total</th></tr></thead>' +
            '<tbody></tbody><tfoot><tr><td colspan="3">Cumulative</td><td class="sum">0</td></tr></tfoot></table>' +
            '<p class="empty-msg">Add subjects above to enter scores.</p></div></div></div>';
      }
      function reindex() {
        cards().forEach(function(card, i) {
          card.setAttribute('data-index', i);
          card.querySelector('.num').textContent = (i + 1) + '.';
          Array.prototype.forEach.call(card.querySelectorAll('input[data-k]'), function(inp) {
            inp.name = PREFIX[inp.getAttribute('data-k')] + i + '[]';
          });
        });
      }
      function clearCards() { studentsDiv.innerHTML = ''; scheduleProgress(); }
      function cardTouched(card) {
        var inputs = card.querySelectorAll('.fields input, input.score');
        for (var i = 0; i < inputs.length; i++) {
          if (inputs[i].value !== '' && inputs[i].getAttribute('data-auto') !== '1') return true;
        }
        return false;
      }
      function updateTotals(card) {
        var sum = 0;
        Array.prototype.forEach.call(card.querySelectorAll('tbody tr'), function(tr) {
          var c = tr.querySelector('.cs').value, e = tr.querySelector('.es').value;
          var t = (parseInt(c, 10) || 0) + (parseInt(e, 10) || 0);
          tr.querySelector('.tot').textContent = (c !== '' || e !== '') ? t : '';
          sum += t;
        });
        card.querySelector('.sum').textContent = sum;
      }
      function cardComplete(card) {
        var req = card.querySelectorAll('input[required]');
        if (!card.querySelector('input.score')) return false;
        for (var i = 0; i < req.length; i++) {
          if (!req[i].value.trim() || req[i].classList.contains('bad')) return false;
        }
        return true;
      }
      function scheduleProgress() {
        if (progQueued) return;
        progQueued = true;
        (window.requestAnimationFrame || setTimeout)(function() { progQueued = false; updateProgress(); });
      }
      function updateProgress() {
        var cs = cards(), done = 0;
        cs.forEach(function(c) {
          var ok = cardComplete(c);
          c.classList.toggle('complete', ok);
          c.querySelector('.status').textContent = ok ? '✅' : '⏳';
          if (ok) done++;
        });
        var total = cs.length;
        progText.textContent = total ? (done + ' of ' + total + ' students complete' + (done < total ? ' · ' + (total - done) + ' to go' : ' 🎉')) : 'No students yet';
        meterFill.style.width = total ? (done / total * 100) + '%' : '0';
        nextBtn.disabled = !total || done === total;
      }
      function applyDefaults() {
        var defs = { attendance: val('defAttend'), promotion: val('defPromotion'), hodComment: val('defHod') };
        cards().forEach(function(card) {
          Object.keys(defs).forEach(function(k) {
            var inp = card.querySelector('[data-def="' + k + '"]');
            if (!inp) return;
            if (inp.getAttribute('data-auto') === '1') {
              inp.value = defs[k];
              if (defs[k] === '') { inp.setAttribute('data-auto', ''); inp.classList.remove('auto'); }
            } else if (inp.value === '' && defs[k] !== '') {
              inp.value = defs[k];
              inp.setAttribute('data-auto', '1');
              inp.classList.add('auto');
            }
          });
        });
        scheduleProgress();
      }
      function addCards(list, roster) {
        studentsDiv.insertAdjacentHTML('beforeend', list.map(function(s) { return cardHTML(s, roster); }).join(''));
        syncSubjects();
        applyDefaults();
      }

      // ════════════ Navigation (Enter / arrows) ════════════
      function focusables() {
        return Array.prototype.slice.call(form.querySelectorAll('input:not([type=hidden]):not([type=radio]):not([readonly]):not([disabled])')).filter(function(el) {
          return el.tabIndex >= 0 && el.offsetParent !== null;
        });
      }
      function nextFocusable(el, dir) {
        var l = focusables(), i = l.indexOf(el);
        return i < 0 ? null : (l[i + dir] || null);
      }
      function focusEl(el) { el.focus(); if (el.select) el.select(); }
      function moveFocus(el, dir) {
        var t = nextFocusable(el, dir);
        if (t) focusEl(t); else if (dir > 0) document.getElementById('submitBtn').focus();
      }
      function subjectEnter(e, t) {
        e.preventDefault();
        var row = t.closest('.subj-row'), isLast = row === subjectsSection.lastElementChild;
        if (isLast && t.value.trim() !== '') { addSubject('', true); return; }
        if (isLast && t.value.trim() === '' && subjectsSection.children.length > 1) {
          var target = nextFocusable(t, 1);
          row.parentNode.removeChild(row);
          syncSubjects();
          if (target) focusEl(target);
          return;
        }
        moveFocus(t, e.shiftKey ? -1 : 1);
      }
      form.addEventListener('keydown', function(e) {
        var t = e.target;
        if (e.key === 'Enter' && t.tagName === 'INPUT' && t.type !== 'radio') {
          if (t.closest('.subj-row')) { subjectEnter(e, t); return; }
          if (t.hasAttribute('list')) {
            // let the browser finish picking a suggestion first
            setTimeout(function() { moveFocus(t, e.shiftKey ? -1 : 1); }, 0);
          } else {
            e.preventDefault();
            moveFocus(t, e.shiftKey ? -1 : 1);
          }
        } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && t.classList && t.classList.contains('score')) {
          var card = t.closest('.student-card'), cs = cards(), ci = cs.indexOf(card);
          var k = Array.prototype.indexOf.call(card.querySelectorAll('input.score'), t);
          var other = cs[ci + (e.key === 'ArrowDown' ? 1 : -1)];
          if (other) {
            var target = other.querySelectorAll('input.score')[k];
            if (target) { e.preventDefault(); focusEl(target); }
          }
        }
      });
      form.addEventListener('focusin', function(e) {
        if (e.target.classList && e.target.classList.contains('score')) e.target.select();
      });

      // ════════════ Input handling ════════════
      form.addEventListener('input', function(e) {
        var t = e.target;
        dirty = true;
        if (t.classList.contains('score')) {
          var clean = t.value.replace(/\\D/g, '').replace(/^0+(?=\\d)/, '');
          if (clean !== t.value) t.value = clean;
          var max = parseInt(t.getAttribute('data-max'), 10), v = t.value === '' ? NaN : parseInt(t.value, 10);
          var bad = !isNaN(v) && v > max;
          t.classList.toggle('bad', bad);
          t.setCustomValidity(bad ? 'Maximum is ' + max : '');
          updateTotals(t.closest('.student-card'));
          var typed = e.inputType && e.inputType.indexOf('insert') === 0 && e.inputType !== 'insertFromPaste';
          if (typed && !bad && t.value !== '' && (t.value.length >= 2 || v * 10 > max)) moveFocus(t, 1);
        } else if (t.closest('.student-card') && t.getAttribute('data-auto') === '1') {
          t.setAttribute('data-auto', '');
          t.classList.remove('auto');
        } else if (t.id === 'defPromotion' || t.id === 'defHod' || t.id === 'defAttend') {
          applyDefaults();
        } else if (t.closest('.subj-row')) {
          scheduleSync();
        }
        scheduleProgress();
      });
      form.addEventListener('change', function(e) {
        var t = e.target;
        if (t.name === 'termSelect') document.getElementById('term').value = t.value;
        if (t.hasAttribute && t.hasAttribute('list')) learn(t.getAttribute('list').replace('dl-', ''), t.value);
      });
      form.addEventListener('paste', function(e) {
        var t = e.target;
        var text = (e.clipboardData || window.clipboardData).getData('text') || '';
        if (t.closest && t.closest('.subj-row')) {
          var parts = text.split(/[\\r\\n\\t,;]+/).map(function(x) { return x.trim(); }).filter(Boolean);
          if (parts.length > 1 && t.value.trim() === '') {
            e.preventDefault();
            t.value = parts[0];
            var after = t.closest('.subj-row');
            for (var i = 1; i < parts.length; i++) {
              after.insertAdjacentHTML('afterend', subjectRowHTML('s' + (++uidCounter), parts[i]));
              after = after.nextElementSibling;
            }
            syncSubjects();
            focusEl(after.querySelector('input'));
          }
          return;
        }
        if (!t.classList || !t.classList.contains('score')) return;
        var lines = text.replace(/\\s+$/, '').split(/\\r?\\n/).map(function(l) { return l.split(/\\t|,|;|\\s+/).filter(function(x) { return x !== ''; }); });
        var count = lines.reduce(function(n, l) { return n + l.length; }, 0);
        if (count <= 1) return;
        e.preventDefault();
        var cs = cards(), ci = cs.indexOf(t.closest('.student-card'));
        var start = Array.prototype.indexOf.call(t.closest('.student-card').querySelectorAll('input.score'), t);
        var last = t;
        lines.forEach(function(tokens, r) {
          var c = cs[ci + r];
          if (!c) return;
          var inputs = c.querySelectorAll('input.score');
          tokens.forEach(function(tok, k) {
            var inp = inputs[(r === 0 ? start : 0) + k];
            if (!inp) return;
            inp.value = tok.replace(/\\D/g, '');
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            last = inp;
          });
        });
        focusEl(last);
      });

      // ════════════ Clicks ════════════
      subjectsSection.addEventListener('click', function(e) {
        var b = e.target.closest ? e.target.closest('.btn-x') : null;
        if (!b) return;
        var row = b.parentNode;
        if (subjectsSection.children.length > 1) row.parentNode.removeChild(row);
        else row.querySelector('input').value = '';
        syncSubjects();
      });
      studentsDiv.addEventListener('click', function(e) {
        var b = e.target.closest ? e.target.closest('.btn-remove') : null;
        if (!b) return;
        var card = b.closest('.student-card');
        var nm = card.querySelector('.f-name').value || 'this student';
        if (cardTouched(card) && !confirm('Remove ' + nm + ' and the data entered for them?')) return;
        card.parentNode.removeChild(card);
        reindex();
        scheduleProgress();
      });
      document.getElementById('addSubjectBtn').addEventListener('click', function() { addSubject('', true); });
      document.getElementById('addStudentBtn').addEventListener('click', function() {
        if (!document.getElementById('selectedClass').value) { alert('Please select a class first.'); return; }
        addCards([{}], false);
        var c = cards();
        var first = c[c.length - 1].querySelector('.f-id');
        first.focus();
        first.scrollIntoView({ block: 'center' });
      });
      nextBtn.addEventListener('click', function() {
        var cs = cards(), start = 0, active = document.activeElement;
        var cur = active && active.closest ? active.closest('.student-card') : null;
        if (cur) start = cs.indexOf(cur) + 1;
        var order = cs.slice(start).concat(cs.slice(0, start));
        for (var i = 0; i < order.length; i++) {
          if (!cardComplete(order[i])) {
            var req = order[i].querySelectorAll('input[required]');
            for (var j = 0; j < req.length; j++) {
              if (!req[j].value.trim() || req[j].classList.contains('bad')) { req[j].focus(); req[j].scrollIntoView({ block: 'center' }); if (req[j].select) req[j].select(); return; }
            }
          }
        }
      });
      document.getElementById('submitBtn').addEventListener('click', function() {
        if (form.requestSubmit) form.requestSubmit();
        else if (preSubmit() && form.reportValidity()) { dirty = false; form.submit(); }
      });
      document.getElementById('draftBtn').addEventListener('click', saveAsDraft);
      document.getElementById('loadDraftBtn').addEventListener('click', function() { document.getElementById('draftFileInput').click(); });
      document.getElementById('draftFileInput').addEventListener('change', loadDraftReport);

      function preSubmit() {
        reindex();
        if (!document.getElementById('selectedClass').value) { alert('Please select a class first.'); return false; }
        if (cards().length === 0) { alert('There are no students to submit.'); return false; }
        return true;
      }
      form.addEventListener('submit', function(e) {
        if (!preSubmit()) { e.preventDefault(); return; }
        dirty = false;
      });
      window.addEventListener('beforeunload', function(e) {
        if (dirty) { e.preventDefault(); e.returnValue = ''; }
      });

      // ════════════ Class selection → auto-load every student ════════════
      function setClassHeader(sel) {
        var infoDiv = document.getElementById('classInfo'), fields = document.getElementById('classInfoFields');
        if (sel) {
          var className = sel.replace(/^\\d+_/, '').replace(/_/g, ' ').toUpperCase();
          fields.innerHTML = '<input type="text" name="class" value="' + escapeHtml(className) + '" readonly style="background-color: #f0f0f0;">';
          infoDiv.innerHTML = 'Selected: <strong>' + escapeHtml(className) + '</strong>';
        } else {
          fields.innerHTML = '';
          infoDiv.innerHTML = '';
        }
      }
      function updateFormForClass() {
        var sel = classSelect.value;
        var list = document.getElementById('classStudentsList');
        document.getElementById('selectedClass').value = sel;
        setClassHeader(sel);
        clearCards();
        if (!sel) { list.innerHTML = '<p style="margin:0;">Select a class — all its students will be loaded automatically.</p>'; return; }
        list.innerHTML = '<p style="margin:0;">Loading students…</p>';
        fetch('/admin/get-class-students?class=' + encodeURIComponent(sel))
          .then(function(r) { return r.json(); })
          .then(function(data) {
            if (classSelect.value !== sel) return;
            var students = (data.students || []).map(function(s) { return { studentId: s.id, name: s.name }; });
            if (students.length) {
              addCards(students, true);
              list.innerHTML = '<p style="margin:0;color:green;">✅ ' + students.length + ' student(s) loaded — just enter attendance, house and scores.</p>';
              var ta = form.querySelector('input[name="t-attend"]');
              if (ta && !ta.value && (document.activeElement === classSelect || document.activeElement === document.body)) ta.focus();
            } else {
              list.innerHTML = '<p style="margin:0;">No existing students found in this class. Use “Add a student not in the list”.</p>';
            }
          })
          .catch(function(err) {
            console.error('Error fetching students:', err);
            list.innerHTML = '<p style="margin:0;color:#b52535;">Error loading students.</p>';
          });
      }
      classSelect.addEventListener('change', function() {
        var touched = cards().some(cardTouched);
        if (touched && !confirm('Changing the class will clear the students entered so far. Continue?')) {
          classSelect.value = prevClass;
          return;
        }
        prevClass = classSelect.value;
        updateFormForClass();
      });

      // ════════════ LOAD DRAFT REPORT — parse previously downloaded HTML ════════════
      function loadDraftReport(event) {
        var file = event.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function(e) {
          try {
            var doc = new DOMParser().parseFromString(e.target.result, 'text/html');
            var getMeta = function(name) {
              var el = doc.querySelector('meta[name="draft-' + name + '"]');
              return el ? el.getAttribute('content') : '';
            };
            var draftClass = getMeta('class'), draftTerm = getMeta('term');
            var draftAttend = getMeta('attendance'), draftVacDate = getMeta('vac-date'), draftReoDate = getMeta('reo-date');
            var draftSubjects = getMeta('subjects') ? getMeta('subjects').split('||') : [];
            var draftStudents = [];
            try {
              var studentMeta = doc.querySelector('meta[name="draft-students"]');
              if (studentMeta) draftStudents = JSON.parse(decodeURIComponent(studentMeta.getAttribute('content')));
            } catch (err) { console.warn('Could not parse student data:', err); }

            if (!draftClass && !draftTerm) {
              alert('This file does not appear to be a valid draft report. Please select a draft file generated by the "Unfinished" button.');
              return;
            }

            // Class (set manually so the roster fetch does not overwrite the draft)
            for (var i = 0; i < classSelect.options.length; i++) {
              if (classSelect.options[i].text.toUpperCase().indexOf(draftClass.toUpperCase()) === 0) { classSelect.selectedIndex = i; break; }
            }
            prevClass = classSelect.value;
            document.getElementById('selectedClass').value = classSelect.value;
            setClassHeader(classSelect.value);

            if (draftTerm) {
              var termValue = draftTerm.toLowerCase().replace(' ', '');
              document.getElementById('term').value = termValue;
              Array.prototype.forEach.call(document.querySelectorAll('input[name="termSelect"]'), function(r) { r.checked = (r.value === termValue); });
            }
            if (draftAttend) form.querySelector('input[name="t-attend"]').value = draftAttend;
            if (draftVacDate) form.querySelector('input[name="v-date"]').value = draftVacDate;
            if (draftReoDate) form.querySelector('input[name="r-date"]').value = draftReoDate;

            if (draftSubjects.length > 0) {
              subjectsSection.innerHTML = '';
              draftSubjects.forEach(function(n) { subjectsSection.insertAdjacentHTML('beforeend', subjectRowHTML('s' + (++uidCounter), n)); });
            }

            clearCards();
            addCards(draftStudents.map(function(s) { return s; }), true);
            var cs = cards();
            draftStudents.forEach(function(stu, idx) {
              var card = cs[idx];
              if (!card) return;
              ['attendance', 'house', 'promotion', 'teacherComment', 'interest', 'hodComment'].forEach(function(k) {
                var inp = card.querySelector('input[name="' + k + '[]"]');
                if (inp) inp.value = stu[k] || '';
                if (inp && stu[k]) learn(inp.getAttribute('list') ? inp.getAttribute('list').replace('dl-', '') : '', stu[k]);
              });
              var rows = card.querySelectorAll('tbody tr');
              (stu.subjects || []).forEach(function(sub, j) {
                if (!rows[j]) return;
                rows[j].querySelector('.cs').value = sub.classScore !== undefined ? sub.classScore : '';
                rows[j].querySelector('.es').value = sub.examScore !== undefined ? sub.examScore : '';
              });
              updateTotals(card);
            });
            updateProgress();
            document.getElementById('classStudentsList').innerHTML =
              '<p style="margin:0;color:green;">✅ Draft loaded — ' + cs.length + ' student(s) restored.</p>';
            dirty = false;
            alert('✅ Draft report loaded successfully! ' + cs.length + ' student(s) and all subjects have been restored.');
          } catch (err) {
            console.error('Error loading draft:', err);
            alert('❌ Error loading draft file. Please make sure this is a valid draft report.');
          }
        };
        reader.readAsText(file);
        event.target.value = '';
      }

      // ════════════ SAVE AS DRAFT — download only, nothing is submitted ════════════
      function saveAsDraft() {
        var selectedClass = document.getElementById('selectedClass').value;
        var classInput = document.querySelector('input[name="class"]');
        var className = classInput ? classInput.value : (selectedClass || 'Unknown Class');
        var term = document.getElementById('term').value;
        var attend = form.querySelector('input[name="t-attend"]').value;
        var vacDate = form.querySelector('input[name="v-date"]').value;
        var reoDate = form.querySelector('input[name="r-date"]').value;
        var subjects = getSubjectList().map(function(s) { return s.name; });

        var students = cards().map(function(card) {
          var g = function(n) { return (card.querySelector('input[name="' + n + '[]"]') || {}).value || ''; };
          var subs = Array.prototype.map.call(card.querySelectorAll('tbody tr'), function(tr) {
            return { name: tr.querySelector('.sname').value, classScore: tr.querySelector('.cs').value, examScore: tr.querySelector('.es').value };
          });
          return { studentId: g('studentId'), name: g('name'), attendance: g('attendance'), house: g('house'), promotion: g('promotion'), teacherComment: g('teacherComment'), interest: g('interest'), hodComment: g('hodComment'), subjects: subs };
        });

        var draftHtml = generateDraftHTML(className, term, attend, vacDate, reoDate, subjects, students);
        var blob = new Blob([draftHtml], { type: 'text/html' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        var safeClass = className.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        var ts = new Date().toISOString().slice(0, 16).replace(/[:.T]/g, '-');
        a.download = safeClass + '_' + term + '_DRAFT_' + ts + '.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        dirty = false;
      }

      function generateDraftHTML(className, term, attend, vacDate, reoDate, subjects, students) {
        const studentsJson = encodeURIComponent(JSON.stringify(students));
        const subjectsEncoded = subjects.join('||');

        let studentRows = '';
        students.forEach((stu, i) => {
          const subjectTableRows = stu.subjects.map(sub => \`
            <tr>
              <td>\${sub.name}</td>
              <td>\${sub.classScore}</td>
              <td>\${sub.examScore}</td>
              <td>\${(parseInt(sub.classScore)||0)+(parseInt(sub.examScore)||0)}</td>
              <td><em>(pending)</em></td>
              <td><em>(pending)</em></td>
            </tr>\`).join('');

          studentRows += \`
          <div style="page-break-inside:avoid; background:#fff; padding:20px; margin-bottom:24px; border:1px solid #ccc; border-radius:8px;">
            <h2 style="color:#333; border-bottom:2px solid #c62828; padding-bottom:8px;">\${stu.name || '(No Name)'}</h2>
            <table style="width:100%; border-collapse:collapse; margin-bottom:16px;">
              <tr><td style="border:1px solid #ccc;padding:6px;width:50%;"><strong>Student ID:</strong> \${stu.studentId}</td>
                  <td style="border:1px solid #ccc;padding:6px;"><strong>Attendance:</strong> \${stu.attendance} / \${attend}</td></tr>
              <tr><td style="border:1px solid #ccc;padding:6px;"><strong>House:</strong> \${stu.house}</td>
                  <td style="border:1px solid #ccc;padding:6px;"><strong>Promoted to:</strong> \${stu.promotion || 'N/A'}</td></tr>
              <tr><td style="border:1px solid #ccc;padding:6px;"><strong>Vacation Date:</strong> \${vacDate}</td>
                  <td style="border:1px solid #ccc;padding:6px;"><strong>Reopen Date:</strong> \${reoDate}</td></tr>
            </table>
            <table style="width:100%; border-collapse:collapse; margin-bottom:12px;">
              <thead><tr style="background:#f2f2f2;">
                <th style="border:1px solid #333;padding:8px;">Subject</th>
                <th style="border:1px solid #333;padding:8px;">Class Score (30%)</th>
                <th style="border:1px solid #333;padding:8px;">Exam Score (70%)</th>
                <th style="border:1px solid #333;padding:8px;">Total</th>
                <th style="border:1px solid #333;padding:8px;">Grade</th>
                <th style="border:1px solid #333;padding:8px;">Remarks</th>
              </tr></thead>
              <tbody>\${subjectTableRows}</tbody>
            </table>
            <p><strong>Teacher's Comment:</strong> \${stu.teacherComment || 'N/A'}</p>
            <p><strong>HOD's Comment:</strong> \${stu.hodComment || 'N/A'}</p>
            <p><strong>Student Interest:</strong> \${stu.interest || 'N/A'}</p>
          </div>\`;
        });

        return \`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="draft-class" content="\${className}">
  <meta name="draft-term" content="\${term}">
  <meta name="draft-attendance" content="\${attend}">
  <meta name="draft-vac-date" content="\${vacDate}">
  <meta name="draft-reo-date" content="\${reoDate}">
  <meta name="draft-subjects" content="\${subjectsEncoded}">
  <meta name="draft-students" content="\${studentsJson}">
  <title>[DRAFT] \${className} - \${term.toUpperCase()} Report</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 900px; margin: 0 auto; padding: 20px; background: #f5f5f5; }
    .draft-banner { background: #dc3545; color: #fff; text-align: center; padding: 14px; border-radius: 8px; margin-bottom: 24px; font-size: 18px; font-weight: bold; }
    .class-header { text-align: center; margin-bottom: 24px; }
    .class-header h1 { margin: 0; color: #333; }
    .class-header h2 { margin: 6px 0; color: #555; }
    .class-info { background: #f8f9fa; padding: 16px; border-radius: 8px; border-left: 5px solid #c62828; margin-bottom: 24px; }
    @media print { body { background: white; } .draft-banner { -webkit-print-color-adjust: exact; } }
  </style>
</head>
<body>
  <div class="draft-banner">⚠️ DRAFT REPORT — NOT YET SUBMITTED TO SYSTEM ⚠️</div>
  <div class="class-header">
    <h1>GRACE TENDER CARE SCHOOL</h1>
    <h2>\${term.toUpperCase()} TERMINAL REPORT — DRAFT</h2>
    <h2>\${className}</h2>
  </div>
  <div class="class-info">
    <p><strong>Total Attendance Days:</strong> \${attend}</p>
    <p><strong>Vacation Date:</strong> \${vacDate}</p>
    <p><strong>Reopen Date:</strong> \${reoDate}</p>
    <p><strong>Students Entered:</strong> \${students.length}</p>
  </div>
  \${studentRows}
  <p style="text-align:center; color:#888; margin-top:40px; font-size:12px;">
    Draft generated on \${new Date().toLocaleString()} — Load this file on the Report Entry page to continue.
  </p>
</body>
</html>\`;
      }


      addSubject('', false);
    </script>
  </body>
  </html>`);
});

app.get('/admin/get-class-students', (req, res) => {
  const staff = reportStaff(req);
  if (!staff) return res.status(401).json({ students: [], error: 'Please log in again.' });
  const className = String(req.query.class || '');
  if (!className) return res.json({ students: [] });
  if (!listClassFiles().includes(className) || !classAllowed(staff, className)) return res.status(403).json({ students: [], error: 'That class is not assigned to you.' });
  try {
    const classData = require(`./users/${className}`);
    const students = Object.keys(classData)
      .filter(key => !classData[key].isAdmin)
      .map(id => ({ id, name: classData[id].name || 'Unknown' }));
    res.json({ students });
  } catch (e) {
    console.error('Error loading class data:', e.message);
    res.json({ students: [] });
  }
});

// Handle report submission from admin (saves to user files)
app.post('/admin/submit-report', (req, res) => {
  const username = req.session.user;
  const staff = reportStaff(req); if (!staff) return res.redirect('/login.html');

  const className = req.body.selectedClass;
  if (reportGuard(staff, res, className, [].concat(req.body.studentId || []))) return;
  const term = termOrCurrent(req.body.term);
  const data = req.body;
  const students = [];

  const classDisplayName = data.class;
  const totalAttendance = data["t-attend"];
  const vacationDate = data["v-date"];
  const reopenDate = data["r-date"];

  for (let i = 0; i < (data.name ? data.name.length : 0); i++) {
    const studentId = data.studentId ? data.studentId[i] : '';
    const studentName = data.name ? data.name[i] : '';
    const subjectNames = data[`subjectName_${i}`] || [];
    const classScores = data[`classScore_${i}`] || [];
    const examScores = data[`examScore_${i}`] || [];

    let totalScore = 0;
    const subjects = [];

    for (let j = 0; j < subjectNames.length; j++) {
      const classScore = parseInt(classScores[j] || 0);
      const examScore = parseInt(examScores[j] || 0);
      const total = classScore + examScore;
      totalScore += total;
      const grade = gradeFromScore(total);
      subjects.push({ name: subjectNames[j], classScore, examScore, total, grade, remark: remarkFromGrade(grade) });
    }

    students.push({
      studentId, name: studentName,
      attendance: data.attendance ? data.attendance[i] : '',
      house: data.house ? data.house[i] : '',
      promotion: data.promotion ? data.promotion[i] : '',
      interest: data.interest ? data.interest[i] : '',
      teacherComment: data.teacherComment ? data.teacherComment[i] : '',
      hodComment: data.hodComment ? data.hodComment[i] : '',
      subjects, cumulated: totalScore,
      bestGrade: bestGrade(subjects), worstGrade: worstGrade(subjects)
    });
  }

  // Assign positions
  const sorted = [...students].sort((a, b) => b.cumulated - a.cumulated);
  sorted.forEach((student, index) => { student.position = index + 1; });
  students.forEach(student => {
    const match = sorted.find(s => s.name === student.name && s.cumulated === student.cumulated);
    student.position = match ? match.position : students.length;
  });

  const reportResults = [];
  students.forEach(student => {
    const reportHTML = generateStudentReport(student, classDisplayName, totalAttendance, vacationDate, reopenDate, students.length);
    if (users[student.studentId]) {
      const updatedUserData = { ...users[student.studentId] };
      if (!updatedUserData.customHTML) updatedUserData.customHTML = {};
      updatedUserData.customHTML[term] = mergeTermSlot(updatedUserData.customHTML[term], 'report', reportHTML);
      const saved = saveUserToFile(student.studentId, updatedUserData);
      if (saved) {
        users[student.studentId] = updatedUserData;
        reportResults.push({ studentId: student.studentId, name: student.name, saved: true, position: student.position, cumulated: student.cumulated });
        console.log(`[REPORT SAVED] Report for ${student.studentId} (${student.name}) saved to file in ${term}`);
      } else {
        reportResults.push({ studentId: student.studentId, name: student.name, saved: false, error: "Failed to save to file" });
      }
    } else {
      reportResults.push({ studentId: student.studentId, name: student.name, saved: false, error: "Student ID not found in system" });
      console.log(`[REPORT WARNING] Student ${student.studentId} not found in system`);
    }
  });

  const classReportHTML = generateClassReportHTML(students, classDisplayName, term, totalAttendance, vacationDate, reopenDate);
  const safeClassName = classDisplayName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  const filename = `${safeClassName}_${term}_report_${timestamp}.html`;
  const tempFilePath = path.join(__dirname, 'public', 'temp_reports', filename);
  const tempDir = path.join(__dirname, 'public', 'temp_reports');
  
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
  fs.writeFileSync(tempFilePath, classReportHTML, 'utf8');
  
  const summaryHTML = generateSummaryHTML(classDisplayName, term, totalAttendance, vacationDate, reopenDate, reportResults, filename);
  publishSummary(req, res, summaryHTML, filename);
});

app.get('/download-class-report/:filename', (req, res) => {
  const filename = path.basename(String(req.params.filename || ''));
  if (!tempFileAllowed(req, filename)) return sendErrorPage(req, res, 403, 'You do not have access to this file.', 'Access denied');

  const filePath = path.join(__dirname, 'public', 'temp_reports', filename);
  
  if (fs.existsSync(filePath)) {
    res.download(filePath, filename, (err) => {
      setTimeout(() => {
        try { fs.unlinkSync(filePath); console.log(`[FILE CLEANUP] Deleted temp file: ${filename}`); } catch (e) { console.error('Error deleting temp file:', e.message); }
      }, 1000);
    });
  } else {
    sendErrorPage(req, res, 404, 'This file is no longer available. Files are removed after they are downloaded.', 'File not found');
  }
});

function generateStudentReport(student, className, totalAttendance, vacationDate, reopenDate, totalStudents) {
  const subjectRows = student.subjects.map(sub => 
    `          <tr>
            <td style="border: 1px solid #333; padding: 8px; text-align: left;">${sub.name}</td>
            <td style="border: 1px solid #333; padding: 8px; text-align: center;">${sub.classScore}</td>
            <td style="border: 1px solid #333; padding: 8px; text-align: center;">${sub.examScore}</td>
            <td style="border: 1px solid #333; padding: 8px; text-align: center;">${sub.total}</td>
            <td style="border: 1px solid #333; padding: 8px; text-align: center; font-weight: bold;">${sub.grade}</td>
            <td style="border: 1px solid #333; padding: 8px; text-align: center;">${sub.remark}</td>
          </tr>`
  ).join('\n');

  return `\n<div class="terminal-report">\n` +
    `  <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px;">\n` +
    `    <h2 style="margin: 10px 0; color: #555;">TERMINAL REPORT</h2>\n` +
    `    <h3 style="margin: 5px 0; color: #777;">${className}</h3>\n` +
    `  </div>\n` +
    `  \n` +
    `  <div style="margin-bottom: 30px;">\n` +
    `    <h2 style="color: #333; margin-bottom: 15px;">${student.name}</h2>\n` +
    `    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 1px solid #333;">\n` +
    `      <tr>\n` +
    `        <td style="border: 1px solid #333; padding: 8px; width: 50%;"><strong>Student ID:</strong> ${student.studentId}</td>\n` +
    `        <td style="border: 1px solid #333; padding: 8px; width: 50%;"><strong>Position:</strong> ${student.position} out of ${totalStudents}</td>\n` +
    `      </tr>\n` +
    `      <tr>\n` +
    `        <td style="border: 1px solid #333; padding: 8px;"><strong>Total Score:</strong> ${student.cumulated}</td>\n` +
    `        <td style="border: 1px solid #333; padding: 8px;"><strong>Attendance:</strong> ${student.attendance} days out of ${totalAttendance}</td>\n` +
    `      </tr>\n` +
    `      <tr>\n` +
    `        <td style="border: 1px solid #333; padding: 8px;"><strong>House:</strong> ${student.house}</td>\n` +
    `        <td style="border: 1px solid #333; padding: 8px;"><strong>Promoted to:</strong> ${student.promotion || 'N/A'}</td>\n` +
    `      </tr>\n` +
    `      <tr>\n` +
    `        <td style="border: 1px solid #333; padding: 8px;"><strong>Vacation Date:</strong> ${vacationDate}</td>\n` +
    `        <td style="border: 1px solid #333; padding: 8px;"><strong>Reopen Date:</strong> ${reopenDate}</td>\n` +
    `      </tr>\n` +
    `    </table>\n` +
    `  </div>\n` +
    `  \n` +
    `  <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">\n` +
    `    <thead>\n` +
    `      <tr style="background-color: #f2f2f2;">\n` +
    `        <th style="border: 1px solid #333; padding: 10px; text-align: center;">Subject</th>\n` +
    `        <th style="border: 1px solid #333; padding: 10px; text-align: center;">Class Score<br>30%</th>\n` +
    `        <th style="border: 1px solid #333; padding: 10px; text-align: center;">Exam Score<br>70%</th>\n` +
    `        <th style="border: 1px solid #333; padding: 10px; text-align: center;">Total<br>100%</th>\n` +
    `        <th style="border: 1px solid #333; padding: 10px; text-align: center;">Grade</th>\n` +
    `        <th style="border: 1px solid #333; padding: 10px; text-align: center;">Remarks</th>\n` +
    `      </tr>\n` +
    `    </thead>\n` +
    `    <tbody>\n` +
    subjectRows + '\n' +
    `    </tbody>\n` +
    `  </table>\n` +
    `  \n` +
    `  <div style="margin-bottom: 30px;">\n` +
    `    <p><strong>Best Grade:</strong> ${student.bestGrade}</p>\n` +
    `    <p><strong>Worst Grade:</strong> ${student.worstGrade}</p>\n` +
    `    <p><strong>Student Interest:</strong> ${student.interest || 'N/A'}</p>\n` +
    `    <p><strong>Teacher's Comment:</strong> ${student.teacherComment || 'N/A'}</p>\n` +
    `    <p><strong>HOD's Comment:</strong> ${student.hodComment || 'N/A'}</p>\n` +
    `  </div>\n` +
    `</div>`;
}

function generateClassReportHTML(students, className, term, totalAttendance, vacationDate, reopenDate) {
  return `<!DOCTYPE html>
<html>
<head>
  <title>${className} - ${term.toUpperCase()} Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
    .class-header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid #333; }
    .class-header h1 { margin: 0; color: #333; font-size: 28px; }
    .class-header h2 { margin: 10px 0; color: #555; }
    .class-header h3 { margin: 5px 0; color: #777; }
    .class-info { background: #f8f9fa; padding: 20px; border-radius: 10px; margin-bottom: 30px; border-left: 5px solid #c62828; }
    .class-info table { width: 100%; border-collapse: collapse; }
    .class-info td { padding: 8px; border-bottom: 1px solid #ddd; }
    .student-report { page-break-inside: avoid; background: white; padding: 25px; margin-bottom: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); border: 1px solid #ddd; }
    .student-header { margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #c62828; }
    .student-header h2 { margin: 0 0 10px 0; color: #333; }
    .student-info table { width: 100%; border-collapse: collapse; border: 1px solid #333; }
    .student-info td { padding: 8px; border: 1px solid #333; width: 50%; }
    .grades-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .grades-table th, .grades-table td { border: 1px solid #333; padding: 10px; text-align: center; }
    .grades-table th { background-color: #f2f2f2; font-weight: bold; }
    .comments { margin-top: 20px; padding: 15px; background-color: #f9f9f9; border-radius: 5px; border-left: 4px solid #c62828; }
    .signature-area { margin-top: 40px; padding-top: 20px; border-top: 1px solid #333; text-align: center; }
    .signature-line { display: inline-block; margin: 0 40px; text-align: center; }
    .signature-line p { margin: 0; padding-top: 40px; border-top: 1px solid #333; width: 200px; }
    .footer { text-align: center; margin-top: 50px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px; }
    .page-break { page-break-before: always; }
    @media print { body { background-color: white; padding: 0; } .student-report { box-shadow: none; } }
  </style>
</head>
<body>
  <div class="class-header">
    <h1>GRACE TENDER CARE SCHOOL</h1>
    <h2>${term.toUpperCase()} TERMINAL REPORT</h2>
    <h3>${className}</h3>
  </div>
  <div class="class-info">
    <table>
      <tr><td><strong>Total Students:</strong> ${students.length}</td><td><strong>Total Attendance Days:</strong> ${totalAttendance}</td></tr>
      <tr><td><strong>Vacation Date:</strong> ${vacationDate}</td><td><strong>Reopen Date:</strong> ${reopenDate}</td></tr>
      <tr><td><strong>Report Generated:</strong> ${new Date().toLocaleDateString()}</td><td><strong>Term:</strong> ${term.toUpperCase()}</td></tr>
    </table>
  </div>
  ${students.map((student, index) => `
    <div class="student-report ${index > 0 ? 'page-break' : ''}">
      <div class="student-header">
        <h2>${student.name}</h2>
        <div class="student-info">
          <table>
            <tr><td><strong>Student ID:</strong> ${student.studentId}</td><td><strong>Position:</strong> ${student.position} out of ${students.length}</td></tr>
            <tr><td><strong>Total Score:</strong> ${student.cumulated}</td><td><strong>Attendance:</strong> ${student.attendance} days out of ${totalAttendance}</td></tr>
            <tr><td><strong>House:</strong> ${student.house}</td><td><strong>Promoted to:</strong> ${student.promotion || 'N/A'}</td></tr>
            <tr><td><strong>Vacation Date:</strong> ${vacationDate}</td><td><strong>Reopen Date:</strong> ${reopenDate}</td></tr>
          </table>
        </div>
      </div>
      <table class="grades-table">
        <thead><tr>
          <th>Subject</th><th>Class Score<br>30%</th><th>Exam Score<br>70%</th>
          <th>Total<br>100%</th><th>Grade</th><th>Remarks</th>
        </tr></thead>
        <tbody>
          ${student.subjects.map(sub => `
            <tr>
              <td>${sub.name}</td><td>${sub.classScore}</td><td>${sub.examScore}</td>
              <td>${sub.total}</td><td><strong>${sub.grade}</strong></td><td>${sub.remark}</td>
            </tr>`).join('')}
        </tbody>
      </table>
      <div class="comments">
        <p><strong>Best Grade:</strong> ${student.bestGrade}</p>
        <p><strong>Worst Grade:</strong> ${student.worstGrade}</p>
        <p><strong>Student Interest:</strong> ${student.interest || 'N/A'}</p>
        <p><strong>Teacher's Comment:</strong> ${student.teacherComment || 'N/A'}</p>
        <p><strong>HOD's Comment:</strong> ${student.hodComment || 'N/A'}</p>
      </div>
      <div class="signature-area">
        <div class="signature-line"><p>Head Teacher</p></div>
        <div class="signature-line"><p>Class Teacher</p></div>
      </div>
    </div>`).join('')}
  <div class="footer"><p>Report generated on ${new Date().toLocaleString()} | Grace Tender Care School Terminal Report System</p></div>
</body>
</html>`;
}

function generateSummaryHTML(className, term, totalAttendance, vacationDate, reopenDate, reportResults, filename, kind) {
  const L = kind === 'bill'
    ? { noun: 'Bill', plural: 'Bills', entryUrl: '/admin/bill-entry', blurb: `A complete HTML file with every bill for ${className} (one per page, ready to print) has been generated.` }
    : { noun: 'Report', plural: 'Reports', entryUrl: '/admin/report-entry', blurb: `A complete HTML report for ${className} has been generated.` };
  const savedCount = reportResults.filter(r => r.saved).length;
  const failedCount = reportResults.filter(r => !r.saved).length;
  
  return `<!DOCTYPE html>
<html>
<head>
  <title>${L.noun} Summary - ${className}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5; }
    .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    h1 { color: #333; text-align: center; }
    .summary-box { background: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0; border-left: 5px solid #c62828; }
    .success { color: green; } .error { color: red; } .warning { color: orange; }
    .student-result { padding: 10px; margin: 10px 0; border-radius: 5px; border-left: 5px solid #ddd; }
    .student-result.success { border-left-color: #28a745; background-color: #d4edda; }
    .student-result.error { border-left-color: #dc3545; background-color: #f8d7da; }
    .actions { margin-top: 30px; text-align: center; }
    .btn { display: inline-block; padding: 12px 24px; margin: 8px; text-decoration: none; border-radius: 5px; font-weight: bold; transition: all 0.3s ease; }
    .btn-primary { background: #c62828; color: white; } .btn-primary:hover { background: #a31f1f; }
    .btn-secondary { background: #6c757d; color: white; } .btn-secondary:hover { background: #5a6268; }
    .btn-success { background: #28a745; color: white; } .btn-success:hover { background: #218838; }
    .term-badge { display: inline-block; padding: 5px 10px; background: #a31f1f; color: white; border-radius: 20px; font-size: 0.9em; margin-left: 10px; }
    ${BACK_CSS}
    .download-section { background: #e8f5e9; padding: 25px; border-radius: 10px; margin: 25px 0; text-align: center; border: 2px dashed #28a745; }
    .filename { background: #f8f9fa; padding: 10px; border-radius: 5px; margin: 15px 0; font-family: monospace; border: 1px solid #ddd; }
    .note { margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #666; font-size: 0.9em; }
  </style>
  <script>window.onload = function() { setTimeout(function() { document.getElementById('autoDownloadLink').click(); }, 1000); };</script>
<link rel="stylesheet" href="/admin-theme.css"></head>
<body>
  <div class="container">
    ${backButton('/admin/dashboard', 'Back to Dashboard')}
    <h1>${L.noun} Submission Summary <span class="term-badge">${term.toUpperCase()}</span></h1>
    <div class="summary-box">
      <h2>${className}</h2>
      <p><strong>Term:</strong> ${term}</p>
      ${totalAttendance ? `<p><strong>Total Attendance Days:</strong> ${totalAttendance}</p>` : ''}
      ${vacationDate ? `<p><strong>Vacation Date:</strong> ${vacationDate}</p>` : ''}
      ${reopenDate ? `<p><strong>Reopen Date:</strong> ${reopenDate}</p>` : ''}
      <p><strong>${L.plural} Processed:</strong> ${reportResults.length}</p>
      <p><strong class="success">Successfully Saved:</strong> ${savedCount}</p>
      <p><strong class="${failedCount > 0 ? 'error' : 'warning'}">Failed:</strong> ${failedCount}</p>
    </div>
    <div class="download-section">
      <div style="font-size:48px; color:#28a745;">📥</div>
      <h2>Class ${L.noun} Ready for Download</h2>
      <p>${L.blurb}</p>
      <div class="filename">${filename}</div>
      <a href="/download-class-report/${filename}" id="autoDownloadLink" class="btn btn-success" download>⬇ Download ${className} ${L.noun}</a>
      <p style="color:#666; font-size:0.9em;">(The download should start automatically. If not, click the button above.)</p>
    </div>
    <h2>Individual Student Results</h2>
    ${reportResults.map(result => `
      <div class="student-result ${result.saved ? 'success' : 'error'}">
        <strong>${result.name} (ID: ${result.studentId})</strong>
        ${result.saved ? 
          `<span class="success">✓ Saved successfully</span>${result.detail ? `<br><small>${result.detail}</small>` : result.position !== undefined ? `<br><small>Position: ${result.position} | Total Score: ${result.cumulated}</small>` : ''}` : 
          `<span class="error">✗ Failed to save</span><br><small>Error: ${result.error}</small>`}
      </div>`).join('')}
    <div class="actions">
      <a href="${L.entryUrl}" class="btn btn-primary">← Enter Another ${L.noun}</a>
      <a href="/admin/dashboard" class="btn btn-secondary">Return to Dashboard</a>
    </div>
    <div class="note"><p><strong>Note:</strong> ${L.plural} have been saved directly to the student files in the <code>users/</code> directory.</p></div>
  </div>
</body>
</html>`;
}

// ═══════════════════════════════════════════════════════════════
// MANAGE USERS: add / edit / remove student accounts (writes straight into the class files in /users)
// ═══════════════════════════════════════════════════════════════
const USERS_DIR = path.join(__dirname, 'users');
const BACKUP_DIR = path.join(__dirname, 'backups');
const DEFAULT_PROFILE_IMAGE = 'images/profiles/no_image.png';

function listClassFiles() {
  return fs.readdirSync(USERS_DIR)
    .filter(f => f.endsWith('.js') && !f.includes('admin'))
    .map(f => f.replace(/\.js$/, ''))
    .sort((a, b) => (parseInt(a, 10) || 0) - (parseInt(b, 10) || 0));
}

function classDisplayNameOf(cls) { return cls.replace(/^\d+_/, '').replace(/_/g, ' ').toUpperCase(); }

// Reads a class file fresh from disk (bypassing require's cache)
function readClassFile(cls) {
  const file = path.join(USERS_DIR, cls + '.js');
  delete require.cache[require.resolve(file)];
  return require(file);
}

// After a class file changes on disk, bring the in-memory users and the sibling-password map in line with it
function syncClassIntoUsers(cls, oldIds) {
  oldIds.forEach(id => { if (users[id] && !users[id].isAdmin) delete users[id]; });
  Object.assign(users, readClassFile(cls));
  rebuildPasswordMap();
}

// Safe write: build the new file text, prove it parses and holds exactly the intended data, back up the old file,
// then swap it in. If anything looks wrong nothing is touched.
function writeClassFile(cls, data) {
  const file = path.join(USERS_DIR, cls + '.js');
  const content = generatePrettyFileContent(data);

  const m = { exports: {} };
  new Function('module', content)(m);
  const wantIds = Object.keys(data).sort().join('|');
  const gotIds = Object.keys(m.exports).sort().join('|');
  if (wantIds !== gotIds) throw new Error('Verification failed: student list would not match');
  for (const id of Object.keys(data)) {
    if (m.exports[id].name !== data[id].name || m.exports[id].password !== data[id].password) {
      throw new Error('Verification failed for ' + id);
    }
  }

  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join(BACKUP_DIR, `${cls}.${stamp}.js.bak`));
  const old = fs.readdirSync(BACKUP_DIR).filter(f => f.startsWith(cls + '.') && f.endsWith('.js.bak')).sort();
  old.slice(0, Math.max(0, old.length - 15)).forEach(f => { try { fs.unlinkSync(path.join(BACKUP_DIR, f)); } catch (e) {} });

  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, content, 'utf8');
  fs.renameSync(tmp, file);
}

// ───── Class order, promotion and repetition ─────
// The classes are the files in /users, in number order (1_..., 2_..., ...). Promoting moves everyone to the next file.
// Students leaving the top class go to a "Graduates" archive file, so nothing is deleted and they can still log in.
const GRADUATES_CLASS = '99_graduates';

function promotionChain() { return listClassFiles().filter(c => c !== GRADUATES_CLASS); }

function nextClassOf(cls) {
  if (cls === GRADUATES_CLASS) return null;
  const chain = promotionChain(), i = chain.indexOf(cls);
  if (i < 0) return null;
  return i === chain.length - 1 ? GRADUATES_CLASS : chain[i + 1];
}

function prevClassOf(cls) {
  const chain = promotionChain();
  if (cls === GRADUATES_CLASS) return chain.length ? chain[chain.length - 1] : null;
  const i = chain.indexOf(cls);
  return i > 0 ? chain[i - 1] : null;
}

// Writes several class files as one unit. Every file is built and checked first, every old file is backed up,
// and if any step fails the files already swapped are put back - so a promotion is never left half done.
function writeClassFilesBatch(changes) {
  const classes = Object.keys(changes);
  const prepared = [];
  classes.forEach(cls => {
    const file = path.join(USERS_DIR, cls + '.js');
    const data = changes[cls];
    const content = generatePrettyFileContent(data);
    const m = { exports: {} };
    new Function('module', content)(m);
    if (Object.keys(data).sort().join('|') !== Object.keys(m.exports).sort().join('|')) throw new Error('Verification failed for ' + cls);
    for (const id of Object.keys(data)) {
      if (m.exports[id].name !== data[id].name || m.exports[id].password !== data[id].password) throw new Error('Verification failed for ' + id);
    }
    prepared.push({ cls, file, content, existed: fs.existsSync(file) });
  });

  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const saved = [];   // { file, backup|null }
  try {
    prepared.forEach(p => {
      let backup = null;
      if (p.existed) {
        backup = path.join(BACKUP_DIR, `${p.cls}.${stamp}.js.bak`);
        fs.copyFileSync(p.file, backup);
      }
      fs.writeFileSync(p.file + '.tmp', p.content, 'utf8');
      saved.push({ file: p.file, backup });
    });
    prepared.forEach(p => fs.renameSync(p.file + '.tmp', p.file));
  } catch (e) {
    saved.forEach(r => {
      try { fs.unlinkSync(r.file + '.tmp'); } catch (_) {}
      try { if (r.backup) fs.copyFileSync(r.backup, r.file); else fs.unlinkSync(r.file); } catch (_) {}
    });
    throw e;
  }

  // keep only the 15 newest backups per class, like single-file saves do
  prepared.forEach(p => {
    const old = fs.readdirSync(BACKUP_DIR).filter(f => f.startsWith(p.cls + '.') && f.endsWith('.js.bak')).sort();
    old.slice(0, Math.max(0, old.length - 15)).forEach(f => { try { fs.unlinkSync(path.join(BACKUP_DIR, f)); } catch (_) {} });
  });
}

// Bring the in-memory users and the sibling-password map in line with several class files that just changed
function syncClassesIntoUsers(classes, oldIds) {
  oldIds.forEach(id => { if (users[id] && !users[id].isAdmin) delete users[id]; });
  classes.forEach(cls => Object.assign(users, readClassFile(cls)));
  rebuildPasswordMap();
}

// Fresh start for a new school year: forget last year's saved reports, bills and gallery images
function clearSavedTerms(student) {
  const copy = { ...student };
  copy.customHTML = { term1: '', term2: '', term3: '' };
  copy.gallery = { term1: [], term2: [], term3: [] };
  delete copy.billPayments;
  return copy;
}

function cleanText(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }

function validateStudentFields(f) {
  if (!/^[A-Za-z0-9_.-]{1,30}$/.test(f.id)) return 'Student ID may only contain letters, numbers, dots, dashes and underscores (max 30 characters).';
  if (f.id.toLowerCase() === 'admin') return 'That ID is reserved.';
  if (!f.name) return 'Please enter the student\'s name.';
  if (f.name.length > 80) return 'Name is too long (80 characters max).';
  if (/[<>`\\]|\$\{/.test(f.name)) return 'Name cannot contain < > ` \\ or ${.';
  if (!f.password) return 'Please enter a password.';
  if (f.password.length > 50) return 'Password is too long (50 characters max).';
  return null;
}

function idTakenByAnother(id, exceptId) {
  const low = id.toLowerCase();
  if (Object.keys(teachers).some(k => k.toLowerCase() === low)) return true;   // a teacher already logs in with this name
  return Object.keys(users).some(k => k !== exceptId && k.toLowerCase() === low);
}

function requireAdminApi(req, res, next) {
  const u = req.session.user;
  if (!u || !users[u] || !users[u].isAdmin) return res.status(401).json({ error: 'Your session has expired. Please log in again.' });
  next();
}

function studentRow(id, s) {
  const terms = ['term1', 'term2', 'term3'];
  const saved = terms.filter(t => s.customHTML && String(s.customHTML[t] || '').trim()).length;
  return { id, name: s.name || '', password: s.password || '', savedTerms: saved };
}

app.get('/admin/manage-users', (req, res) => {
  const u = req.session.user;
  if (!u || !users[u] || !users[u].isAdmin) return res.redirect('/login.html');
  res.sendFile(path.join(__dirname, 'views', 'manage-users.html'));
});

// ───── Update User Bills: import paid amounts from a Ledger backup ─────
app.get('/admin/update-bills', (req, res) => {
  const u = req.session.user;
  if (!u || !users[u] || !users[u].isAdmin) return res.redirect('/login.html');
  res.sendFile(path.join(__dirname, 'views', 'update-bills.html'));
});

// Step 1: open the backup, find the students whose IDs exist in both systems, and show what would change (nothing is saved yet)
app.post('/admin/api/bills/preview', requireAdminApi, express.json({ limit: '100mb' }), (req, res) => {
  try {
    const b = req.body || {};
    const passphrase = typeof b.passphrase === 'string' ? b.passphrase : '';
    if (!passphrase) return res.status(400).json({ error: 'Enter the backup passphrase.' });
    let blob;
    try { blob = Buffer.from(String(b.data || ''), 'base64'); } catch (e) { blob = Buffer.alloc(0); }
    if (!blob.length) return res.status(400).json({ error: 'No file was received.' });

    const payload = decryptLbak(blob, passphrase);
    const ledgerStudents = Array.isArray(payload.students) ? payload.students : [];
    if (!ledgerStudents.length) return res.status(400).json({ error: 'There are no students in this backup.' });
    const ledgerTerm = payload.config && payload.config.currentTerm ? String(payload.config.currentTerm) : '';

    // match IDs ignoring case and stray spaces
    const byId = {};
    Object.keys(users).forEach(k => { if (!users[k].isAdmin) byId[k.trim().toLowerCase()] = k; });

    const matched = [], notInSystem = [];
    ledgerStudents.forEach(ls => {
      const lid = String(ls && ls.id != null ? ls.id : '').trim();
      if (!lid) return;
      const key = byId[lid.toLowerCase()];
      if (!key) { notInSystem.push({ id: lid, name: String(ls.name || '') }); return; }
      matched.push({ key, paid: ledgerPaidTotal(ls) });
    });

    req.session.billUpdate = { createdAt: Date.now(), ledgerTerm, matched };
    res.json({
      exportedAt: payload.exportedAt || null,
      ledgerTerm,
      detectedTerm: detectTermKey(ledgerTerm),
      currentTerm: getCurrentTerm(),
      inBackup: ledgerStudents.length,
      notInSystem: notInSystem.slice(0, 200),
      notInSystemCount: notInSystem.length,
      matched: matched.map(m => ({
        id: m.key, name: users[m.key].name, paid: m.paid,
        totals: { term1: getBillTotal(users[m.key], 'term1'), term2: getBillTotal(users[m.key], 'term2'), term3: getBillTotal(users[m.key], 'term3') }
      }))
    });
  } catch (e) {
    res.status(400).json({ error: e.message || 'Could not read the backup.' });
  }
});

// Step 2: save the paid amounts for the chosen term onto each matching student who has a bill for it
app.post('/admin/api/bills/apply', requireAdminApi, express.json({ limit: '50kb' }), (req, res) => {
  try {
    const st = req.session.billUpdate;
    if (!st || Date.now() - st.createdAt > 30 * 60 * 1000) return res.status(400).json({ error: 'That backup has expired. Please upload it again.' });
    const term = String((req.body || {}).term || '');
    if (!BILL_TERMS.includes(term)) return res.status(400).json({ error: 'Choose which term these payments are for.' });

    const stamp = new Date().toISOString();
    const targets = [];     // { key, paid, total }
    const noBill = [];
    st.matched.forEach(m => {
      const u = users[m.key];
      if (!u) return;
      const total = getBillTotal(u, term);
      if (total === null) noBill.push(m.key); else targets.push({ key: m.key, paid: m.paid, total });
    });
    if (!targets.length) return res.status(400).json({ error: 'None of the matching students has a bill saved for that term, so there is nothing to update.' });

    // group by class file and write them together (with backups, all or nothing)
    const changes = {}, oldIds = [];
    listClassFiles().forEach(cls => {
      const data = readClassFile(cls);
      const mine = targets.filter(t => data[t.key]);
      if (!mine.length) return;
      Object.keys(data).forEach(id => oldIds.push(id));
      const copy = { ...data };
      mine.forEach(t => {
        const bp = { ...(copy[t.key].billPayments || {}) };
        bp[term] = { paid: t.paid, billTotal: t.total, updatedAt: stamp, source: 'ledger', ledgerTerm: st.ledgerTerm || '' };
        copy[t.key] = { ...copy[t.key], billPayments: bp };
      });
      changes[cls] = copy;
    });
    writeClassFilesBatch(changes);
    syncClassesIntoUsers(Object.keys(changes), oldIds);
    delete req.session.billUpdate;
    console.log(`[ADMIN] Bill payments updated for ${targets.length} students (${term}, ledger term "${st.ledgerTerm}"); ${noBill.length} had no bill`);
    res.json({ ok: true, updated: targets.length, noBill: noBill.length });
  } catch (e) {
    console.error('[ADMIN] Bill update failed:', e.message);
    res.status(500).json({ error: 'Could not save. Nothing was changed. (' + e.message + ')' });
  }
});

// ═══════════════════════════════════════════════════════════════
// TEACHER DASHBOARD
// ═══════════════════════════════════════════════════════════════
app.get('/teacher/dashboard', (req, res) => {
  const staff = reportStaff(req);
  if (!staff) return res.redirect('/login.html');
  if (staff.role === 'admin') return res.redirect('/admin/dashboard');

  const chips = staff.classes.map(c => {
    let n = 0; try { n = Object.keys(readClassFile(c)).length; } catch (e) {}
    return `<span class="chip">${safeHtml(classDisplayNameOf(c))} <small>(${n} student${n === 1 ? '' : 's'})</small></span>`;
  }).join('');

  res.send(`
  <!DOCTYPE html><html><head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Teacher Dashboard</title>
    <link rel="icon" type="image/jpg" href="images/favicon.png">
    <style>
      body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; background-color: #f5f5f5; }
      .header { background: #c62828; color: white; padding: 20px; border-radius: 10px; margin-bottom: 24px; text-align: center; }
      .panel { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); margin-bottom: 24px; }
      .panel h3 { margin-top: 0; color: #c62828; }
      .chip { display: inline-block; background: #fdecec; color: #a31f1f; font-weight: bold; padding: 8px 14px; border-radius: 20px; margin: 4px 6px 4px 0; }
      .chip small { font-weight: normal; color: #777; }
      .menu-item { display: block; background: white; padding: 25px; border-radius: 10px; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.1); text-decoration: none; color: #333; transition: transform 0.3s, box-shadow 0.3s; margin-bottom: 24px; }
      .menu-item:hover { transform: translateY(-5px); box-shadow: 0 5px 20px rgba(0,0,0,0.2); }
      .menu-item h3 { margin: 0 0 6px; color: #c62828; }
      .menu-item p { margin: 0; }
      .logout { display: inline-block; padding: 10px 20px; background: #8e1b1b; color: white; text-decoration: none; border-radius: 5px; }
      .logout:hover { background: #6f1414; }
    </style>
  <link rel="stylesheet" href="/admin-theme.css"></head><body>
    <div class="header"><h1>Teacher Dashboard</h1><p>Welcome, ${safeHtml(staff.name)}</p></div>
    <div class="panel">
      <h3>Your classes</h3>
      ${chips || '<p style="margin:0;color:#555;">No class has been assigned to you yet. Please ask the administrator.</p>'}
    </div>
    ${staff.classes.length ? '<a href="/admin/report-entry" class="menu-item"><h3>📝 Enter Report</h3><p>Enter terminal reports for your class</p></a>' : ''}
    <div style="text-align: center;"><a href="/logout" class="logout">Logout</a></div>
  </body></html>`);
});

// ═══════════════════════════════════════════════════════════════
// MANAGE TEACHERS (admin only)
// ═══════════════════════════════════════════════════════════════
app.get('/admin/manage-teachers', (req, res) => {
  const u = req.session.user;
  if (!u || !users[u] || !users[u].isAdmin) return res.redirect('/login.html');
  res.sendFile(path.join(__dirname, 'views', 'manage-teachers.html'));
});

function assignableClasses() { return listClassFiles().filter(c => c !== GRADUATES_CLASS); }

function teacherView(username) {
  const t = teachers[username];
  return { username, name: t.name, classes: teacherClasses(username), createdAt: t.createdAt || null };
}

function validateTeacherFields(f, needPassword) {
  if (!f.name || f.name.length < 2 || f.name.length > 60) return 'Enter the teacher\u2019s name (2 to 60 characters).';
  if (!/^[A-Za-z0-9._-]{3,30}$/.test(f.username)) return 'The username must be 3 to 30 characters: letters, numbers, dot, dash or underscore, with no spaces.';
  if (needPassword && (f.password.length < 6 || f.password.length > 100)) return 'The password must be at least 6 characters.';
  return '';
}

function cleanClassList(list) {
  const ok = new Set(assignableClasses());
  const arr = Array.isArray(list) ? list.map(String) : [];
  return arr.filter((c, i) => ok.has(c) && arr.indexOf(c) === i);
}

app.get('/admin/api/teachers', requireAdminApi, (req, res) => {
  const classes = assignableClasses().map(cls => ({
    cls, name: classDisplayNameOf(cls), count: Object.keys(readClassFile(cls)).length,
    teachers: Object.keys(teachers).filter(k => teacherClasses(k).includes(cls)).map(k => teachers[k].name)
  }));
  const list = Object.keys(teachers).map(teacherView).sort((a, b) => a.name.localeCompare(b.name));
  res.json({ teachers: list, classes });
});

app.post('/admin/api/teachers/add', requireAdminApi, express.json({ limit: '50kb' }), (req, res) => {
  try {
    const b = req.body || {};
    const f = { name: cleanText(b.name), username: cleanText(b.username), password: String(b.password == null ? '' : b.password) };
    const bad = validateTeacherFields(f, true);
    if (bad) return res.status(400).json({ error: bad });
    if (findTeacherKey(f.username) || Object.keys(users).some(k => k.toLowerCase() === f.username.toLowerCase()))
      return res.status(409).json({ error: `The username "${f.username}" is already in use by another account.` });
    const next = JSON.parse(JSON.stringify(teachers));
    next[f.username] = { name: f.name, hash: hashPassword(f.password), pv: newVersion(), classes: cleanClassList(b.classes), createdAt: new Date().toISOString() };
    saveTeachers(next);
    console.log(`[ADMIN] Added teacher ${f.username} (${f.name})`);
    res.json({ ok: true, teacher: teacherView(f.username) });
  } catch (e) {
    console.error('[ADMIN] Add teacher failed:', e.message);
    res.status(500).json({ error: 'Could not save. Nothing was changed.' });
  }
});

// Change a teacher's name, username and classes (the classes sent replace the old list, so this also adds or removes classes)
app.post('/admin/api/teachers/update', requireAdminApi, express.json({ limit: '50kb' }), (req, res) => {
  try {
    const b = req.body || {};
    const orig = String(b.originalUsername || '');
    if (!teachers[orig]) return res.status(404).json({ error: 'That teacher no longer exists. Refresh the page.' });
    const f = { name: cleanText(b.name), username: cleanText(b.username), password: '' };
    const bad = validateTeacherFields(f, false);
    if (bad) return res.status(400).json({ error: bad });
    const renamed = f.username !== orig;
    if (renamed) {
      const taken = Object.keys(teachers).some(k => k !== orig && k.toLowerCase() === f.username.toLowerCase())
        || Object.keys(users).some(k => k.toLowerCase() === f.username.toLowerCase());
      if (taken) return res.status(409).json({ error: `The username "${f.username}" is already in use by another account.` });
    }
    const next = JSON.parse(JSON.stringify(teachers));
    const rec = next[orig];
    delete next[orig];
    rec.name = f.name;
    rec.classes = cleanClassList(b.classes);
    if (renamed) rec.pv = newVersion();   // signs the old username out
    next[f.username] = rec;
    saveTeachers(next);
    console.log(`[ADMIN] Updated teacher ${orig}${renamed ? ' -> ' + f.username : ''}: classes = ${rec.classes.join(', ') || 'none'}`);
    res.json({ ok: true, teacher: teacherView(f.username) });
  } catch (e) {
    console.error('[ADMIN] Update teacher failed:', e.message);
    res.status(500).json({ error: 'Could not save. Nothing was changed.' });
  }
});

app.post('/admin/api/teachers/password', requireAdminApi, express.json({ limit: '50kb' }), (req, res) => {
  try {
    const b = req.body || {};
    const username = String(b.username || '');
    if (!teachers[username]) return res.status(404).json({ error: 'That teacher no longer exists. Refresh the page.' });
    const pw = String(b.password == null ? '' : b.password);
    if (pw.length < 6 || pw.length > 100) return res.status(400).json({ error: 'The password must be at least 6 characters.' });
    const next = JSON.parse(JSON.stringify(teachers));
    next[username].hash = hashPassword(pw);
    next[username].pv = newVersion();     // signs the teacher out everywhere
    saveTeachers(next);
    console.log(`[ADMIN] Changed the password of teacher ${username}`);
    res.json({ ok: true });
  } catch (e) {
    console.error('[ADMIN] Teacher password failed:', e.message);
    res.status(500).json({ error: 'Could not save. Nothing was changed.' });
  }
});

app.post('/admin/api/teachers/delete', requireAdminApi, express.json({ limit: '50kb' }), (req, res) => {
  try {
    const username = String((req.body || {}).username || '');
    if (!teachers[username]) return res.status(404).json({ error: 'That teacher no longer exists. Refresh the page.' });
    const next = JSON.parse(JSON.stringify(teachers));
    const name = next[username].name;
    delete next[username];
    saveTeachers(next);
    console.log(`[ADMIN] Removed teacher ${username} (${name})`);
    res.json({ ok: true, name });
  } catch (e) {
    console.error('[ADMIN] Remove teacher failed:', e.message);
    res.status(500).json({ error: 'Could not save. Nothing was changed.' });
  }
});

// Current term (admin only): the term students open into and report/bill forms start on
app.get('/admin/api/current-term', requireAdminApi, (req, res) => {
  res.json({ term: getCurrentTerm(), updatedAt: settings.termUpdatedAt || null });
});
app.post('/admin/api/current-term', requireAdminApi, express.json({ limit: '5kb' }), (req, res) => {
  try {
    const term = String((req.body || {}).term || '');
    if (!TERM_KEYS.includes(term)) return res.status(400).json({ error: 'Choose Term 1, Term 2 or Term 3.' });
    const next = { ...settings, currentTerm: term, termUpdatedAt: new Date().toISOString(), termUpdatedBy: req.session.user };
    saveSettings(next);
    console.log(`[ADMIN] ${req.session.user} set the current term to ${term}`);
    res.json({ ok: true, term, label: TERM_LABELS[term], updatedAt: next.termUpdatedAt });
  } catch (e) {
    console.error('[ADMIN] Could not save the current term:', e.message);
    res.status(500).json({ error: 'Could not save. The term was not changed.' });
  }
});

// Open a student's portal as an admin (view only; the admin stays logged in as admin)
app.get('/admin/view-student', (req, res) => {
  const u = req.session.user;
  if (!u || !users[u] || !users[u].isAdmin) return res.redirect('/login.html');
  const id = String(req.query.id || '');
  if (!users[id] || users[id].isAdmin) return res.redirect('/admin/manage-users');
  req.session.viewAs = id;
  console.log(`[ADMIN] ${u} opened the portal of ${id} (${users[id].name})`);
  res.redirect('/dashboard');
});

app.get('/admin/exit-view', (req, res) => {
  delete req.session.viewAs;
  res.redirect('/admin/manage-users');
});

app.get('/admin/api/classes', requireAdminApi, (req, res) => {
  const classes = listClassFiles().map(cls => {
    const next = nextClassOf(cls), prev = prevClassOf(cls);
    return {
      cls, name: classDisplayNameOf(cls), count: Object.keys(readClassFile(cls)).length,
      next, nextName: next ? classDisplayNameOf(next) : null,
      prev, prevName: prev ? classDisplayNameOf(prev) : null,
      isGraduates: cls === GRADUATES_CLASS
    };
  });
  res.json({ classes });
});

app.get('/admin/api/students', requireAdminApi, (req, res) => {
  const cls = String(req.query.cls || '');
  if (!listClassFiles().includes(cls)) return res.status(400).json({ error: 'Unknown class.' });
  const data = readClassFile(cls);
  const students = Object.keys(data).filter(id => !data[id].isAdmin).map(id => studentRow(id, data[id]));
  res.json({ students });
});

app.post('/admin/api/students/add', requireAdminApi, express.json({ limit: '50kb' }), (req, res) => {
  try {
    const b = req.body || {};
    const cls = String(b.cls || '');
    if (!listClassFiles().includes(cls)) return res.status(400).json({ error: 'Please choose a class.' });
    const f = { id: cleanText(b.id), name: cleanText(b.name), password: String(b.password == null ? '' : b.password).trim() };
    const bad = validateStudentFields(f);
    if (bad) return res.status(400).json({ error: bad });
    if (idTakenByAnother(f.id, null)) return res.status(409).json({ error: `The ID "${f.id}" is already used by another student.` });

    const data = readClassFile(cls);
    data[f.id] = {
      name: f.name,
      password: f.password,
      info: '',
      image: DEFAULT_PROFILE_IMAGE,
      showExtraDiv: false,
      links: [],
      gallery: { term1: [], term2: [], term3: [] },
      customHTML: { term1: '', term2: '', term3: '' }
    };
    writeClassFile(cls, data);
    syncClassIntoUsers(cls, Object.keys(data).filter(k => k !== f.id));
    console.log(`[ADMIN] Added student ${f.id} (${f.name}) to ${cls}`);
    res.json({ ok: true, student: studentRow(f.id, users[f.id]) });
  } catch (e) {
    console.error('[ADMIN] Add student failed:', e.message);
    res.status(500).json({ error: 'Could not save. Nothing was changed. (' + e.message + ')' });
  }
});

app.post('/admin/api/students/update', requireAdminApi, express.json({ limit: '50kb' }), (req, res) => {
  try {
    const b = req.body || {};
    const cls = String(b.cls || '');
    if (!listClassFiles().includes(cls)) return res.status(400).json({ error: 'Unknown class.' });
    const originalId = String(b.originalId || '');
    const data = readClassFile(cls);
    const current = data[originalId];
    if (!current || current.isAdmin) return res.status(404).json({ error: 'That student no longer exists. Refresh the page.' });

    const f = { id: cleanText(b.id), name: cleanText(b.name), password: String(b.password == null ? '' : b.password).trim() };
    const bad = validateStudentFields(f);
    if (bad) return res.status(400).json({ error: bad });
    if (f.id !== originalId && idTakenByAnother(f.id, originalId)) return res.status(409).json({ error: `The ID "${f.id}" is already used by another student.` });

    const updated = { ...current, name: f.name, password: f.password };
    let replaced = 0;

    // Optionally carry the new name / ID into the reports and bills already saved on the student's page
    if (b.updateSaved && updated.customHTML) {
      const swaps = [];
      if (f.name !== current.name) {
        swaps.push([safeHtml(current.name), safeHtml(f.name)]);
        if (current.name !== safeHtml(current.name)) swaps.push([current.name, safeHtml(f.name)]);
      }
      if (f.id !== originalId) swaps.push([`Index: ${originalId}`, `Index: ${f.id}`]);
      if (swaps.length) {
        updated.customHTML = { ...updated.customHTML };
        Object.keys(updated.customHTML).forEach(t => {
          let h = updated.customHTML[t];
          if (typeof h !== 'string' || !h) return;
          swaps.forEach(([from, to]) => {
            if (!from) return;
            const parts = h.split(from);
            if (parts.length > 1) { replaced += parts.length - 1; h = parts.join(to); }
          });
          updated.customHTML[t] = h;
        });
      }
    }

    delete data[originalId];
    data[f.id] = updated;
    writeClassFile(cls, data);
    syncClassIntoUsers(cls, Object.keys(data).filter(k => k !== f.id).concat(originalId));
    console.log(`[ADMIN] Updated student ${originalId} -> ${f.id} (${f.name}) in ${cls}`);
    res.json({ ok: true, replaced, student: studentRow(f.id, users[f.id]) });
  } catch (e) {
    console.error('[ADMIN] Update student failed:', e.message);
    res.status(500).json({ error: 'Could not save. Nothing was changed. (' + e.message + ')' });
  }
});

app.post('/admin/api/students/delete', requireAdminApi, express.json({ limit: '50kb' }), (req, res) => {
  try {
    const b = req.body || {};
    const cls = String(b.cls || '');
    if (!listClassFiles().includes(cls)) return res.status(400).json({ error: 'Unknown class.' });
    const id = String(b.id || '');
    const data = readClassFile(cls);
    if (!data[id] || data[id].isAdmin) return res.status(404).json({ error: 'That student no longer exists. Refresh the page.' });

    const name = data[id].name;
    delete data[id];
    writeClassFile(cls, data);
    syncClassIntoUsers(cls, Object.keys(data).concat(id));
    console.log(`[ADMIN] Removed student ${id} (${name}) from ${cls}`);
    res.json({ ok: true });
  } catch (e) {
    console.error('[ADMIN] Delete student failed:', e.message);
    res.status(500).json({ error: 'Could not save. Nothing was changed. (' + e.message + ')' });
  }
});


// Mass promotion: every student moves up one class. The top class moves to Graduates. Nothing is deleted.
app.post('/admin/api/students/promote-all', requireAdminApi, express.json({ limit: '50kb' }), (req, res) => {
  try {
    const b = req.body || {};
    if (b.confirm !== true) return res.status(400).json({ error: 'Promotion was not confirmed.' });
    const clearReports = b.clearReports === true;

    const chain = promotionChain();
    if (!chain.length) return res.status(400).json({ error: 'There are no classes to promote.' });
    const current = {};
    chain.forEach(c => { current[c] = readClassFile(c); });
    const top = chain[chain.length - 1];
    const total = chain.reduce((n, c) => n + Object.keys(current[c]).length, 0);
    if (!total) return res.status(400).json({ error: 'There are no students to promote.' });

    const changes = {};
    const oldIds = [];
    chain.forEach((c, i) => {
      Object.keys(current[c]).forEach(id => oldIds.push(id));
      const prevData = i === 0 ? {} : current[chain[i - 1]];
      const incoming = {};
      Object.keys(prevData).forEach(id => { incoming[id] = clearReports ? clearSavedTerms(prevData[id]) : prevData[id]; });
      changes[c] = incoming;
    });

    // the top class graduates into the archive (their saved reports are always kept)
    const graduating = current[top];
    const gradFile = path.join(USERS_DIR, GRADUATES_CLASS + '.js');
    const gradData = fs.existsSync(gradFile) ? { ...readClassFile(GRADUATES_CLASS) } : {};
    Object.keys(gradData).forEach(id => oldIds.push(id));
    const graduated = Object.keys(graduating).length;
    if (graduated || fs.existsSync(gradFile)) {
      Object.assign(gradData, graduating);
      changes[GRADUATES_CLASS] = gradData;
    }

    writeClassFilesBatch(changes);
    syncClassesIntoUsers(Object.keys(changes), oldIds);
    console.log(`[ADMIN] Promoted ${total} students one class up (${graduated} graduated, clearReports=${clearReports})`);
    res.json({ ok: true, promoted: total, graduated });
  } catch (e) {
    console.error('[ADMIN] Promotion failed:', e.message);
    res.status(500).json({ error: 'Could not promote. Nothing was changed. (' + e.message + ')' });
  }
});

// Move one student to a neighbouring class (shared by Promote and Repeat). Their saved reports and bills go with them.
function moveOneStudent(cls, id, target) {
  const from = readClassFile(cls);
  if (!from[id] || from[id].isAdmin) return { status: 404, error: 'That student no longer exists. Refresh the page.' };
  const targetFile = path.join(USERS_DIR, target + '.js');
  const to = fs.existsSync(targetFile) ? { ...readClassFile(target) } : {};   // Graduates is created on first use
  if (to[id]) return { status: 409, error: `The ID "${id}" already exists in ${classDisplayNameOf(target)}.` };
  const name = from[id].name;
  const rest = { ...from };
  to[id] = from[id];
  delete rest[id];
  const oldIds = Object.keys(from).concat(Object.keys(to).filter(k => k !== id));
  writeClassFilesBatch({ [cls]: rest, [target]: to });
  syncClassesIntoUsers([cls, target], oldIds);
  return { ok: true, name, toName: classDisplayNameOf(target) };
}

function handleMove(direction) {
  return (req, res) => {
    try {
      const b = req.body || {};
      const cls = String(b.cls || '');
      if (!listClassFiles().includes(cls)) return res.status(400).json({ error: 'Unknown class.' });
      const target = direction === 'promote' ? nextClassOf(cls) : prevClassOf(cls);
      if (!target) {
        return res.status(400).json({ error: direction === 'promote'
          ? 'Graduates are already past the top class, so there is no class to promote them to.'
          : 'This is the lowest class, so there is no class to send the student back to.' });
      }
      const id = String(b.id || '');
      const r = moveOneStudent(cls, id, target);
      if (!r.ok) return res.status(r.status).json({ error: r.error });
      console.log(`[ADMIN] ${direction === 'promote' ? 'Promoted' : 'Sent back'} ${id} (${r.name}) from ${cls} to ${target}`);
      res.json(r);
    } catch (e) {
      console.error('[ADMIN] Move failed:', e.message);
      res.status(500).json({ error: 'Could not save. Nothing was changed. (' + e.message + ')' });
    }
  };
}

// Promote one student a class ahead (JHS 3 -> Graduates)
app.post('/admin/api/students/promote', requireAdminApi, express.json({ limit: '50kb' }), handleMove('promote'));
// Repetition: send one student back a class
app.post('/admin/api/students/repeat', requireAdminApi, express.json({ limit: '50kb' }), handleMove('repeat'));

app.get('/logout', (req, res) => {
  const username = req.session.user;
  const ip = getClientIP(req);
  if (username) console.log(`[LOGOUT] ${username} logged out from IP: ${ip} at ${new Date().toLocaleString()}`);
  req.session.destroy();
  res.redirect('/');
});

function cleanupTempFiles() {
  const tempDir = path.join(__dirname, 'public', 'temp_reports');
  if (fs.existsSync(tempDir)) {
    const files = fs.readdirSync(tempDir);
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;
    files.forEach(file => {
      const filePath = path.join(tempDir, file);
      const stats = fs.statSync(filePath);
      if (now - stats.mtimeMs > oneHour) {
        fs.unlinkSync(filePath);
        console.log(`[CLEANUP] Deleted old temp file: ${file}`);
      }
    });
  }
}

app.use((req, res) => {
  if (req.path.startsWith('/admin/api/')) return res.status(404).json({ error: 'Not found' });
  sendErrorPage(req, res, 404, 'The page you asked for does not exist.', 'Page not found');
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Loaded ${Object.keys(users).length} users from files`);
  cleanupTempFiles();
});
