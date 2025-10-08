// apps/server/src/middleware/auth.js
module.exports = function authLite(req, res, next) {
  // Headers (Express lowercases header names)
  const headerUser = req.headers['x-user'] || null;
  const headerRole = req.headers['x-role'] || null;

  // Fallbacks: query (?user=&role=) and body ({ user, role } or { by, role })
  const queryUser = req.query?.user || req.query?.by || null;
  const queryRole = req.query?.role || null;
  const bodyUser  = (req.body && (req.body.user || req.body.by)) || null;
  const bodyRole  = (req.body && (req.body.role || req.body.userRole)) || null;

  const name = headerUser || queryUser || bodyUser || null;
  const role = headerRole || queryRole || bodyRole || null;

  // TEMP debug — keep for one run to verify
  console.log('auth-lite parsed ->', { name, role, headerUser, headerRole, queryUser, queryRole });

  req.user = name || role ? { name, role } : null;
  next();
};
