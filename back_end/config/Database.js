/**
 * Config MongoDB (Mongoose)
 */
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error('DATABASE_URL manquante dans .env');
    }
    console.log('→ Tentative de connexion à MongoDB...', url);
    await mongoose.connect(url);
    console.log('✓ Database connected successfully');
  } catch (error) {
    console.error('✗ Connection failed', error.message || error);
    throw error;
  }
};

module.exports = connectDB;

