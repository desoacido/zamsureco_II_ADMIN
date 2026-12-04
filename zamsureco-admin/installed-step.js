// installed-step.js
// Adds the "Installed" stage: Installation Scheduled -> Installed -> Energized
// Load this right AFTER the main <script> block of the applications page.
(function () {
  NEXT_STEP['Installation Scheduled'] = 'Confirm meter installation';
  NEXT_STEP['Installed'] = 'Energize & give account no.';
  STATUS_STYLE['Installed'] = 'background:#3F7857;color:#fff';
  STATUS_STYLE['Installation Scheduled'] = 'background:#E1EBE3;color:#3F7857';
  NOTICE['Installed'] = ['Meter installed', 'Your meter has been installed. Please wait for your connection to be energized.'];

  const statuses = TYPES.new.statuses;
  if (!statuses.includes('Installed')) statuses.splice(statuses.indexOf('Energized'), 0, 'Installed');

  // Stepper: an "Installed" application has step 8 done and step 9 (Energized) current
  const baseStepper = renderStepper;
  renderStepper = function (app) {
    if (app.status !== 'Installed') return baseStepper(app);
    const last = STEPS[STEPS.length - 1];
    last.status = 'Installed';
    try { return baseStepper(app); } finally { last.status = 'Energized'; }
  };

  const baseNextCell = nextStepCell;
  nextStepCell = function (a) {
    if (a.status !== 'Installed') return baseNextCell(a);
    return `<span class="inline-flex items-center gap-1 text-xs font-semibold text-ok-600">${BOLT_SVG}${escapeHtml(nextLabel(a))}</span>`;
  };

  const baseNextAction = renderNextAction;
  renderNextAction = function (app) {
    if (isRecon(app) || isTransfer(app)) return baseNextAction(app);
    const serial = app.meter_serial ? ` (${escapeHtml(app.meter_serial)})` : '';

    if (app.status === 'Installation Scheduled') {
      return actionCard('Confirm meter installation', `
        <p class="text-sm text-ink-800 mb-3">Installation schedule: <b>${escapeHtml(fmtDate(app.installation_schedule))}</b>${app.assigned_crew ? ` · Technical team: <b>${escapeHtml(app.assigned_crew)}</b>` : ''}</p>
        <label class="text-xs font-medium text-ink-700">Meter serial number <span class="font-normal">(optional)</span></label>
        <input id="meterSerial" type="text" class="field mt-1 num" placeholder="e.g. MTR-2026-00412" value="${escapeHtml(app.meter_serial || '')}">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
          <button class="btn-ok" onclick="actMarkInstalled()">Mark as installed</button>
          <button class="btn-ghost" onclick="actNotInstalled()">Not installed / Reschedule</button>
        </div>
        <p class="text-xs text-ink-700 mt-3">Account number generation will appear once field installation is confirmed.</p>`);
    }

    if (app.status === 'Installed') {
      return actionCard('Energize and give the account number', `
        <p class="text-sm text-ok-600 font-semibold mb-1">✓ Meter installed${serial}</p>
        <p class="text-xs text-ink-700 mb-3">${escapeHtml(fmtDate(app.meter_installed_at))}</p>
        <label class="text-xs font-medium text-ink-700">Account number</label>
        <div class="flex gap-2 mt-1">
          <input id="acctNo" type="text" class="field num" placeholder="Generating…" value="${escapeHtml(app.account_number || '')}">
          <button class="btn-ghost" onclick="fillNextAccountNumber(true)">Generate</button>
        </div>
        <button class="btn-ok w-full mt-3" onclick="actEnergize()">Mark as energized</button>
        <p class="text-xs text-ink-700/70 mt-2">The account number is copied to the member's profile so billing can start.</p>`);
    }

    if (app.status === 'Energized' && app.meter_serial) {
      return actionCard('Completed', `
        <p class="text-sm text-ok-600 font-semibold">Energized on ${escapeHtml(fmtDate(app.installed_at))}</p>
        <p class="text-sm text-ink-800 mt-1">Account number: <b class="num">${escapeHtml(app.account_number || '—')}</b></p>
        <p class="text-sm text-ink-800 mt-1">Meter serial: <b class="num">${escapeHtml(app.meter_serial)}</b></p>`, true);
    }

    return baseNextAction(app);
  };

  window.actMarkInstalled = async function () {
    if (notYet(current.installation_schedule, 'installation')) return;
    const serial = val('meterSerial');
    const ok = await confirmDialog({
      title: 'Mark as installed?',
      message: `Confirm that the meter of ${current.consumer_name || 'the applicant'} has been installed in the field.`,
      okText: 'Mark as installed', tone: 'ok',
    });
    if (!ok) return;
    updateApp({ status: 'Installed', meter_serial: serial || null, meter_installed_at: new Date().toISOString() },
      'Meter installation confirmed. You can now energize.');
  };

  window.actNotInstalled = async function () {
    const ok = await confirmDialog({
      title: 'Reschedule the installation?',
      message: 'The application goes back to Paid so you can set a new installation date.',
      okText: 'Reschedule',
    });
    if (!ok) return;
    updateApp({ status: 'Paid', installation_schedule: null },
      'Moved back so you can set a new installation schedule.',
      ['Installation to be rescheduled', 'Your meter was not installed yet. Please wait for your new installation schedule.']);
  };

  // Energizing is only allowed after the installation is confirmed
  const baseEnergize = actEnergize;
  actEnergize = function () {
    if (!current || current.status !== 'Installed') {
      toast('Confirm the meter installation first.', false);
      return;
    }
    return baseEnergize();
  };
})();

// Redraw the list in case it loaded before this file did
if (applications.length) { renderStats(); renderTable(); }
