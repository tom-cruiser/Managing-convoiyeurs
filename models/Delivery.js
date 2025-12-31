const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  conveyor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conveyor',
    required: false
  },
  pickup_address: {
    type: String,
    required: [true, "L'adresse d'enlèvement est requise"],
    trim: true
  },
  delivery_address: {
    type: String,
    required: [true, "L'adresse de livraison est requise"],
    trim: true
  },
  customer_name: {
    type: String,
    required: [true, 'Le nom du client est requis'],
    trim: true
  },
  customer_phone: {
    type: String,
    required: [true, 'Le téléphone du client est requis'],
    trim: true
  },
  package_description: {
    type: String,
    default: '',
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'in_transit', 'delivered', 'cancelled'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  scheduled_date: {
    type: Date,
    required: [true, 'La date prévue est requise']
  },
  notes: {
    type: String,
    default: '',
    trim: true
  },
  created_by: {
    type: String,
    default: ''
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
deliverySchema.index({ customer_name: 'text', customer_phone: 'text' });
deliverySchema.index({ status: 1 });
deliverySchema.index({ priority: 1 });
deliverySchema.index({ scheduled_date: 1 });
deliverySchema.index({ created_at: -1 });

module.exports = mongoose.model('Delivery', deliverySchema);