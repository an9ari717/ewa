const { Router } = require('express');
const { loadRequests, saveRequests } = require('../utils/storage');
const router = Router();

// Load once at startup into memory
global.__REQUESTS__ = loadRequests();
const requests = global.__REQUESTS__;

/** POST /requests -> create */
router.post('/requests', (req, res) => {
  const { title, createdBy } = req.body;
  if (!title || !createdBy) {
    return res.status(400).json({ error: 'title and createdBy are required' });
  }

  const newRequest = {
    id: (requests.at(-1)?.id || 0) + 1,
    title,
    createdBy,
    status: 'Pending Manager',
    history: [
      { step: 'Created', by: createdBy, date: new Date().toISOString(), comment: '' }
    ]
  };

  requests.push(newRequest);
  saveRequests(requests);
  res.status(201).json(newRequest);
});

/** GET /requests -> list (supports ?status=) */
router.get('/requests', (req, res) => {
  const { status } = req.query;
  const list = status ? requests.filter(r => r.status === status) : requests;
  res.json(list);
});

/** GET /requests/:id -> one */
router.get('/requests/:id', (req, res) => {
  const id = Number(req.params.id);
  const r = requests.find(x => x.id === id);
  if (!r) return res.status(404).json({ error: 'Request not found' });
  res.json(r);
});

/** PATCH /requests/:id/status -> approve/reject + history (no middleware required) */
router.patch('/requests/:id/status', (req, res) => {
  const id = Number(req.params.id);
  const { approved, comment } = req.body || {};

  // pull identity from headers, query, or body (any will work)
  const by =
    req.headers['x-user'] ||
    req.query.user ||
    req.query.by ||
    (req.body && (req.body.user || req.body.by)) ||
    null;

  const role =
    req.headers['x-role'] ||
    req.query.role ||
    (req.body && (req.body.role || req.body.userRole)) ||
    null;

  if (typeof approved !== 'boolean') {
    return res.status(400).json({ error: 'approved (boolean) is required' });
  }
  if (!by || !role) {
    return res.status(401).json({
      error: 'Missing identity: provide user/role via headers, query, or body'
    });
  }

  const r = requests.find(x => x.id === id);
  if (!r) return res.status(404).json({ error: 'Request not found' });

  if (!canApprove(r.status, role)) {
    return res.status(403).json({
      error: `Role "${role}" is not allowed to approve "${r.status}" requests`
    });
  }

  const next = computeNextStatus(r.status, approved);
  r.status = next;
  r.history.push({
    step: next,
    by,
    role,
    date: new Date().toISOString(),
    comment: comment || ''
  });

  saveRequests(requests);
  return res.json(r);
});

/** Simple workflow transitions */
function computeNextStatus(currentStatus, approved) {
  if (!approved) return 'Rejected';
  switch (currentStatus) {
    case 'Pending Manager':   return 'Pending Director';
    case 'Pending Director':  return 'Completed';
    case 'Completed':
    case 'Rejected':          return currentStatus;
    default:                  return 'Pending Manager';
  }
}

/** Role permissions */
function canApprove(currentStatus, role) {
  const rules = {
    'Pending Manager':  'Manager',
    'Pending Director': 'Director'
  };
  return rules[currentStatus] === role;
}

/** GET /requests/:id/history -> full audit trail */
router.get('/requests/:id/history', (req, res) => {
  const id = Number(req.params.id);
  const r = requests.find(x => x.id === id);
  if (!r) return res.status(404).json({ error: 'Request not found' });
  res.json(r.history);
});

module.exports = router; // keep this LAST

/**Invoke-RestMethod -Uri http://localhost:4000/requests -Method Post -Body (@{
  title = "Laptop Purchase"
  createdBy = "isa"
} | ConvertTo-Json) -ContentType "application/json"
 */

/* Invoke-RestMethod -Uri "http://localhost:4000/requests/1/status?by=manager_ali&role=Manager" -Method Patch `
  -Body (@{ approved = $true; comment = "ok by manager" } | ConvertTo-Json) `
  -ContentType "application/json"
*/

/*Invoke-RestMethod -Uri "http://localhost:4000/requests/1/status?by=director_sara&role=Director" -Method Patch `
  -Body (@{ approved = $true; comment = "ok by director" } | ConvertTo-Json) `
  -ContentType "application/json"
  */


