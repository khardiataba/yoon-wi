const path = require('path')
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') })
const mongoose = require('mongoose')
const User = require('../models/User')

async function run() {
  try {
    const uri = process.env.MONGO_URI
    if (!uri) {
      console.error('MONGO_URI not set in backend/.env')
      process.exit(1)
    }

    await mongoose.connect(uri)

    const adminEmail = process.env.ADMIN_EMAIL
    if (!adminEmail) {
      console.error('ADMIN_EMAIL not set in backend/.env')
      process.exit(1)
    }

    // Show current matching users count, then remove them
    const beforeCount = await User.countDocuments({ $or: [{ email: adminEmail }, { role: 'admin' }] })
    console.log(`Found ${beforeCount} matching user(s) (by ADMIN_EMAIL or role 'admin').`)

    const result = await User.deleteMany({ $or: [{ email: adminEmail }, { role: 'admin' }] })
    console.log(`Deleted ${result.deletedCount} user(s).`)

    const afterCount = await User.countDocuments({ $or: [{ email: adminEmail }, { role: 'admin' }] })
    console.log(`Remaining matching users: ${afterCount}`)

    await mongoose.disconnect()
    process.exit(0)
  } catch (err) {
    console.error('Error deleting admin user:', err)
    try { await mongoose.disconnect() } catch (e) {}
    process.exit(1)
  }
}

run()
