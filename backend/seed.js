const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Machine = require('./models/Machine');
const Component = require('./models/component');

dotenv.config();

const machines = [
  {
    name: 'CNC1',
    type: 'CNC',
    components: [
      { name: 'CNC Controller', description: 'FANUC 0i-TF, mengolah G-code' },
      { name: 'Servo Motor X', description: 'Yaskawa Sigma-7, 400W' },
      { name: 'Spindle Motor', description: '7.5kW, 24000 RPM, water-cooled' },
      { name: 'Ball Screw X', description: 'HIWIN 25mm, C5 grade' },
      { name: 'Linear Guide Y', description: 'THK HSR25' },
      { name: 'Tool Holder BT30', description: 'ER32 collet' },
      { name: 'Power Supply 24V', description: 'Mean Well 600W' },
      { name: 'Inverter VFD', description: 'Delta VFD-EL' },
      { name: 'Limit Switch X', description: 'Omron EE-SX672' },
      { name: 'Coolant Pump', description: '3-phase, 0.37kW' }
    ]
  },
  {
    name: 'RobotArm1',
    type: 'Robot Arm',
    components: [
      { name: 'Base Joint Motor', description: 'Harmonic Drive + Servo' },
      { name: 'Upper Arm Link', description: 'Aluminium 6061-T6' },
      { name: 'Joint 2 Actuator', description: 'Cycloidal reducer' },
      { name: 'Gripper Servo', description: 'Dynamixel XM430' },
      { name: 'Encoder J1', description: 'Absolute 19-bit' },
      { name: 'RCU Controller', description: 'Yaskawa DX200' },
      { name: 'Power Supply 48V', description: 'Robot PSU' },
      { name: 'Emergency Stop', description: 'Pilz PNOZ' },
      { name: 'Teach Pendant', description: 'Handheld programmer' },
      { name: 'Cable Carrier', description: 'Igus Energy Chain' }
    ]
  },
  {
    name: 'PLC1',
    type: 'PLC',
    components: [
      { name: 'CPU S7-1200', description: 'Siemens 1214C' },
      { name: 'Power Supply 24V', description: 'Siemens PM1207' },
      { name: 'Digital Input 16ch', description: 'SM 1221' },
      { name: 'Digital Output 16ch', description: 'SM 1222 Relay' },
      { name: 'Analog Input 4ch', description: '4-20mA' },
      { name: 'Profinet Module', description: 'CM 1243-5' },
      { name: 'HMI Panel', description: 'KTP700 Basic' },
      { name: 'Memory Card', description: '8MB MMC' },
      { name: 'Ethernet Switch', description: 'SCALANCE' },
      { name: 'Safety Relay', description: 'PNOZ s3' }
    ]
  },
  {
    name: 'Conveyor1',
    type: 'Conveyor System',
    components: [
      { name: 'Drive Motor 1.5kW', description: 'SEW Eurodrive' },
      { name: 'Gearbox Helical', description: 'Ratio 1:25' },
      { name: 'Belt PVC 3ply', description: 'Width 600mm' },
      { name: 'Drive Pulley', description: 'Lagged, 300mm dia' },
      { name: 'Idler Roller Set', description: '5 units' },
      { name: 'Photoelectric Sensor', description: 'Sick WL12' },
      { name: 'VFD Inverter', description: 'ABB ACS150' },
      { name: 'Emergency Stop', description: 'Pull cord' },
      { name: 'Control Panel', description: 'PLC + HMI' },
      { name: 'Bearing Housing', description: 'UCFL 206' }
    ]
  }
];

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    await Machine.deleteMany({});
    await Component.deleteMany({});

    for (const m of machines) {
      const machine = new Machine({ name: m.name, type: m.type });
      await machine.save();

      const comps = m.components.map(c => ({ ...c, machine: machine._id }));
      const saved = await Component.insertMany(comps);
      machine.components = saved.map(c => c._id);
      await machine.save();
    }

    console.log('Seeded 4 machines with 10 realistic components.');
    process.exit();
  })
  .catch(err => {
    console.error('Seed error:', err);
    process.exit(1);
  });