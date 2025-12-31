const Delivery = require('../models/Delivery');
const Conveyor = require('../models/Conveyor');

// Récupérer toutes les livraisons avec les convoyeurs
exports.getAllDeliveries = async (req, res, next) => {
  try {
    const deliveries = await Delivery.find()
      .populate('conveyor_id', 'name phone vehicle_type vehicle_plate status')
      .sort({ created_at: -1 })
      .lean();

    res.status(200).json(deliveries || []);
  } catch (error) {
    console.error('❌ Erreur getAllDeliveries:', error);
    res.status(500).json({ 
      error: true,
      message: error.message 
    });
  }
};

// Récupérer une livraison par ID
exports.getDeliveryById = async (req, res, next) => {
  try {
    const delivery = await Delivery.findById(req.params.id)
      .populate('conveyor_id', 'name phone vehicle_type vehicle_plate status');

    if (!delivery) {
      return res.status(404).json({
        error: 'Livraison non trouvée'
      });
    }

    res.status(200).json(delivery);
  } catch (error) {
    console.error('❌ Erreur getDeliveryById:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        error: true,
        message: 'ID invalide'
      });
    }
    
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
};

// Créer une nouvelle livraison
exports.createDelivery = async (req, res, next) => {
  try {
    const deliveryData = {
      ...req.body,
      created_at: new Date(),
      updated_at: new Date()
    };

    // Si conveyor_id est une chaîne vide, le définir à null
    if (deliveryData.conveyor_id === '') {
      deliveryData.conveyor_id = null;
    }

    const delivery = await Delivery.create(deliveryData);
    
    // Récupérer la livraison avec les données du convoyeur
    const populatedDelivery = await Delivery.findById(delivery._id)
      .populate('conveyor_id', 'name phone vehicle_type vehicle_plate status');

    res.status(201).json({
      data: [populatedDelivery],
      error: null
    });
  } catch (error) {
    console.error('❌ Erreur createDelivery:', error);
    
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

// Mettre à jour une livraison
exports.updateDelivery = async (req, res, next) => {
  try {
    const updateData = {
      ...req.body,
      updated_at: new Date()
    };

    // Si conveyor_id est une chaîne vide, le définir à null
    if (updateData.conveyor_id === '') {
      updateData.conveyor_id = null;
    }

    const delivery = await Delivery.findByIdAndUpdate(
      req.params.id,
      updateData,
      { 
        new: true,
        runValidators: true 
      }
    ).populate('conveyor_id', 'name phone vehicle_type vehicle_plate status');

    if (!delivery) {
      return res.status(404).json({
        error: 'Livraison non trouvée'
      });
    }

    res.status(200).json({
      data: delivery,
      error: null
    });
  } catch (error) {
    console.error('❌ Erreur updateDelivery:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        error: true,
        message: 'ID invalide'
      });
    }
    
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

// Supprimer une livraison
exports.deleteDelivery = async (req, res, next) => {
  try {
    const result = await Delivery.findByIdAndDelete(req.params.id);

    if (!result) {
      return res.status(404).json({
        error: 'Livraison non trouvée'
      });
    }

    res.status(200).json({
      data: result,
      error: null
    });
  } catch (error) {
    console.error('❌ Erreur deleteDelivery:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        error: true,
        message: 'ID invalide'
      });
    }
    
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
};

// Rechercher des livraisons
exports.searchDeliveries = async (req, res, next) => {
  try {
    const { q, status, priority, conveyor_id } = req.query;
    let query = {};
    
    if (q) {
      query.$or = [
        { customer_name: { $regex: q, $options: 'i' } },
        { customer_phone: { $regex: q, $options: 'i' } },
        { pickup_address: { $regex: q, $options: 'i' } },
        { delivery_address: { $regex: q, $options: 'i' } },
        { package_description: { $regex: q, $options: 'i' } }
      ];
    }
    
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (conveyor_id) query.conveyor_id = conveyor_id;

    const deliveries = await Delivery.find(query)
      .populate('conveyor_id', 'name phone vehicle_type vehicle_plate status')
      .sort({ created_at: -1 });

    res.status(200).json(deliveries);
  } catch (error) {
    console.error('❌ Erreur searchDeliveries:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
};

// Mettre à jour le statut d'une livraison
exports.updateDeliveryStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    
    if (!['pending', 'in_transit', 'delivered', 'cancelled'].includes(status)) {
      return res.status(400).json({
        error: true,
        message: 'Statut invalide. Valeurs autorisées: pending, in_transit, delivered, cancelled'
      });
    }

    const delivery = await Delivery.findByIdAndUpdate(
      req.params.id,
      { 
        status,
        updated_at: new Date()
      },
      { new: true }
    ).populate('conveyor_id', 'name phone vehicle_type vehicle_plate status');

    if (!delivery) {
      return res.status(404).json({
        error: 'Livraison non trouvée'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Statut mis à jour avec succès',
      data: delivery
    });
  } catch (error) {
    console.error('❌ Erreur updateDeliveryStatus:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        error: true,
        message: 'ID invalide'
      });
    }
    
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
};

// Statistiques des livraisons
exports.getDeliveryStats = async (req, res, next) => {
  try {
    const total = await Delivery.countDocuments();
    const pending = await Delivery.countDocuments({ status: 'pending' });
    const in_transit = await Delivery.countDocuments({ status: 'in_transit' });
    const delivered = await Delivery.countDocuments({ status: 'delivered' });
    const cancelled = await Delivery.countDocuments({ status: 'cancelled' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayDeliveries = await Delivery.countDocuments({
      scheduled_date: { $gte: today }
    });

    const urgentDeliveries = await Delivery.countDocuments({
      priority: 'urgent',
      status: { $in: ['pending', 'in_transit'] }
    });

    const stats = await Delivery.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const priorityStats = await Delivery.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      total,
      pending,
      in_transit,
      delivered,
      cancelled,
      todayDeliveries,
      urgentDeliveries,
      byStatus: stats,
      byPriority: priorityStats,
      updated: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Erreur getDeliveryStats:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
};

// Récupérer les livraisons d'un convoyeur
exports.getDeliveriesByConveyor = async (req, res, next) => {
  try {
    const { conveyorId } = req.params;
    
    const deliveries = await Delivery.find({ conveyor_id: conveyorId })
      .populate('conveyor_id', 'name phone vehicle_type vehicle_plate status')
      .sort({ scheduled_date: 1 });

    res.status(200).json(deliveries);
  } catch (error) {
    console.error('❌ Erreur getDeliveriesByConveyor:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
};