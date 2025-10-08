const { Router } = require('express');
const router = Router();

router.get('/health', (_req, res) => res.json({ ok: true }));

// Build user directly from headers/query/body (no middleware dependency)
router.get('/me', (req, res) => {
  const user =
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

  res.json({ user: user ? { name: user, role } : null });
});

// Keep this; handy when debugging
router.get('/debug/headers', (req, res) => {
  res.json({
    headers: req.headers,
    query: req.query,
    body: req.body ?? {},
    userParsedHint: {
      name:
        req.headers['x-user'] ||
        req.query.user ||
        req.query.by ||
        (req.body && (req.body.user || req.body.by)) ||
        null,
      role:
        req.headers['x-role'] ||
        req.query.role ||
        (req.body && (req.body.role || req.body.userRole)) ||
        null
    }
  });
});

module.exports = router;
