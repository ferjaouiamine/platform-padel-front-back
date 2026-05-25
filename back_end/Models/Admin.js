const UserModel = require('./UserModel');
const mongoose  = require('mongoose');

const AdminSchema = new mongoose.Schema({});

const Admin = UserModel.discriminator('admin', AdminSchema);
module.exports = Admin;