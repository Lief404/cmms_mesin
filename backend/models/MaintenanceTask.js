// D:\cmms\backend\models\maintenancetask.js
const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
  action: String,
  details: String,
  date: { type: Date, default: Date.now }
});

const maintenanceTaskSchema = new mongoose.Schema({
  machine: { type: mongoose.Schema.Types.ObjectId, ref: 'Machine', required: true },
  component: { type: mongoose.Schema.Types.ObjectId, ref: 'Component' },
  type: { type: String, required: true },
  dueDate: { type: Date, required: true },
  reminderSent: { type: Boolean, default: false },
  history: [historySchema]
});

module.exports = mongoose.model('MaintenanceTask', maintenanceTaskSchema);