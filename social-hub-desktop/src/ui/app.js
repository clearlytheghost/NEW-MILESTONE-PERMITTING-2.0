(() => {
const params = new URLSearchParams(location.search);
const view = params.get('view') || 'setup';
const $ = (id) => document.getElementById(id);

$(view).hidden = false;

const views = {
  async setup() {
    const state = await window.hub.call('get-state');
    $('remote-url').value = state.remoteUrl;
    $('pick-local').addEventListener('click', () => window.hub.call('choose-local'));
    $('remote-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const res = await window.hub.call('choose-remote', $('remote-url').value.trim());
      if (res && res.error) {
        $('remote-error').textContent = res.error;
        $('remote-error').hidden = false;
      }
    });
  },

  starting() {
    window.hub.onProgress((line) => {
      // Short status lines go up top; raw Docker output goes in the detail log.
      if (line.endsWith('…') || line.endsWith('.')) $('status').textContent = line;
      const log = $('progress-log');
      log.textContent = (log.textContent + line + '\n').split('\n').slice(-14).join('\n');
    });
  },

  error() {
    $('error-title').textContent = params.get('title') || 'Something went wrong';
    $('error-detail').textContent = params.get('detail') || '';
    $('retry').addEventListener('click', () => window.hub.call('retry'));
    $('to-setup').addEventListener('click', () => (location.search = '?view=setup'));
    if (params.get('action') === 'docker') {
      $('get-docker').hidden = false;
      $('get-docker').addEventListener('click', () => window.hub.call('open-external', 'docker'));
    }
  },

  async keys() {
    const { groups, values, callbackBase } = await window.hub.call('get-channels');
    $('callback').textContent = callbackBase;
    const known = new Set();
    for (const group of groups) {
      const fieldset = document.createElement('fieldset');
      const legend = document.createElement('legend');
      legend.textContent = group.name;
      fieldset.append(legend);
      for (const key of group.keys) {
        known.add(key);
        const label = document.createElement('label');
        label.textContent = key;
        const input = document.createElement('input');
        input.name = key;
        input.value = values[key] || '';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.type = /SECRET|TOKEN|KEY/.test(key) && !/ID$/.test(key) ? 'password' : 'text';
        label.append(input);
        fieldset.append(label);
      }
      $('key-groups').append(fieldset);
    }
    $('keys-form').addEventListener('submit', (event) => {
      event.preventDefault();
      // Keys added to the file by hand that this screen does not list are kept.
      const next = Object.fromEntries(Object.entries(values).filter(([key]) => !known.has(key)));
      for (const input of $('keys-form').querySelectorAll('input')) next[input.name] = input.value;
      window.hub.call('save-channels', next);
    });
    $('keys-cancel').addEventListener('click', () => window.hub.call('retry'));
    $('keys-docs').addEventListener('click', () => window.hub.call('open-external', 'postiz-docs'));
  },

  agents() {
    if (params.get('mode') === 'local') {
      $('agents-local').hidden = false;
      $('agents-url').textContent = params.get('url');
    }
    $('open-agents').addEventListener('click', () => window.hub.call('open-app', '/settings?tab=agents'));
    $('agents-back').addEventListener('click', () => window.hub.call('retry'));
  },

  logs() {
    const load = async () => {
      $('log-text').textContent = (await window.hub.call('get-logs')) || 'No log output yet.';
      $('log-text').scrollTop = $('log-text').scrollHeight;
    };
    load();
    $('logs-refresh').addEventListener('click', load);
    $('logs-back').addEventListener('click', () => window.hub.call('retry'));
  },
};

views[view]();
})();
