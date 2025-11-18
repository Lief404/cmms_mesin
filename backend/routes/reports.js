// D:\cmms\backend\routes\reports.js
const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const Machine = require('../models/Machine');
const WorkOrder = require('../models/workorder');
const MaintenanceTask = require('../models/MaintenanceTask');

router.get('/:id', async (req, res) => {
  try {
    const machine = await Machine.findById(req.params.id).populate('components');
    if (!machine) return res.status(404).send('Machine not found');

    // Ambil data lengkap
    const history = await MaintenanceTask.find({ machine: req.params.id });
    const flatHistory = history.flatMap(t => t.history || []).sort((a, b) => new Date(b.date) - new Date(a.date));

    const pendingWOs = await WorkOrder.find({ machine: req.params.id, status: 'Pending' }).populate('component');
    const schedules = await MaintenanceTask.find({ machine: req.params.id }).populate('component');

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="CMSS_${machine.name}_Report.pdf"`);
    doc.pipe(res);

    // === HEADER ===
    doc.fontSize(20).fillColor('#000000').text('CMSS - Laporan Maintenance', { align: 'center' });
    doc.fontSize(16).text(`${machine.name} (${machine.type})`, { align: 'center' });
    doc.moveDown(1.5);

    // === KOMPONEN & STATUS ===
    doc.fontSize(14).fillColor('#000000').text('Komponen & Status:', { underline: true });
    if (machine.components.length === 0) {
      doc.fontSize(11).fillColor('#7f8c8d').text('Tidak ada komponen.');
    } else {
      machine.components.forEach(c => {
        const statusColor = c.status === 'Operational' ? '#27ae60' : '#e74c3c';
        doc.fontSize(11).fillColor('#000000')
          .text(`• ${c.name}: `, { continued: true })
          .fillColor(statusColor)
          .text(c.status);
        if (c.description) {
          doc.fontSize(10).fillColor('#555555').text(`   ${c.description}`, { indent: 20 });
        }
      });
    }
    doc.moveDown();

    // === PENDING WORK ORDERS ===
    doc.fontSize(14).fillColor('#000000').text('Pending Work Orders:', { underline: true });
    if (pendingWOs.length === 0) {
      doc.fontSize(11).fillColor('#7f8c8d').text('Tidak ada WO pending.');
    } else {
      pendingWOs.forEach(wo => {
        doc.fontSize(11).fillColor('#000000')
          .text(`• ${wo.component?.name || 'General'}: ${wo.description}`)
          .fontSize(10).fillColor('#e67e22').text(`   Dibuat: ${new Date(wo.createdAt).toLocaleString('id-ID')}`, { indent: 20 });
      });
    }
    doc.moveDown();

    // === JADWAL MAINTENANCE ===
    doc.fontSize(14).fillColor('#000000').text('Jadwal Maintenance:', { underline: true });
    if (schedules.length === 0) {
      doc.fontSize(11).fillColor('#7f8c8d').text('Tidak ada jadwal.');
    } else {
      schedules.forEach(t => {
        const dueDate = new Date(t.dueDate);
        const isOverdue = dueDate < new Date();
        const statusColor = isOverdue ? '#e74c3c' : '#27ae60';
        const statusText = isOverdue ? ' (TERLEWAT)' : '';

        doc.fontSize(11).fillColor('#000000')
          .text(`• ${t.component?.name || 'General'} | ${t.type}`)
          .fontSize(10).fillColor(statusColor)
          .text(`   Due: ${dueDate.toLocaleDateString('id-ID')}${statusText}`, { indent: 20 });
      });
    }
    doc.moveDown();

    // === RIWAYAT MAINTENANCE ===
    doc.fontSize(14).fillColor('#000000').text('Riwayat Maintenance:', { underline: true });
    if (flatHistory.length === 0) {
      doc.fontSize(11).fillColor('#7f8c8d').text('Belum ada riwayat.');
    } else {
      flatHistory.forEach(h => {
        doc.fontSize(11).fillColor('#000000')
          .text(`${h.action} | ${new Date(h.date).toLocaleString('id-ID')}`)
          .fontSize(10).fillColor('#34495e').text(`   ${h.details}`, { indent: 20 });
      });
    }

    // === FOOTER ===
    doc.moveDown(2);
    doc.fontSize(10).fillColor('#7f8c8d').text(
      `Dicetak pada: ${new Date().toLocaleString('id-ID')} | Sistem CMSS Otomasi`,
      { align: 'center' }
    );

    doc.end();
  } catch (err) {
    console.error('Error generate PDF:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;