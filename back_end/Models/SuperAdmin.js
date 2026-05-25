const UserModel = require('./UserModel');
const mongoose  = require('mongoose');

const SuperAdminSchema = new mongoose.Schema({});

const SuperAdmin = UserModel.discriminator('superadmin', SuperAdminSchema);
module.exports = SuperAdmin;