const path = require('path')
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') })
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const User = require('../models/User')

function generateStrongPassword(length = 16) {
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const lower = 'abcdefghijklmnopqrstuvwxyz'
  const digits = '0123456789'
  const symbols = '!@#$%^&*()-_=+[]{};:,.<>?'
  const all = upper + lower + digits + symbols
  let pwd = ''
  pwd += upper[Math.floor(Math.random() * upper.length)]
  pwd += lower[Math.floor(Math.random() * lower.length)]
  pwd += digits[Math.floor(Math.random() * digits.length)]
  pwd += symbols[Math.floor(Math.random() * symbols.length)]
  for (let i = pwd.length; i < length; i++) {
    pwd += all[Math.floor(Math.random() * all.length)]
  }
  return pwd.split('').sort(() => 0.5 - Math.random()).join('')
}

async function run() {
  try {
    const uri = process.env.MONGO_URI
    if (!uri) {
      console.error('MONGO_URI not set in backend/.env')
      process.exit(1)
    }

    await mongoose.connect(uri)

    const adminEmail = process.env.ADMIN_EMAIL
    const adminPhone = process.env.ADMIN_PHONE || ''
    if (!adminEmail) {
      console.error('ADMIN_EMAIL not set in backend/.env')
      process.exit(1)
    }

    const plainPassword = generateStrongPassword(20)
    const rounds = parseInt(process.env.BCRYPT_ROUNDS || '10', 10)
    const hashed = await bcrypt.hash(plainPassword, rounds)

    const existing = await User.findOne({ email: adminEmail })
    if (existing) {
      existing.password = hashed
      existing.role = 'admin'
      existing.phone = adminPhone
      existing.status = 'verified'
      existing.firstName = existing.firstName || 'Admin'
      existing.lastName = existing.lastName || 'User'
      existing.name = existing.name || `${existing.firstName} ${existing.lastName}`
      await existing.save()
      console.log('Updated existing user to admin. New password:')
      console.log(plainPassword)
    } else {
      const user = new User({
        firstName: 'Admin',
        lastName: 'User',
        name: 'Admin User',
        email: adminEmail,
        password: hashed,
        phone: adminPhone,
        role: 'admin',
        status: 'verified'
      })
      await user.save()
      console.log('Created new admin user. Password:')
      console.log(plainPassword)
    }

    await mongoose.disconnect()
    process.exit(0)
  } catch (err) {
    console.error('Error creating admin user:', err)
    try { await mongoose.disconnect() } catch (e) {}
    process.exit(1)
  }
}

run()
