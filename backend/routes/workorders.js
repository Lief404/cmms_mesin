// D:\cmms\backend\routes\workorders.js
const express = require('express');
const router = express.Router();

// PERBAIKI CASING: 'maintenancetask' (bukan MaintenanceTask)
const WorkOrder = require('../models/workorder');
const MaintenanceTask = require('../models/MaintenanceTask');  // ← HURUF KECIL!

// GET all work orders
router.get('/', async (req, res) => {
  try {
    const orders = await WorkOrder.find().populate('machine component');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE work order
router.post('/', async (req, res) => {
  try {
    const { machine, component, description } = req.body;
    const wo = new WorkOrder({ machine, component, description });
    await wo.save();
    res.json(wo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// COMPLETE work order → TAMBAHKAN KE HISTORY DENGAN TANGGAL
router.put('/:id/complete', async (req, res) => {
  try {
    const wo = await WorkOrder.findByIdAndUpdate(
      req.params.id,
      { status: 'Completed', completedAt: new Date() },
      { new: true }
    ).populate('machine component');

    if (!wo) return res.status(404).json({ error: 'Work Order not found' });

    // TAMBAHKAN HISTORY DENGAN TANGGAL
    await MaintenanceTask.findOneAndUpdate(
      { machine: wo.machine._id, component: wo.component?._id },
      {
        $push: {
          history: {
            action: 'Completed',
            details: wo.description,
            date: new Date()  // ← TAMBAH TANGGAL!
          }
        }
      },
      { upsert: true, new: true }
    );

    res.json(wo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE maintenance task (schedule)
router.post('/tasks', async (req, res) => {
  try {
    const { machine, component, type, dueDate } = req.body;
    let task = await MaintenanceTask.findOne({ machine, component });
    if (!task) {
      task = new MaintenanceTask({
        machine,
        component,
        type,
        dueDate: new Date(dueDate),
        history: []  // pastikan ada array history
      });
    } else {
      task.type = type;
      task.dueDate = new Date(dueDate);
      task.reminderSent = false;
    }
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET all tasks
router.get('/tasks', async (req, res) => {
  try {
    const tasks = await MaintenanceTask.find().populate('machine component');
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET history by machine → URUTKAN DARI TERBARU
router.get('/history/:machineId', async (req, res) => {
  try {
    const tasks = await MaintenanceTask.find({ machine: req.params.machineId });
    let history = tasks.flatMap(t => t.history || []);

    // URUTKAN DARI YANG TERBARU
    history = history.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;