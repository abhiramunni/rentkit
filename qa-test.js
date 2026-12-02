/* RentKit QA — headless jsdom, no external resources.
   Ground truth (hand-verified 2 Dec 2026):
   - maxRent(45000) = 13,500 (30% rule). 18,000/45,000 = 40% -> verdict "Stretch".
   - Day-one cash at defaults (rent 18,000, deposit 5 mo, brokerage 1 mo, shifting 5,000, setup 10,000)
     = 90,000 + 18,000 + 18,000 + 5,000 + 10,000 = 141,000.
   - L1 Whitefield: trueMonthly = 15,000+1,500+500+800+15,000/11(1,363.64) = 19,164 (rounded).
     Upfront = 3*15,000 + 15,000 + 15,000 + 5,000 + 10,000 = 90,000.
     Score vs 45,000 pay: 100 - 15 (rent > 30%) - 2 (broker) = 83 -> "Fair deal".
   - L2 Hebbal: trueMonthly = 22,000+1,200+500+1,200+0 = 24,900. Upfront = 44,000+22,000+0+5,000+10,000 = 81,000.
     Score: 100 - 15 (rent > 30%) - 10 (rent > 40%) = 75.
   - L9 Indiranagar: score = 100 - 15 - 10 - 35 (dep 10 -> 7*5) + 3 (furnished) - 2 (broker) = 41 -> "Think twice".
   - Estimator defaults (rent 18,000, maint 1,500, dep 5, 2 BHK, shift 5,000, broker on):
     utils = 1,500+500+1,200 = 3,200; brokerage share = 18,000/11 = 1,636.36;
     trueMonthly = 22,836; upfront = 90,000+18,000+18,000+5,000+10,000 = 141,000; buffer = 22,836*6 = 137,016.
   - Counts: 12 listings, 8 areas, 12 visit checks, 6 guides.
   - 1 BHK filter -> 6 listings (L1, L3, L6, L8, L10, L12). Max-rent 16,000 -> 4 (L1, L3, L6, L10).
   - maxRent(60,000) = 18,000.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message)));
vc.on('error', e => errors.push('console.error: ' + e));

const dom = new JSDOM(html, {
  url: 'https://example.com/',
  runScripts: 'dangerously',
  virtualConsole: vc,
  beforeParse(window) {
    window.confirm = () => true;
    window.prompt = () => null;
    if (window.Element && window.Element.prototype) {
      window.Element.prototype.scrollIntoView = function () {};
    }
    window.document.execCommand = () => true;
    try { window.localStorage.setItem('rentkit-v1', JSON.stringify({ seen: true })); } catch (e) {}
  }
});
const { window } = dom;
const { document } = window;

let pass = 0, fail = 0;
function t(name, cond, extra) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}
function txt(id) { const el = document.getElementById(id); return el ? el.textContent : null; }
function cards() { return document.querySelectorAll('#listingGrid .lcard'); }

// 1. No JS errors
t('zero jsdom/console errors', errors.length === 0, errors.join(' | '));

// 2. Static structure
t('intro present', !!document.getElementById('intro'));
t('hero photo present', !!document.querySelector('.hero img'));
t('flat-lay photo present', !!document.querySelector('.band img'));
t('12 listings rendered', cards().length === 12, 'got ' + cards().length);
t('8 area cards', document.querySelectorAll('#areaGrid .acard').length === 8);
t('12 visit checks', document.querySelectorAll('#visitList .check').length === 12);
t('6 guide cards', document.querySelectorAll('#guideGrid .gcard').length === 6);
t('no pictographic emoji in body text', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(document.body.textContent));
t('no dingbat glyphs', !/[✓★☆✕✔]/.test(document.body.textContent), 'found dingbat');

// 3. Affordability defaults (income 45,000, rent 18,000, deposit 5)
t('max rent 13,500', txt('maxRent') === '₹13,500', txt('maxRent'));
t('rent share 40%', txt('rentShare') === '40%', txt('rentShare'));
t('day-one cash 141,000', txt('dayOne') === '₹1,41,000', txt('dayOne'));
t('verdict is Stretch', /Stretch/.test(txt('affordVerdict')), txt('affordVerdict'));

// 4. Affordability change: income 60,000 -> max rent 18,000, verdict Comfortable
const inc = document.getElementById('income');
inc.value = '60000';
inc.dispatchEvent(new window.Event('input', { bubbles: true }));
t('income 60k -> max rent 18,000', txt('maxRent') === '₹18,000', txt('maxRent'));
t('income 60k -> verdict Comfortable', /Comfortable/.test(txt('affordVerdict')), txt('affordVerdict'));
// back to 45,000 for listing maths
inc.value = '45000';
inc.dispatchEvent(new window.Event('input', { bubbles: true }));

// 5. Listing card content — L1 Whitefield is top-scored? Check scores via drawer-free data:
// find L1 card and check true cost + upfront text
let l1 = null, l9 = null;
cards().forEach(c => { if (c.getAttribute('data-id') === 'L1') l1 = c; if (c.getAttribute('data-id') === 'L9') l9 = c; });
t('L1 card exists', !!l1);
t('L1 true cost 19,164', l1 && /19,164/.test(l1.textContent), l1 && l1.textContent.slice(0, 200));
t('L1 upfront 90,000', l1 && /90,000/.test(l1.textContent));
t('L1 score 83', l1 && />83</.test(l1.innerHTML), l1 && l1.innerHTML.slice(0, 300));
t('L9 score 41', l9 && />41</.test(l9.innerHTML));

// 6. Drawer opens with cost breakdown
l1.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
t('drawer opens', document.getElementById('drawerWrap').classList.contains('open'));
t('drawer shows true monthly 19,164', /19,164/.test(document.getElementById('drawer').textContent));
t('drawer shows deposit 45,000', /45,000/.test(document.getElementById('drawer').textContent));
t('drawer shows rent fits? no — 15,000 above 13,500 ceiling note', /above your 30% ceiling/.test(document.getElementById('drawer').textContent));
// close drawer
document.querySelector('#drawerWrap [data-close]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
t('drawer closes', !document.getElementById('drawerWrap').classList.contains('open'));

// 7. Filters: 1 BHK -> 6
document.querySelector('[data-bhk="1"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
t('1 BHK filter -> 6 cards', cards().length === 6, 'got ' + cards().length);
document.querySelector('[data-bhk="all"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
t('all filter restores 12', cards().length === 12);
// max rent 16,000 -> 4
const mr = document.getElementById('maxRentIn');
mr.value = '16000';
mr.dispatchEvent(new window.Event('input', { bubbles: true }));
t('max rent 16,000 -> 4 cards', cards().length === 4, 'got ' + cards().length);
mr.value = '40000';
mr.dispatchEvent(new window.Event('input', { bubbles: true }));
t('max rent reset -> 12', cards().length === 12);

// 8. Shortlist + compare: star L1 and L2
function star(id) {
  const btn = document.querySelector('[data-star="' + id + '"]');
  btn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
}
star('L1'); star('L2');
t('shortlist count 2', /Shortlist: 2/.test(txt('shortCount')), txt('shortCount'));
t('compare table appears', !!document.querySelector('#compareWrap table'));
t('compare shows L1 true cost 19,164', /19,164/.test(document.getElementById('compareWrap').textContent));
t('compare shows L2 true cost 24,900', /24,900/.test(document.getElementById('compareWrap').textContent));

// 9. Estimator defaults
t('estimator true monthly 22,836', txt('trueMonthly') === '₹22,836', txt('trueMonthly'));
t('estimator upfront 141,000', txt('oUpfront') === '₹1,41,000', txt('oUpfront'));
t('estimator buffer 137,016', txt('oBuffer') === '₹1,37,016', txt('oBuffer'));
// broker off -> brokerage share 0, true monthly = 18,000+3,200 = 21,200
const br = document.getElementById('cBroker');
br.checked = false;
br.dispatchEvent(new window.Event('change', { bubbles: true }));
t('broker off -> true monthly 21,200', txt('trueMonthly') === '₹21,200', txt('trueMonthly'));
t('broker off -> brokerage row 0', txt('oBrok') === '₹0', txt('oBrok'));
br.checked = true;
br.dispatchEvent(new window.Event('change', { bubbles: true }));

// 10. Visit checklist: tick 3 -> 25%
const tickBox = i => { const b = document.querySelectorAll('#visitList input[type=checkbox]')[i]; b.checked = true; b.dispatchEvent(new window.Event('change', { bubbles: true })); };
[0, 1, 2].forEach(tickBox);
t('visit 3/12 -> 25%', txt('visitPct') === '25%', txt('visitPct'));
t('visit label 3 of 12', /3 of 12/.test(txt('visitLabel')), txt('visitLabel'));

// 11. Coach opens
document.getElementById('showCoach').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
t('coach shows', document.getElementById('coach').classList.contains('show'));
t('coach step 1 text', /Step 1 of 3/.test(txt('coachTitle')));
document.getElementById('coachNext').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
t('coach advances to step 2', /Step 2 of 3/.test(txt('coachTitle')));
document.getElementById('coachSkip').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
t('coach hides on skip', !document.getElementById('coach').classList.contains('show'));

// 12. Copy summary builds (clipboard stubbed via execCommand)
document.getElementById('copySummary').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
t('toast shows after copy', document.getElementById('toast').classList.contains('show'));

// 13. Remove samples empties grid, then erase-all restores
document.getElementById('removeSamples').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
t('remove samples -> 0 cards', cards().length === 0, 'got ' + cards().length);
document.getElementById('eraseAll').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
t('erase-all restores 12 cards', cards().length === 12, 'got ' + cards().length);
t('erase-all resets income to 45,000', document.getElementById('income').value === '45000');

console.log('\nRentKit QA: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
