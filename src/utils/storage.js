const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '../../data/requests.json');

function ensureFile() {
  if (!fs.existsSync(DATA_PATH)) {
    fs.mkdirSync(path.dirname(DATA_PATH), { recursive: true });
    fs.writeFileSync(DATA_PATH, '[]', 'utf8');
  }
}

function loadRequests() {
  ensureFile();
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRequests(list) {
  ensureFile();
  const tmp = DATA_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2), 'utf8');
  fs.renameSync(tmp, DATA_PATH);
}

module.exports = { loadRequests, saveRequests };
