// D:\cmms\backend\models\Machine.js
const mongoose = require('mongoose');

const machineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nama mesin wajib diisi'],
    trim: true
  },
  type: {
    type: String,
    required: [true, 'Tipe mesin wajib diisi'],
    trim: true
  },
  location: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },

  // === KOMPONEN MESIN ===
  components: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Component'
  }],

  // === FITUR TEKNISI (WAJIB ADA!) ===
  technician: {
    type: String,
    default: '',
    trim: true
  },
  technicianEmail: {
    type: String,
    default: '',
    trim: true,
    lowercase: true,
    validate: {
      validator: function(v) {
        return v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      },
      message: 'Email teknisi tidak valid!'
    }
  },

  // === TAMBAHAN (opsional, bagus untuk laporan) ===
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update field updatedAt setiap kali save
machineSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Machine', machineSchema);