// D:\cmms\backend\models\component.js
const mongoose = require('mongoose');

const componentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  status: { 
    type: String, 
    enum: ['Operational', 'Needs Maintenance', 'Broken'], 
    default: 'Operational' 
  },
  machine: { type: mongoose.Schema.Types.ObjectId, ref: 'Machine', required: true },
  lastMaintenance: { type: Date },
  maintenanceInterval: { type: Number, default: 365 } // hari
});

module.exports = mongoose.model('Component', componentSchema);