const mongoose = require('mongoose');

const conveyorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom est requis'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Le téléphone est requis'],
    trim: true
  },
  vehicle_type: {
    type: String,
    required: [true, 'Le type de véhicule est requis'],
    enum: ['Camion', 'Camionnette', 'Moto', 'Voiture'],
    default: 'Camion'
  },
  vehicle_plate: {
    type: String,
    required: [true, 'La plaque d\'immatriculation est requise'],
    trim: true,
    uppercase: true
  },
  status: {
    type: String,
    enum: ['available', 'busy', 'offline'],
    default: 'available'
  },
  current_location: {
    type: String,
    default: '',
    trim: true
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 5
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: {
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  }
});

// Index pour optimiser les recherches
conveyorSchema.index({ name: 'text', vehicle_plate: 'text' });
conveyorSchema.index({ status: 1 });
conveyorSchema.index({ created_at: -1 });

module.exports = mongoose.model('Conveyor', conveyorSchema);