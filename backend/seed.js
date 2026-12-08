require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Vadodara Junction Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat South Hub',
    city: 'Surat',
    pincode: '395001',
    isOperational: false,
  },
  {
    name: 'Rajkot West Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: true,
  },
];

async function seed() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in .env');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Hub.deleteMany({});
    const insertedHubs = await Hub.insertMany(HUBS);
    console.log(`Seeded ${insertedHubs.length} hubs:`);
    insertedHubs.forEach((h) => {
      console.log(`  - ${h.name} (${h.city}, ${h.pincode}) | operational=${h.isOperational} | id=${h._id}`);
    });

    // Seed an agent account (direct DB insert since /auth/register always forces role: 'customer')
    const agentEmail = 'agent@swiftparcel.in';
    let agent = await Customer.findOne({ email: agentEmail });
    if (!agent) {
      const hashedPassword = await bcrypt.hash('Agent@123', 10);
      agent = await Customer.create({
        name: 'SwiftParcel Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log(`Seeded agent account: ${agentEmail} / Agent@123`);
    } else {
      console.log(`Agent account already exists: ${agentEmail}`);
    }

    // Seed a sample customer account
    const customerEmail = 'customer@swiftparcel.in';
    let customer = await Customer.findOne({ email: customerEmail });
    if (!customer) {
      const hashedPassword = await bcrypt.hash('Customer@123', 10);
      customer = await Customer.create({
        name: 'Aarav Patel',
        email: customerEmail,
        password: hashedPassword,
        phone: '9123456789',
        role: 'customer',
      });
      console.log(`Seeded customer account: ${customerEmail} / Customer@123`);
    } else {
      console.log(`Customer account already exists: ${customerEmail}`);
    }

    await mongoose.disconnect();
    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
