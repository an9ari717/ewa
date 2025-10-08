const express = require('express');
const cors = require('cors');
require('dotenv').config();

const healthRoutes = require('./routes/health');
const requestRoutes = require('./routes/requests');

const app = express();
app.use(cors());
app.use(express.json());

console.log('typeof healthRoutes:', typeof healthRoutes);     // should print "function"
console.log('typeof requestRoutes:', typeof requestRoutes);   // should print "function"

app.use(healthRoutes);   // mounts /health
app.use(requestRoutes);  // mounts /requests

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
