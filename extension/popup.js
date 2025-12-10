// Default server URL
const DEFAULT_SERVER = 'http://localhost:3000';

// Elements
const urlDisplay = document.getElementById('urlDisplay');
const titleInput = document.getElementById('titleInput');
const noteInput = document.getElementById('noteInput');
const subjectSelect = document.getElementById('subjectSelect');
const captureBtn = document.getElementById('captureBtn');
const cancelBtn = document.getElementById('cancelBtn');
const status = document.getElementById('status');
const settingsBtn = document.getElementById('settingsBtn');
const backBtn = document.getElementById('backBtn');
const mainPanel = document.getElementById('mainPanel');
const settingsPanel = document.getElementById('settingsPanel');
const serverUrlInput = document.getElementById('serverUrl');
const saveSettingsBtn = document.getElementById('saveSettingsBtn');

let currentTab = null;
let serverUrl = DEFAULT_SERVER;

// Initialize
async function init() {
  // Load settings
  const settings = await chrome.storage.sync.get(['serverUrl']);
  serverUrl = settings.serverUrl || DEFAULT_SERVER;
  serverUrlInput.value = serverUrl;

  // Get current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  currentTab = tab;

  // Display URL and title
  urlDisplay.textContent = tab.url;
  urlDisplay.title = tab.url;
  titleInput.value = tab.title || '';

  // Load subjects
  await loadSubjects();
}

// Load subjects from server
async function loadSubjects() {
  try {
    const response = await fetch(`${serverUrl}/api/subjects?flat=true`);
    if (response.ok) {
      const subjects = await response.json();
      subjectSelect.innerHTML = '<option value="">No subject</option>';
      subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject.id;
        option.textContent = subject.name;
        subjectSelect.appendChild(option);
      });
    }
  } catch (error) {
    console.error('Failed to load subjects:', error);
  }
}

// Show status message
function showStatus(message, type) {
  status.textContent = message;
  status.className = `status ${type}`;
  status.style.display = 'block';
}

// Hide status
function hideStatus() {
  status.style.display = 'none';
}

// Capture the page
async function capture() {
  if (!currentTab) return;

  captureBtn.disabled = true;
  showStatus('Capturing...', 'loading');

  try {
    const data = {
      content: currentTab.url,
      type: 'link',
      title: titleInput.value || currentTab.title,
      note: noteInput.value || null,
      subjectId: subjectSelect.value || undefined,
    };

    const response = await fetch(`${serverUrl}/api/entries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      showStatus('Captured!', 'success');
      setTimeout(() => window.close(), 1000);
    } else {
      const error = await response.json();
      throw new Error(error.error || 'Failed to capture');
    }
  } catch (error) {
    showStatus(error.message || 'Failed to connect to WebCore', 'error');
    captureBtn.disabled = false;
  }
}

// Event listeners
captureBtn.addEventListener('click', capture);
cancelBtn.addEventListener('click', () => window.close());

settingsBtn.addEventListener('click', () => {
  mainPanel.classList.add('hidden');
  settingsPanel.classList.add('active');
});

backBtn.addEventListener('click', () => {
  settingsPanel.classList.remove('active');
  mainPanel.classList.remove('hidden');
});

saveSettingsBtn.addEventListener('click', async () => {
  serverUrl = serverUrlInput.value || DEFAULT_SERVER;
  await chrome.storage.sync.set({ serverUrl });
  showStatus('Settings saved!', 'success');
  setTimeout(() => {
    hideStatus();
    settingsPanel.classList.remove('active');
    mainPanel.classList.remove('hidden');
    loadSubjects();
  }, 1000);
});

// Keyboard shortcut
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    capture();
  }
  if (e.key === 'Escape') {
    window.close();
  }
});

// Initialize on load
init();
