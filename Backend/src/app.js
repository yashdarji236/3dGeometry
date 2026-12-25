const express = require('express');
const cors = require('cors');
const componentRoutes = require('./router/componentRoutes');
const { isDBConnected } = require('./bd_config/db');
const { shapesCatalog } = require('./data/shapesCatalog');

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    dbConnected: isDBConnected(),
    totalCatalogShapes: shapesCatalog.length,
  });
});

app.use('/api', componentRoutes);

module.exports = app;
