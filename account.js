function renderAccount() {
  main.innerHTML = heading('TaxHub account','Sign in to keep your favorites, reports and other saved records with your account.');
  const panel = document.createElement('section');
  panel.className = 'panel account-panel';
  main.append(panel);
  if (taxHubAccount.unavailable || !taxHubAccount.enabled) {
    panel.textContent = 'Account sign-in is currently unavailable. You can still browse guides and use the calculators.';
    return;
  }
  const user = taxHubAccount.user;
  if (user) {
    panel.innerHTML = '<h2>Signed in</h2><p data-account-email data-no-translate></p><p>Account ID: <span data-account-id data-no-translate></span></p><p class="description">Saves made as a guest stay in this browser. Sign out to access those guest records.</p><div class="actions"><a class="secondary" href="#saved">Open favorites</a><button type="button" class="secondary">Sign out</button></div><p role="status"></p>';
    panel.querySelector('[data-account-email]').textContent = user.email || '';
    panel.querySelector('[data-account-id]').textContent = user.id;
    if (user.role === 'admin') {
      panel.querySelector('.actions').insertAdjacentHTML('afterbegin','<a class="secondary" href="#admin">Manage admin access</a>');
    }
    const button = panel.querySelector('button');
    button.addEventListener('click',async () => {
      button.disabled = true;
      try {
        await taxHubAccountApi('account','POST',{action:'sign-out'});
        reloadTaxHubSession();
      } catch {
        panel.querySelector('[role=status]').textContent = 'Sign-out failed. Try again.';
        button.disabled = false;
      }
    });
    return;
  }
  panel.innerHTML = '<form><label>Email address<input name="email" type="email" autocomplete="email" maxlength="254" required></label><label data-sign-in-code hidden>One-time code<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" disabled></label><div class="actions"><button type="submit" class="primary">Email me a code</button><button type="button" class="secondary" data-use-other-email hidden>Use another email address</button></div><p role="status"></p></form>';
  const form = panel.querySelector('form');
  const {email,code} = form.elements;
  const submit = form.querySelector('[type=submit]');
  const back = form.querySelector('[data-use-other-email]');
  const status = form.querySelector('[role=status]');
  function showCode(show) {
    code.disabled = !show;
    code.required = show;
    code.closest('label').hidden = !show;
    email.readOnly = show;
    back.hidden = !show;
    submit.textContent = show ? 'Sign in' : 'Email me a code';
    if (!show) code.value = '';
  }
  back.addEventListener('click',() => {
    showCode(false);
    status.textContent = '';
    email.focus();
  });
  form.addEventListener('submit',async event => {
    event.preventDefault();
    const verifying = code.required;
    submit.disabled = true;
    back.disabled = true;
    try {
      await taxHubAccountApi('account','POST',{action:verifying ? 'verify-code' : 'request-code',email:email.value,code:code.value});
      if (verifying) reloadTaxHubSession();
      else {
        showCode(true);
        status.textContent = 'Check your email for a six-digit code.';
        code.focus();
      }
    } catch (error) {
      status.textContent = error.message;
    } finally {
      submit.disabled = false;
      back.disabled = false;
    }
  });
}

function renderAccountAdmin() {
  main.innerHTML = heading('Manage admin access','Grant or remove administrator access using another member’s account ID.');
  if (taxHubAccount.user?.role !== 'admin') {
    main.insertAdjacentHTML('beforeend','<section class="panel"><p>Administrator access is required.</p><a class="secondary" href="#account">Open account</a></section>');
    return;
  }
  main.insertAdjacentHTML('beforeend','<section class="panel account-panel"><form><label>Member account ID<input name="target" required maxlength="36" autocomplete="off"></label><label>Access<select name="role"><option value="member">Member</option><option value="admin">Administrator</option></select></label><div class="actions"><button class="primary" type="submit">Update access</button></div><p role="status"></p></form></section>');
  const form = main.querySelector('form');
  const submit = form.querySelector('button');
  const status = form.querySelector('[role=status]');
  form.addEventListener('submit',async event => {
    event.preventDefault();
    submit.disabled = true;
    try {
      await taxHubAccountApi('admin','POST',{accountId:taxHubAccount.user.id,target:form.elements.target.value.trim(),enabled:form.elements.role.value === 'admin'});
      status.textContent = 'Administrator access updated.';
      form.reset();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      submit.disabled = false;
    }
  });
}
