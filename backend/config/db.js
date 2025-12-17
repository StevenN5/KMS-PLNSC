const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // ✅ HAPUS deprecated options MongoDB
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📁 Database Name: ${conn.connection.name}`);
    
    // Test connection dengan menampilkan collections
    const collections = await conn.connection.db.listCollections().toArray();
    console.log(`📊 Collections in database: ${collections.map(c => c.name).join(', ')}`);
    
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.error(`🔗 Connection URI: ${process.env.MONGODB_URI}`);
    process.exit(1);
  }
};

// Event listeners untuk monitoring connection
mongoose.connection.on('connected', () => {
  console.log('🟢 Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('🔴 Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('🟡 Mongoose disconnected from MongoDB');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('🛑 MongoDB connection closed through app termination');
  process.exit(0);
});

module.exports = connectDB;