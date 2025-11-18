const mongoose = require('mongoose');

const workOrderSchema = new mongoose.Schema({
  machine: { type: mongoose.Schema.Types.ObjectId, ref: 'Machine', required: true },
  component: { type: mongoose.Schema.Types.ObjectId, ref: 'Component' },
  description: { type: String, required: true },
  status: { type: String, default: 'Pending' },
  createdAt: { type: Date, default: Date.now },
  completedAt: Date
});

module.exports = mongoose.model('WorkOrder', workOrderSchema);