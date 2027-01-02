let taxHubAccount;
let taxHubAccountRequest;
let taxHubSavePending = false;
const taxHubSavedGroups = new Map();
const taxHubAccountSignal = 'taxhub-account-changed';

async function taxHubAccountApi(path, method = 'GET', body) {
  const options = {method,cache:'no-store',signal:AbortSignal.timeout(12000)};
  if (body) {
    options.headers = {'Content-Type':'application/json'};
    options.body = JSON.stringify(body);
  }
  const response = await fetch('/api/' + path,options);
  const result = await response.json().catch(() => null);
  if (!result) throw new Error('Account service unavailable.');
  if (!response.ok) throw new Error(result.error || 'Account service unavailable.');
  return result;
}

function loadTaxHubAccount() {
  taxHubAccountRequest ||= (async () => {
    try {
      const account = await taxHubAccountApi('account');
      if (account.user) {
        const saved = await taxHubAccountApi('records');
        if (saved.accountId !== account.user.id) throw new Error('The session changed.');
        for (const group of saved.groups) taxHubSavedGroups.set(group.category,group);
      }
      taxHubAccount = account;
    } catch {
      taxHubSavedGroups.clear();
      taxHubAccount = {unavailable:true};
    }
  })();
  return taxHubAccountRequest;
}

function readTaxHubSaved(key) {
  if (!taxHubAccount || taxHubAccount.unavailable) return [];
  if (taxHubAccount.user) {
    for (const {records} of taxHubSavedGroups.values()) {
      if (Object.hasOwn(records,key)) return records[key];
    }
    return [];
  }
  return JSON.parse(localStorage.getItem(key) || '[]');
}

async function writeTaxHubSaved(key,value) {
  await loadTaxHubAccount();
  if (taxHubAccount.unavailable) throw new Error('Saved records are temporarily unavailable. Reload and try again.');
  if (!taxHubAccount.user) {
    localStorage.setItem(key,JSON.stringify(value));
    return;
  }
  if (taxHubSavePending) throw new Error('Wait for your current change to finish saving.');
  taxHubSavePending = true;
  try {
    const versions = Object.fromEntries([...taxHubSavedGroups].map(([category,group]) => [category,group.version]));
    const {category,version} = await taxHubAccountApi('records','PUT',{accountId:taxHubAccount.user.id,key,value,versions});
    const records = {...taxHubSavedGroups.get(category)?.records,[key]:value};
    taxHubSavedGroups.set(category,{records,version});
  } finally {
    taxHubSavePending = false;
  }
}

function reloadTaxHubSession() {
  try { localStorage.setItem(taxHubAccountSignal,crypto.randomUUID()); } catch {}
  location.reload();
}
