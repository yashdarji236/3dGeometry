const app = require('./src/app');
const { connectDB } = require('./src/bd_config/db');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`GeoMotion 3D Backend listening on http://localhost:${PORT}`);
  });
}

start();
