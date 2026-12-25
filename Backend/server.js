const app = require('./src/app');
const { connectDB } = require('./src/bd_config/db');
const { seedCatalogIfNeeded } = require('./src/controller/componentController');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  await seedCatalogIfNeeded();
  app.listen(PORT, () => {
    console.log(`GeoMotion 3D Backend listening on http://localhost:${PORT}`);
  });
}

start();
