const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

// Import des routes
const conveyorRoutes = require('./routes/conveyors');
const deliveryRoutes = require('./routes/deliveries'); // Ajoutez cette ligne

// Initialisation
const app = express();

// Middleware CORS configuré pour React
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Middleware pour parser le JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connexion MongoDB
mongoose.connect(process.env.MONGO_URI)
.then(() => {
  console.log('✅ MongoDB connecté avec succès');
  
  // Routes API
  app.use('/api/conveyors', conveyorRoutes);
  app.use('/api/deliveries', deliveryRoutes); // Ajoutez cette ligne
  
  // Routes de base
  app.get('/', (req, res) => {
    res.json({
      message: 'API Gestion Convoyeurs & Livraisons 🚀',
      version: '1.0.0',
      endpoints: {
        conveyors: '/api/conveyors',
        deliveries: '/api/deliveries',
        stats: {
          conveyors: '/api/conveyors/stats',
          deliveries: '/api/deliveries/stats'
        },
        search: {
          conveyors: '/api/conveyors/search',
          deliveries: '/api/deliveries/search'
        }
      }
    });
  });
  
  app.get('/health', (req, res) => {
    res.json({
      status: 'OK',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });
  
  // Route 404
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: `Route ${req.method} ${req.url} non trouvée`
    });
  });
  
  // Gestion des erreurs
  app.use((err, req, res, next) => {
    console.error('❌ Erreur:', err.message);
    res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Erreur serveur interne',
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  });
  
  // Démarrer le serveur
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
    console.log(`📡 CORS activé pour les origines: http://localhost:3000, http://localhost:5173`);
    console.log(`🔗 API Convoyeurs: http://localhost:${PORT}/api/conveyors`);
    console.log(`📦 API Livraisons: http://localhost:${PORT}/api/deliveries`);
  });
})
.catch((err) => {
  console.error('❌ Erreur de connexion MongoDB:', err.message);
  process.exit(1);
});

// Gestion de la déconnexion propre
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('👋 MongoDB déconnecté');
  process.exit(0);
});