const Conveyor = require('../models/Conveyor');

// Récupérer tous les convoyeurs
exports.getAllConveyors = async (req, res, next) => {
  try {
    const conveyors = await Conveyor.find().sort({ created_at: -1 });
    res.status(200).json(conveyors);
  } catch (error) {
    console.error('❌ Erreur getAllConveyors:', error);
    res.status(500).json({ 
      error: true,
      message: error.message 
    });
  }
};

// Récupérer un convoyeur par ID
exports.getConveyorById = async (req, res, next) => {
  try {
    const conveyor = await Conveyor.findById(req.params.id);
    
    if (!conveyor) {
      return res.status(404).json({
        error: 'Convoyeur non trouvé'
      });
    }
    
    res.status(200).json(conveyor);
  } catch (error) {
    console.error('❌ Erreur getConveyorById:', error);
    res.status(500).json({ 
      error: true,
      message: error.message 
    });
  }
};

// Créer un convoyeur
exports.createConveyor = async (req, res, next) => {
  try {
    const conveyorData = {
      ...req.body,
      created_at: new Date(),
      updated_at: new Date()
    };

    const conveyor = await Conveyor.create(conveyorData);
    
    res.status(201).json(conveyor);
  } catch (error) {
    console.error('❌ Erreur createConveyor:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        error: true,
        message: 'Erreur de validation',
        details: errors
      });
    }
    
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
};

// Mettre à jour un convoyeur
exports.updateConveyor = async (req, res, next) => {
  try {
    const updateData = {
      ...req.body,
      updated_at: new Date()
    };

    const conveyor = await Conveyor.findByIdAndUpdate(
      req.params.id,
      updateData,
      { 
        new: true,
        runValidators: true 
      }
    );
    
    if (!conveyor) {
      return res.status(404).json({
        error: 'Convoyeur non trouvé'
      });
    }
    
    res.status(200).json(conveyor);
  } catch (error) {
    console.error('❌ Erreur updateConveyor:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        error: true,
        message: 'Erreur de validation',
        details: errors
      });
    }
    
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
};

// Supprimer un convoyeur
exports.deleteConveyor = async (req, res, next) => {
  try {
    const result = await Conveyor.findByIdAndDelete(req.params.id);
    
    if (!result) {
      return res.status(404).json({
        error: 'Convoyeur non trouvé'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Convoyeur supprimé avec succès'
    });
  } catch (error) {
    console.error('❌ Erreur deleteConveyor:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
};

// Recherche de convoyeurs
exports.searchConveyors = async (req, res, next) => {
  try {
    const { q, status, vehicle_type } = req.query;
    let query = {};
    
    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } },
        { vehicle_plate: { $regex: q, $options: 'i' } },
        { current_location: { $regex: q, $options: 'i' } }
      ];
    }
    
    if (status) query.status = status;
    if (vehicle_type) query.vehicle_type = vehicle_type;
    
    const conveyors = await Conveyor.find(query).sort({ created_at: -1 });
    
    res.status(200).json(conveyors);
  } catch (error) {
    console.error('❌ Erreur searchConveyors:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
};

// Statistiques
exports.getStats = async (req, res, next) => {
  try {
    const total = await Conveyor.countDocuments();
    const available = await Conveyor.countDocuments({ status: 'available' });
    const busy = await Conveyor.countDocuments({ status: 'busy' });
    const offline = await Conveyor.countDocuments({ status: 'offline' });
    
    const stats = await Conveyor.aggregate([
      {
        $group: {
          _id: '$vehicle_type',
          count: { $sum: 1 }
        }
      }
    ]);
    
    res.status(200).json({
      total,
      available,
      busy,
      offline,
      byVehicleType: stats,
      updated: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Erreur getStats:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
};

// Route de test
exports.testConnection = async (req, res, next) => {
  try {
    const dbStatus = Conveyor.db.readyState === 1 ? 'connected' : 'disconnected';
    
    res.status(200).json({
      status: 'OK',
      message: 'Backend convoyeurs opérationnel',
      database: dbStatus,
      timestamp: new Date().toISOString(),
      endpoints: {
        GET: '/api/conveyors',
        POST: '/api/conveyors',
        PUT: '/api/conveyors/:id',
        DELETE: '/api/conveyors/:id',
        SEARCH: '/api/conveyors/search',
        STATS: '/api/conveyors/stats'
      }
    });
  } catch (error) {
    console.error('❌ Erreur testConnection:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
};