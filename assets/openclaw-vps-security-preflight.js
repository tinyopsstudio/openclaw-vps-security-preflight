(() => {
  const form = document.querySelector('#openclaw-preflight-form');
  if (!form) return;

  const checks = [...form.querySelectorAll('input[type="checkbox"]')];
  const verifiedCount = document.querySelector('#verified-count');
  const progress = document.querySelector('#result-progress-bar');
  const title = document.querySelector('#result-title');
  const summary = document.querySelector('#result-summary');
  const warning = document.querySelector('#critical-warning');
  const remediationList = document.querySelector('#remediation-list');
  const actionStatus = document.querySelector('#result-action-status');
  const copyButton = document.querySelector('#copy-result');
  const downloadButton = document.querySelector('#download-result');

  const state = () => {
    const verified = checks.filter((check) => check.checked);
    const missing = checks.filter((check) => !check.checked);
    const criticalMissing = missing.filter((check) => check.dataset.critical === 'true');
    return { verified, missing, criticalMissing, percent: Math.round((verified.length / checks.length) * 100) };
  };

  const resultText = () => {
    const current = state();
    const lines = [
      'OpenClaw VPS Security Preflight',
      `Verified: ${current.verified.length}/${checks.length}`,
      `Critical controls open: ${current.criticalMissing.length}`,
      '',
      'Remediation:',
      ...current.missing.map((check, index) => `${index + 1}. ${check.dataset.title}: ${check.dataset.remediation}`),
      '',
      'Generated locally at tinyopsstudio.com/openclaw-vps-security-preflight',
      'This checklist is not a formal security audit, certification, warranty, or guarantee.',
    ];
    return lines.join('\n');
  };

  const render = () => {
    const current = state();
    verifiedCount.textContent = String(current.verified.length);
    progress.style.width = `${current.percent}%`;
    progress.style.background = current.criticalMissing.length ? 'var(--coral)' : (current.missing.length ? 'var(--gold)' : 'var(--teal)');

    if (current.criticalMissing.length) {
      title.textContent = 'Stop: close critical exposure gaps';
      summary.textContent = `${current.criticalMissing.length} critical control${current.criticalMissing.length === 1 ? ' is' : 's are'} unverified. Do not connect real accounts or data yet.`;
      warning.textContent = 'Critical exposure controls remain open.';
      warning.classList.remove('is-clear');
    } else if (current.missing.length) {
      title.textContent = 'Harden before real use';
      summary.textContent = `Critical exposure checks are marked complete, with ${current.missing.length} operating control${current.missing.length === 1 ? '' : 's'} still open.`;
      warning.textContent = 'Critical exposure checks are marked complete.';
      warning.classList.add('is-clear');
    } else {
      title.textContent = 'Ready for a controlled test';
      summary.textContent = 'All 12 controls are marked verified. Run a harmless end-to-end test and preserve the evidence before real use.';
      warning.textContent = 'No open control remains in this preflight.';
      warning.classList.add('is-clear');
    }

    remediationList.replaceChildren();
    if (!current.missing.length) {
      const item = document.createElement('li');
      item.textContent = 'No remediation item remains. Recheck after every material configuration change.';
      remediationList.append(item);
    } else {
      for (const check of current.missing) {
        const item = document.createElement('li');
        item.textContent = `${check.dataset.title}: ${check.dataset.remediation}`;
        remediationList.append(item);
      }
    }
  };

  const fallbackCopy = (text) => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.append(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    textarea.remove();
    return copied;
  };

  copyButton.addEventListener('click', async () => {
    const text = resultText();
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      copied = fallbackCopy(text);
    }
    actionStatus.textContent = copied ? 'Remediation list copied.' : 'Copy was unavailable. Use Download result instead.';
  });

  downloadButton.addEventListener('click', () => {
    const blob = new Blob([resultText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'openclaw-vps-security-preflight.txt';
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    actionStatus.textContent = 'Result downloaded.';
  });

  form.addEventListener('change', () => {
    actionStatus.textContent = '';
    render();
  });
  form.addEventListener('reset', () => {
    setTimeout(() => {
      actionStatus.textContent = 'Checks reset.';
      render();
    }, 0);
  });

  render();
})();

