
// // app.js
// require('dotenv').config();
// const express = require('express');
// const mongoose = require('mongoose');
// const bcrypt = require('bcrypt');
// const jwt = require('jsonwebtoken');
// const nodemailer = require('nodemailer');
// const cors = require('cors');
// const app = express();

// app.use(express.json());
// // ✅ Enhanced CORS Setup
// const corsOptions = {
//   origin: 'http://localhost:5173', // Your frontend URL
//   credentials: true,                // Allow cookies/auth headers
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//   allowedHeaders: [
//     'Origin',
//     'X-Requested-With',
//     'Content-Type',
//     'Accept',
//     'Authorization',
//     'Accept-Version'
//   ],
// };

// app.use(cors(corsOptions));

// // ----------------- MONGODB CONNECTION -----------------
// mongoose.connect(process.env.MONGO_URI)
//   .then(() => console.log('MongoDB connected'))
//   .catch(err => console.error('MongoDB connection error:', err));

// // ----------------- SCHEMAS -----------------
// const { Schema, model } = mongoose;

// // User
// const userSchema = new Schema({
//   name: String,
//   email: { type: String, required: true, unique: true },
//   passwordHash: String,
//   role: { type: String, enum: ['worker', 'engineer', 'pm', 'storekeeper', 'admin'], default: 'worker' },
//   phone: String,
//   assignedProjects: [{ type: Schema.Types.ObjectId, ref: 'Project' }],
//   isActive: { type: Boolean, default: true },
// }, { timestamps: true });
// const User = model('User', userSchema);

// // Project
// const projectSchema = new Schema({
//   name: { type: String, required: true },
//   location: { type: String, required: true },
//   managerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
//   startDate: { type: Date, default: Date.now },
//   status: { type: String, enum: ['ongoing', 'completed'], default: 'ongoing' },
// }, { timestamps: true });
// const Project = model('Project', projectSchema);

// // Material
// const materialSchema = new Schema({
//   name: { type: String, required: true },
//   brand: String,
//   type: String,
//   unit: { type: String, required: true },
//   defaultMinLevel: { type: Number, default: 50 },
// }, { timestamps: true });
// const Material = model('Material', materialSchema);

// // Inventory
// const inventorySchema = new Schema({
//   projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
//   materialId: { type: Schema.Types.ObjectId, ref: 'Material', required: true },
//   quantity: { type: Number, required: true },
//   minLevel: { type: Number, default: 50 },
// }, { timestamps: true });
// inventorySchema.index({ projectId: 1, materialId: 1 }, { unique: true });
// const Inventory = model('Inventory', inventorySchema);

// // Stock Transactions
// const stockTransactionSchema = new Schema({
//   projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
//   materialId: { type: Schema.Types.ObjectId, ref: 'Material', required: true },
//   type: { type: String, enum: ['in', 'out', 'adjustment'], required: true },
//   quantity: { type: Number, required: true },
//   unit: { type: String, required: true },
//   supplierId: { type: Schema.Types.ObjectId, ref: 'User' },
//   issuedTo: String,
//   issuedById: { type: Schema.Types.ObjectId, ref: 'User', required: true },
//   requestId: { type: Schema.Types.ObjectId, ref: 'MaterialRequest' },
//   notes: String,
// }, { timestamps: true });
// const StockTransaction = model('StockTransaction', stockTransactionSchema);

// // Material Requests
// const materialItemSchema = new Schema({
//   materialId: { type: Schema.Types.ObjectId, ref: 'Material', required: true },
//   quantity: { type: Number, required: true },
//   purpose: String,
// });

// const materialRequestSchema = new Schema({
//   projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
//   requestedById: { type: Schema.Types.ObjectId, ref: 'User', required: true },
//   materials: [materialItemSchema], // ⬅️ multiple materials per request
//   status: {
//     type: String,
//     enum: ['pending_engineer', 'pending_pm', 'pending_storekeeper', 'approved', 'rejected', 'issued'],
//     default: 'pending_engineer'
//   },
//   approvals: [
//     {
//       role: { type: String, enum: ['engineer', 'pm', 'storekeeper'], required: true },
//       approvedById: { type: Schema.Types.ObjectId, ref: 'User' },
//       decision: { type: String, enum: ['approved', 'rejected'] },
//       comment: String,
//       timestamp: { type: Date, default: Date.now },
//     }
//   ],
//   issuedById: { type: Schema.Types.ObjectId, ref: 'User' },
//   issuedAt: Date,
// }, { timestamps: true });

// const MaterialRequest = model('MaterialRequest', materialRequestSchema);


// // Notifications
// const notificationSchema = new Schema({
//   userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
//   type: { type: String, enum: ['low_stock', 'request_flow', 'daily_report', 'weekly_report'], required: true },
//   title: String,
//   message: { type: String, required: true },
//   isRead: { type: Boolean, default: false },
//   emailSent: { type: Boolean, default: false },
// }, { timestamps: true });
// const Notification = model('Notification', notificationSchema);

// // ----------------- UTILITY FUNCTIONS -----------------
// const asyncHandler = fn => (req, res, next) => {
//   Promise.resolve(fn(req, res, next)).catch(next);
// };

// const transporter = nodemailer.createTransport({
//   service: 'gmail',
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS
//   }
// });

// const sendEmailNotification = async (to, subject, html) => {
//   const mailOptions = {
//     from: process.env.EMAIL_USER,
//     to,
//     subject,
//     html
//   };
//   try {
//     await transporter.sendMail(mailOptions);
//     console.log(`Email sent to ${to}`);
//   } catch (error) {
//     console.error(`Error sending email to ${to}:`, error);
//   }
// };

// // ----------------- MIDDLEWARE -----------------
// const authMiddleware = (roles = []) => async (req, res, next) => {
//   try {
//     const token = req.headers.authorization?.split(' ')[1];
//     if (!token) return res.status(401).json({ msg: 'No token provided' });
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     const user = await User.findById(decoded.id);
//     if (!user || (roles.length && !roles.includes(user.role))) {
//       return res.status(403).json({ msg: 'Access denied' });
//     }
//     req.user = user;
//     next();
//   } catch (err) {
//     res.status(401).json({ msg: 'Invalid token' });
//   }
// };

// // ----------------- AUTH -----------------
// app.post("/api/auth/register", asyncHandler(async (req, res) => {
//   const { name, email, password, role, phone } = req.body;
//   const existingUser = await User.findOne({ email });
//   if (existingUser) {
//     return res.status(400).json({ msg: 'User with this email already exists' });
//   }
//   const passwordHash = await bcrypt.hash(password, 10);
//   const user = new User({ name, email, passwordHash, role, phone });
//   await user.save();
//   res.status(201).json(user);
// }));

// app.post("/api/auth/login", asyncHandler(async (req, res) => {
//   const { email, password } = req.body;
//   const user = await User.findOne({ email });
//   if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
//     return res.status(400).json({ msg: 'Invalid credentials' });
//   }
//   const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
//   res.json({ token, user });
// }));

// // ----------------- USER ROUTES -----------------
// // New route to fetch users for the frontend dropdowns
// app.get("/api/users", authMiddleware(["admin", "pm", "storekeeper", "engineer"]), asyncHandler(async (req, res) => {
//   const users = await User.find().select('-passwordHash');
//   res.json(users);
// }));

// // ----------------- PROJECT ROUTES -----------------
// app.post("/api/projects", authMiddleware(["admin"]), asyncHandler(async (req, res) => {
//   // Check if managerId is a valid ObjectId before attempting to save
//   const { managerId } = req.body;
//   if (managerId && !mongoose.Types.ObjectId.isValid(managerId)) {
//     return res.status(400).json({ msg: 'Invalid managerId format. Must be a valid ObjectId.' });
//   }
  
//   const project = new Project(req.body);
//   await project.save();
//   res.status(201).json(project);
// }));
// app.get("/api/projects", authMiddleware(), asyncHandler(async (req, res) => {
//   let projects;
//   if (["admin", "storekeeper", "worker"].includes(req.user.role)) {
//     projects = await Project.find().populate('managerId');
//   } else {
//     projects = await Project.find({ _id: { $in: req.user.assignedProjects } }).populate('managerId');
//   }
//   res.json(projects);
// }));

// // app.get("/api/projects", authMiddleware(), asyncHandler(async (req, res) => {
// //   let projects;
// //   if (req.user.role === "admin" || req.user.role === "storekeeper") {
// //     projects = await Project.find().populate('managerId');
// //   } else {
// //     projects = await Project.find({ _id: { $in: req.user.assignedProjects } }).populate('managerId');
// //   }
// //   res.json(projects);
// // }));

// app.put("/api/projects/:id", authMiddleware(["admin"]), asyncHandler(async (req, res) => {
//   const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
//   if (!project) return res.status(404).json({ msg: 'Project not found' });
//   res.json(project);
// }));

// app.delete("/api/projects/:id", authMiddleware(["admin"]), asyncHandler(async (req, res) => {
//   const project = await Project.findByIdAndDelete(req.params.id);
//   if (!project) return res.status(404).json({ msg: 'Project not found' });
//   res.json({ message: "Project deleted" });
// }));

// // ----------------- MATERIALS ROUTES -----------------
// app.post("/api/materials", authMiddleware(["admin","storekeeper"]), asyncHandler(async (req, res) => {
//   const material = new Material(req.body);
//   await material.save();
//   res.status(201).json(material);
// }));

// app.get("/api/materials", authMiddleware(), asyncHandler(async (req, res) => {
//   const materials = await Material.find();
//   res.json(materials);
// }));

// app.put("/api/materials/:id", authMiddleware(["admin","storekeeper"]), asyncHandler(async (req, res) => {
//   const material = await Material.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
//   if (!material) return res.status(404).json({ msg: 'Material not found' });
//   res.json(material);
// }));

// app.delete("/api/materials/:id", authMiddleware(["admin","storekeeper"]), asyncHandler(async (req, res) => {
//   const material = await Material.findByIdAndDelete(req.params.id);
//   if (!material) return res.status(404).json({ msg: 'Material not found' });
//   res.json({ message: "Material deleted" });
// }));

// // ----------------- INVENTORY ROUTES -----------------
// app.post("/api/inventory", authMiddleware(["admin", "storekeeper"]), asyncHandler(async (req, res) => {
//   const { projectId, materialId, quantity, minLevel } = req.body;
//   let inventory = await Inventory.findOne({ projectId, materialId });

//   if (inventory) {
//     inventory.quantity += quantity;
//   } else {
//     inventory = new Inventory({ projectId, materialId, quantity, minLevel });
//   }
//   await inventory.save();

//   if (inventory.quantity < (inventory.minLevel || 50)) {
//     const material = await Material.findById(inventory.materialId);
//     const users = await User.find({ role: 'admin' });
//     for (const admin of users) {
//       const message = `${material.name} stock for ${projectId} is below ${inventory.minLevel || 50} units. Current stock: ${inventory.quantity}.`;
//       const notif = new Notification({
//         userId: admin._id,
//         type: 'low_stock',
//         title: 'Low Stock Alert',
//         message,
//       });
//       await notif.save();
//       await sendEmailNotification(admin.email, 'Low Stock Alert', message);
//     }
//   }
//   res.status(201).json(inventory);
// }));


// app.get("/api/inventory", authMiddleware(), async (req, res) => {
//   console.log("🎯 GET /api/inventory - User:", req.user);

//   let filter = {};

//   // If not admin or storekeeper, only show assigned projects
//   if (req.user.role !== 'admin' && req.user.role !== 'storekeeper') {
//     filter.projectId = { $in: req.user.assignedProjects };
//   }

//   try {
//     console.log("🔍 Fetching inventory with filter:", filter);

//     const inventory = await Inventory.find(filter)
//       .populate('projectId', 'name location')
//       .populate('materialId', 'name brand type unit');

//     console.log("✅ Found inventory:", inventory);
//     res.json(inventory);
//   } catch (err) {
//     console.error("💥 Error in GET /api/inventory:", err);
//     res.status(500).json({ message: 'Server error', error: err.message });
//   }
// });


// // PUT /api/inventory/:id  (overwrite quantity/minLevel)
// app.put(
//   "/api/inventory/:id",
//   authMiddleware(["admin", "storekeeper"]),
//   asyncHandler(async (req, res) => {
//     const { id } = req.params;
//     const { quantity, minLevel } = req.body;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({ msg: "Invalid inventory ID format." });
//     }

//     const inventory = await Inventory.findById(id);
//     if (!inventory) {
//       return res.status(404).json({ msg: "Inventory item not found." });
//     }

//     // 🔹 Overwrite values
//     inventory.quantity = Number(quantity);
//     if (minLevel !== undefined) inventory.minLevel = Number(minLevel);

//     await inventory.save();
//     res.json(inventory);
//   })
// );



// app.delete("/api/inventory/:id", authMiddleware(["admin", "storekeeper"]), asyncHandler(async (req, res) => {
//     const { id } = req.params;

//     // Optional: Validate the ID format
//     if (!mongoose.Types.ObjectId.isValid(id)) {
//         return res.status(400).json({ msg: 'Invalid inventory ID format.' });
//     }
    
//     // Attempt to find and delete the inventory item
//     const inventory = await Inventory.findByIdAndDelete(id);

//     // If no document was found and deleted, return a 404
//     if (!inventory) {
//         return res.status(404).json({ msg: 'Inventory item not found.' });
//     }

//     // Return a success message
//     res.json({ message: "Inventory item deleted successfully." });
// }));
// // ----------------- STOCK TRANSACTION ROUTES -----------------
// app.post("/api/stockTransactions", authMiddleware(["admin", "storekeeper"]), asyncHandler(async (req, res) => {
//   const transaction = new StockTransaction(req.body);
//   await transaction.save();

//   if (transaction.type === 'out') {
//     const inv = await Inventory.findOne({ projectId: transaction.projectId, materialId: transaction.materialId });
//     if (inv) {
//       inv.quantity -= transaction.quantity;
//       await inv.save();
//     }
//   }
//   res.status(201).json(transaction);
// }));

// // ----------------- MATERIAL REQUESTS (WORKFLOW) -----------------
// // Worker creates batch request
// app.post("/api/materialRequests", authMiddleware(["worker"]), asyncHandler(async (req, res) => {
//   const { projectId, materials } = req.body;

//   // materials = [ { materialId, quantity, purpose }, ... ]
//   if (!materials || !Array.isArray(materials) || materials.length === 0) {
//     return res.status(400).json({ msg: "At least one material is required" });
//   }

//   const mr = new MaterialRequest({
//     projectId,
//     materials,
//     requestedById: req.user._id,
//   });
//   await mr.save();

//   res.status(201).json(mr);
// }));
// // GET all requests for the logged-in user (worker sees their requests, engineer/PM/admin see all)
// app.get("/api/materialRequests", authMiddleware(), asyncHandler(async (req, res) => {
//   let filter = {};

//   // Workers only see their own requests
//   if (req.user.role === "worker") {
//     filter = { requestedById: req.user._id };
//   }
//   // Engineer / PM / Storekeeper / Admin see all
//   else if (["engineer", "pm", "storekeeper", "admin"].includes(req.user.role)) {
//     filter = {}; // no restriction
//   }

//   const requests = await MaterialRequest.find(filter)
//     .populate("projectId")
//     .populate("materials.materialId")
//     .populate("approvals.approvedById");

//   res.json(requests);
// }));
// // DELETE a material request (admin only)
// app.delete("/api/materialRequests/:id", authMiddleware(["admin"]), asyncHandler(async (req, res) => {
//   const { id } = req.params;

//   if (!mongoose.Types.ObjectId.isValid(id)) {
//     return res.status(400).json({ msg: "Invalid request ID format" });
//   }

//   const mr = await MaterialRequest.findByIdAndDelete(id);

//   if (!mr) return res.status(404).json({ msg: "Material request not found" });

//   res.json({ message: "Material request deleted successfully" });
// }));

// // Approval flow with stock check for storekeeper
// app.post("/api/materialRequests/:id/approve", authMiddleware(["engineer", "pm", "storekeeper"]), asyncHandler(async (req, res) => {
//   const { decision, comment } = req.body;
//   const mr = await MaterialRequest.findById(req.params.id).populate("materials.materialId projectId");
//   if (!mr) return res.status(404).json({ msg: "Request not found" });

//   const role = req.user.role;

//   if (role === "engineer" && mr.status === "pending_engineer") {
//     mr.status = decision === "approved" ? "pending_pm" : "rejected";
//   } 
//   else if (role === "pm" && mr.status === "pending_pm") {
//     mr.status = decision === "approved" ? "pending_storekeeper" : "rejected";
//   } 
//   else if (role === "storekeeper" && mr.status === "pending_storekeeper") {
//     if (decision === "approved") {
//       // Check stock for each material
//       for (const item of mr.materials) {
//         const inv = await Inventory.findOne({ projectId: mr.projectId, materialId: item.materialId._id });
//         if (!inv || inv.quantity < item.quantity) {
//           mr.status = "rejected";
//           mr.approvals.push({
//             role,
//             approvedById: req.user._id,
//             decision: "rejected",
//             comment: `Insufficient stock for ${item.materialId.name}`,
//           });
//           await mr.save();
//           return res.json(mr);
//         }
//       }
//       // Deduct stock + log transaction
//       for (const item of mr.materials) {
//         const inv = await Inventory.findOne({ projectId: mr.projectId, materialId: item.materialId._id });
//         inv.quantity -= item.quantity;
//         await inv.save();

//         const txn = new StockTransaction({
//           projectId: mr.projectId,
//           materialId: item.materialId._id,
//           type: "out",
//           quantity: item.quantity,
//           unit: item.materialId.unit,
//           issuedById: req.user._id,
//           requestId: mr._id,
//           notes: "Issued from request approval"
//         });
//         await txn.save();
//       }
//       mr.status = "approved";
//       mr.issuedById = req.user._id;
//       mr.issuedAt = new Date();
//     } else {
//       mr.status = "rejected";
//     }
//   } 
//   else {
//     return res.status(403).json({ msg: "Not allowed at this stage" });
//   }

//   mr.approvals.push({
//     role,
//     approvedById: req.user._id,
//     decision,
//     comment,
//   });

//   await mr.save();
//   res.json(mr);
// }));



// // ----------------- NOTIFICATIONS -----------------
// app.get("/api/notifications", authMiddleware(), asyncHandler(async (req, res) => {
//   const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 });
//   res.json(notifications);
// }));

// app.put("/api/notifications/:id/read", authMiddleware(), asyncHandler(async (req, res) => {
//   const notif = await Notification.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
//   if (!notif) return res.status(404).json({ msg: 'Notification not found' });
//   res.json(notif);
// }));

// // ----------------- REPORTS -----------------
// app.get("/api/reports/daily", authMiddleware(["admin"]), asyncHandler(async (req, res) => {
//   const startOfToday = new Date();
//   startOfToday.setHours(0, 0, 0, 0);
//   const endOfToday = new Date();
//   endOfToday.setHours(23, 59, 59, 999);

//   const requests = await MaterialRequest.find({ createdAt: { $gte: startOfToday, $lte: endOfToday } }).populate('materialId requestedById issuedById');
//   const stock = await Inventory.find().populate('projectId materialId');
//   const transactions = await StockTransaction.find({ createdAt: { $gte: startOfToday, $lte: endOfToday } });
//   res.json({ date: startOfToday.toDateString(), requests, stock, transactions });
// }));

// app.get("/api/reports/weekly", authMiddleware(["admin"]), asyncHandler(async (req, res) => {
//   const today = new Date();
//   const startOfWeek = new Date(today);
//   startOfWeek.setDate(today.getDate() - today.getDay());
//   startOfWeek.setHours(0, 0, 0, 0);

//   const requests = await MaterialRequest.find({ createdAt: { $gte: startOfWeek, $lte: today } }).populate('materialId requestedById issuedById');
//   const stock = await Inventory.find().populate('projectId materialId');
//   const transactions = await StockTransaction.find({ createdAt: { $gte: startOfWeek, $lte: today } });
//   res.json({ start: startOfWeek.toDateString(), end: today.toDateString(), requests, stock, transactions });
// }));

// // ----------------- ERROR HANDLING MIDDLEWARE -----------------
// app.use((err, req, res, next) => {
//   console.error(err.stack); // Log the full error stack for debugging
//   // Handle specific Mongoose validation errors
//   if (err.name === 'ValidationError') {
//     const messages = Object.values(err.errors).map(val => val.message);
//     return res.status(400).json({ msg: messages.join(', ') });
//   }
//   if (err.name === 'CastError' && err.kind === 'ObjectId') {
//     return res.status(400).json({ msg: `Invalid ID format for ${err.path}` });
//   }
//   // Generic server error
//   res.status(500).json({ msg: 'A server error occurred. Please try again later.' });
// });

// // ----------------- SERVER -----------------
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
// // app.js
// require('dotenv').config();
// const express = require('express');
// const mongoose = require('mongoose');
// const bcrypt = require('bcrypt');
// const jwt = require('jsonwebtoken');
// const nodemailer = require('nodemailer');
// const cors = require('cors');
// const app = express();

// app.use(express.json());
// // ✅ Enhanced CORS Setup
// const corsOptions = {
//   origin: 'http://localhost:5173', // Your frontend URL
//   credentials: true,                // Allow cookies/auth headers
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//   allowedHeaders: [
//     'Origin',
//     'X-Requested-With',
//     'Content-Type',
//     'Accept',
//     'Authorization',
//     'Accept-Version'
//   ],
// };

// app.use(cors(corsOptions));

// // ----------------- MONGODB CONNECTION -----------------
// mongoose.connect(process.env.MONGO_URI)
//   .then(() => console.log('MongoDB connected'))
//   .catch(err => console.error('MongoDB connection error:', err));

// // ----------------- SCHEMAS -----------------
// const { Schema, model } = mongoose;

// // User
// const userSchema = new Schema({
//   name: String,
//   email: { type: String, required: true, unique: true },
//   passwordHash: String,
//   role: { type: String, enum: ['worker', 'engineer', 'pm', 'storekeeper', 'admin'], default: 'worker' },
//   phone: String,
//   assignedProjects: [{ type: Schema.Types.ObjectId, ref: 'Project' }],
//   isActive: { type: Boolean, default: true },
// }, { timestamps: true });
// const User = model('User', userSchema);

// // Project
// const projectSchema = new Schema({
//   name: { type: String, required: true },
//   location: { type: String, required: true },
//   managerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
//   startDate: { type: Date, default: Date.now },
//   status: { type: String, enum: ['ongoing', 'completed'], default: 'ongoing' },
// }, { timestamps: true });
// const Project = model('Project', projectSchema);

// // Material
// const materialSchema = new Schema({
//   name: { type: String, required: true },
//   brand: String,
//   type: String,
//   unit: { type: String, required: true },
//   defaultMinLevel: { type: Number, default: 50 },
// }, { timestamps: true });
// const Material = model('Material', materialSchema);

// // Inventory
// const inventorySchema = new Schema({
//   projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
//   materialId: { type: Schema.Types.ObjectId, ref: 'Material', required: true },
//   quantity: { type: Number, required: true },
//   minLevel: { type: Number, default: 50 },
// }, { timestamps: true });
// inventorySchema.index({ projectId: 1, materialId: 1 }, { unique: true });
// const Inventory = model('Inventory', inventorySchema);

// // Stock Transactions
// const stockTransactionSchema = new Schema({
//   projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
//   materialId: { type: Schema.Types.ObjectId, ref: 'Material', required: true },
//   type: { type: String, enum: ['in', 'out', 'adjustment'], required: true },
//   quantity: { type: Number, required: true },
//   unit: { type: String, required: true },
//   supplierId: { type: Schema.Types.ObjectId, ref: 'User' },
//   issuedTo: String,
//   issuedById: { type: Schema.Types.ObjectId, ref: 'User', required: true },
//   requestId: { type: Schema.Types.ObjectId, ref: 'MaterialRequest' },
//   notes: String,
// }, { timestamps: true });
// const StockTransaction = model('StockTransaction', stockTransactionSchema);

// // Material Requests
// const materialItemSchema = new Schema({
//   materialId: { type: Schema.Types.ObjectId, ref: 'Material', required: true },
//   quantity: { type: Number, required: true },
//   purpose: String,
// });

// const materialRequestSchema = new Schema({
//   projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
//   requestedById: { type: Schema.Types.ObjectId, ref: 'User', required: true },
//   materials: [materialItemSchema], // ⬅️ multiple materials per request
//   status: {
//     type: String,
//     enum: ['pending_engineer', 'pending_pm', 'pending_storekeeper', 'approved', 'rejected', 'issued'],
//     default: 'pending_engineer'
//   },
//   approvals: [
//     {
//       role: { type: String, enum: ['engineer', 'pm', 'storekeeper'], required: true },
//       approvedById: { type: Schema.Types.ObjectId, ref: 'User' },
//       decision: { type: String, enum: ['approved', 'rejected'] },
//       comment: String,
//       timestamp: { type: Date, default: Date.now },
//     }
//   ],
//   issuedById: { type: Schema.Types.ObjectId, ref: 'User' },
//   issuedAt: Date,
// }, { timestamps: true });

// const MaterialRequest = model('MaterialRequest', materialRequestSchema);


// // Notifications
// const notificationSchema = new Schema({
//   userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
//   type: { type: String, enum: ['low_stock', 'request_flow', 'daily_report', 'weekly_report'], required: true },
//   title: String,
//   message: { type: String, required: true },
//   isRead: { type: Boolean, default: false },
//   emailSent: { type: Boolean, default: false },
// }, { timestamps: true });
// const Notification = model('Notification', notificationSchema);

// // ----------------- UTILITY FUNCTIONS -----------------
// const asyncHandler = fn => (req, res, next) => {
//   Promise.resolve(fn(req, res, next)).catch(next);
// };

// const transporter = nodemailer.createTransport({
//   service: 'gmail',
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS
//   }
// });

// const sendEmailNotification = async (to, subject, html) => {
//   const mailOptions = {
//     from: process.env.EMAIL_USER,
//     to,
//     subject,
//     html
//   };
//   try {
//     await transporter.sendMail(mailOptions);
//     console.log(`Email sent to ${to}`);
//   } catch (error) {
//     console.error(`Error sending email to ${to}:`, error);
//   }
// };

// // ----------------- MIDDLEWARE -----------------
// const authMiddleware = (roles = []) => async (req, res, next) => {
//   try {
//     const token = req.headers.authorization?.split(' ')[1];
//     if (!token) return res.status(401).json({ msg: 'No token provided' });
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     const user = await User.findById(decoded.id);
//     if (!user || (roles.length && !roles.includes(user.role))) {
//       return res.status(403).json({ msg: 'Access denied' });
//     }
//     req.user = user;
//     next();
//   } catch (err) {
//     res.status(401).json({ msg: 'Invalid token' });
//   }
// };

// // ----------------- AUTH -----------------
// app.post("/api/auth/register", asyncHandler(async (req, res) => {
//   const { name, email, password, role, phone } = req.body;
//   const existingUser = await User.findOne({ email });
//   if (existingUser) {
//     return res.status(400).json({ msg: 'User with this email already exists' });
//   }
//   const passwordHash = await bcrypt.hash(password, 10);
//   const user = new User({ name, email, passwordHash, role, phone });
//   await user.save();
//   res.status(201).json(user);
// }));

// app.post("/api/auth/login", asyncHandler(async (req, res) => {
//   const { email, password } = req.body;
//   const user = await User.findOne({ email });
//   if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
//     return res.status(400).json({ msg: 'Invalid credentials' });
//   }
//   const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
//   res.json({ token, user });
// }));

// // ----------------- USER ROUTES -----------------
// // New route to fetch users for the frontend dropdowns
// app.get("/api/users", authMiddleware(["admin", "pm", "storekeeper", "engineer"]), asyncHandler(async (req, res) => {
//   const users = await User.find().select('-passwordHash');
//   res.json(users);
// }));

// // ----------------- PROJECT ROUTES -----------------
// app.post("/api/projects", authMiddleware(["admin"]), asyncHandler(async (req, res) => {
//   // Check if managerId is a valid ObjectId before attempting to save
//   const { managerId } = req.body;
//   if (managerId && !mongoose.Types.ObjectId.isValid(managerId)) {
//     return res.status(400).json({ msg: 'Invalid managerId format. Must be a valid ObjectId.' });
//   }
  
//   const project = new Project(req.body);
//   await project.save();
//   res.status(201).json(project);
// }));
// app.get("/api/projects", authMiddleware(), asyncHandler(async (req, res) => {
//   let projects;
//   if (["admin", "storekeeper", "worker"].includes(req.user.role)) {
//     projects = await Project.find().populate('managerId');
//   } else {
//     projects = await Project.find({ _id: { $in: req.user.assignedProjects } }).populate('managerId');
//   }
//   res.json(projects);
// }));

// // app.get("/api/projects", authMiddleware(), asyncHandler(async (req, res) => {
// //   let projects;
// //   if (req.user.role === "admin" || req.user.role === "storekeeper") {
// //     projects = await Project.find().populate('managerId');
// //   } else {
// //     projects = await Project.find({ _id: { $in: req.user.assignedProjects } }).populate('managerId');
// //   }
// //   res.json(projects);
// // }));

// app.put("/api/projects/:id", authMiddleware(["admin"]), asyncHandler(async (req, res) => {
//   const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
//   if (!project) return res.status(404).json({ msg: 'Project not found' });
//   res.json(project);
// }));

// app.delete("/api/projects/:id", authMiddleware(["admin"]), asyncHandler(async (req, res) => {
//   const project = await Project.findByIdAndDelete(req.params.id);
//   if (!project) return res.status(404).json({ msg: 'Project not found' });
//   res.json({ message: "Project deleted" });
// }));

// // ----------------- MATERIALS ROUTES -----------------
// app.post("/api/materials", authMiddleware(["admin","storekeeper"]), asyncHandler(async (req, res) => {
//   const material = new Material(req.body);
//   await material.save();
//   res.status(201).json(material);
// }));

// app.get("/api/materials", authMiddleware(), asyncHandler(async (req, res) => {
//   const materials = await Material.find();
//   res.json(materials);
// }));

// app.put("/api/materials/:id", authMiddleware(["admin","storekeeper"]), asyncHandler(async (req, res) => {
//   const material = await Material.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
//   if (!material) return res.status(404).json({ msg: 'Material not found' });
//   res.json(material);
// }));

// app.delete("/api/materials/:id", authMiddleware(["admin","storekeeper"]), asyncHandler(async (req, res) => {
//   const material = await Material.findByIdAndDelete(req.params.id);
//   if (!material) return res.status(404).json({ msg: 'Material not found' });
//   res.json({ message: "Material deleted" });
// }));

// // ----------------- INVENTORY ROUTES -----------------
// app.post("/api/inventory", authMiddleware(["admin", "storekeeper"]), asyncHandler(async (req, res) => {
//   const { projectId, materialId, quantity, minLevel } = req.body;
//   let inventory = await Inventory.findOne({ projectId, materialId });

//   if (inventory) {
//     inventory.quantity += quantity;
//   } else {
//     inventory = new Inventory({ projectId, materialId, quantity, minLevel });
//   }
//   await inventory.save();

//   if (inventory.quantity < (inventory.minLevel || 50)) {
//     const material = await Material.findById(inventory.materialId);
//     const users = await User.find({ role: 'admin' });
//     for (const admin of users) {
//       const message = `${material.name} stock for ${projectId} is below ${inventory.minLevel || 50} units. Current stock: ${inventory.quantity}.`;
//       const notif = new Notification({
//         userId: admin._id,
//         type: 'low_stock',
//         title: 'Low Stock Alert',
//         message,
//       });
//       await notif.save();
//       await sendEmailNotification(admin.email, 'Low Stock Alert', message);
//     }
//   }
//   res.status(201).json(inventory);
// }));


// app.get("/api/inventory", authMiddleware(), async (req, res) => {
//   console.log("🎯 GET /api/inventory - User:", req.user);

//   let filter = {};

//   // If not admin or storekeeper, only show assigned projects
//   if (req.user.role !== 'admin' && req.user.role !== 'storekeeper') {
//     filter.projectId = { $in: req.user.assignedProjects };
//   }

//   try {
//     console.log("🔍 Fetching inventory with filter:", filter);

//     const inventory = await Inventory.find(filter)
//       .populate('projectId', 'name location')
//       .populate('materialId', 'name brand type unit');

//     console.log("✅ Found inventory:", inventory);
//     res.json(inventory);
//   } catch (err) {
//     console.error("💥 Error in GET /api/inventory:", err);
//     res.status(500).json({ message: 'Server error', error: err.message });
//   }
// });


// // PUT /api/inventory/:id  (overwrite quantity/minLevel)
// app.put(
//   "/api/inventory/:id",
//   authMiddleware(["admin", "storekeeper"]),
//   asyncHandler(async (req, res) => {
//     const { id } = req.params;
//     const { quantity, minLevel } = req.body;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({ msg: "Invalid inventory ID format." });
//     }

//     const inventory = await Inventory.findById(id);
//     if (!inventory) {
//       return res.status(404).json({ msg: "Inventory item not found." });
//     }

//     // 🔹 Overwrite values
//     inventory.quantity = Number(quantity);
//     if (minLevel !== undefined) inventory.minLevel = Number(minLevel);

//     await inventory.save();
//     res.json(inventory);
//   })
// );



// app.delete("/api/inventory/:id", authMiddleware(["admin", "storekeeper"]), asyncHandler(async (req, res) => {
//     const { id } = req.params;

//     // Optional: Validate the ID format
//     if (!mongoose.Types.ObjectId.isValid(id)) {
//         return res.status(400).json({ msg: 'Invalid inventory ID format.' });
//     }
    
//     // Attempt to find and delete the inventory item
//     const inventory = await Inventory.findByIdAndDelete(id);

//     // If no document was found and deleted, return a 404
//     if (!inventory) {
//         return res.status(404).json({ msg: 'Inventory item not found.' });
//     }

//     // Return a success message
//     res.json({ message: "Inventory item deleted successfully." });
// }));
// // ----------------- STOCK TRANSACTION ROUTES -----------------
// app.post("/api/stockTransactions", authMiddleware(["admin", "storekeeper"]), asyncHandler(async (req, res) => {
//   const transaction = new StockTransaction(req.body);
//   await transaction.save();

//   if (transaction.type === 'out') {
//     const inv = await Inventory.findOne({ projectId: transaction.projectId, materialId: transaction.materialId });
//     if (inv) {
//       inv.quantity -= transaction.quantity;
//       await inv.save();
//     }
//   }
//   res.status(201).json(transaction);
// }));

// // ----------------- MATERIAL REQUESTS (WORKFLOW) -----------------
// // Worker creates batch request
// app.post("/api/materialRequests", authMiddleware(["worker"]), asyncHandler(async (req, res) => {
//   const { projectId, materials } = req.body;

//   // materials = [ { materialId, quantity, purpose }, ... ]
//   if (!materials || !Array.isArray(materials) || materials.length === 0) {
//     return res.status(400).json({ msg: "At least one material is required" });
//   }

//   const mr = new MaterialRequest({
//     projectId,
//     materials,
//     requestedById: req.user._id,
//   });
//   await mr.save();

//   res.status(201).json(mr);
// }));
// // GET all requests for the logged-in user (worker sees their requests, engineer/PM/admin see all)
// app.get("/api/materialRequests", authMiddleware(), asyncHandler(async (req, res) => {
//   let requests;
//   if (req.user.role === "worker") {
//     // Show only requests created by the worker
//    requests = await MaterialRequest.find({ requestedById: req.user._id })
//   .populate('projectId requestedById issuedById approvals.approvedById')
//   .populate('materials.materialId');

//   } else {
//     // Show all requests for other roles
//     requests = await MaterialRequest.find()
//       .populate('projectId materialId requestedById issuedById approvals.approvedById');
//   }
//   res.json(requests);
// }));
// // Approval flow
// app.post("/api/materialRequests/:id/approve", authMiddleware(["engineer", "pm", "storekeeper"]), asyncHandler(async (req, res) => {
//   const { decision, comment } = req.body;
//   const mr = await MaterialRequest.findById(req.params.id);
//   if (!mr) return res.status(404).json({ msg: "Request not found" });

//   const role = req.user.role;

//   if (role === "engineer" && mr.status === "pending_engineer") {
//     mr.status = decision === "approved" ? "pending_pm" : "rejected";
//   } else if (role === "pm" && mr.status === "pending_pm") {
//     mr.status = decision === "approved" ? "pending_storekeeper" : "rejected";
//   } else if (role === "storekeeper" && mr.status === "pending_storekeeper") {
//     mr.status = decision === "approved" ? "approved" : "rejected";
//   } else {
//     return res.status(403).json({ msg: "Not allowed at this stage" });
//   }

//   mr.approvals.push({
//     role,
//     approvedById: req.user._id,
//     decision,
//     comment,
//   });

//   await mr.save();
//   res.json(mr);
// }));


// // ----------------- NOTIFICATIONS -----------------
// app.get("/api/notifications", authMiddleware(), asyncHandler(async (req, res) => {
//   const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 });
//   res.json(notifications);
// }));

// app.put("/api/notifications/:id/read", authMiddleware(), asyncHandler(async (req, res) => {
//   const notif = await Notification.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
//   if (!notif) return res.status(404).json({ msg: 'Notification not found' });
//   res.json(notif);
// }));

// // ----------------- REPORTS -----------------
// app.get("/api/reports/daily", authMiddleware(["admin"]), asyncHandler(async (req, res) => {
//   const startOfToday = new Date();
//   startOfToday.setHours(0, 0, 0, 0);
//   const endOfToday = new Date();
//   endOfToday.setHours(23, 59, 59, 999);

//   const requests = await MaterialRequest.find({ createdAt: { $gte: startOfToday, $lte: endOfToday } }).populate('materialId requestedById issuedById');
//   const stock = await Inventory.find().populate('projectId materialId');
//   const transactions = await StockTransaction.find({ createdAt: { $gte: startOfToday, $lte: endOfToday } });
//   res.json({ date: startOfToday.toDateString(), requests, stock, transactions });
// }));

// app.get("/api/reports/weekly", authMiddleware(["admin"]), asyncHandler(async (req, res) => {
//   const today = new Date();
//   const startOfWeek = new Date(today);
//   startOfWeek.setDate(today.getDate() - today.getDay());
//   startOfWeek.setHours(0, 0, 0, 0);

//   const requests = await MaterialRequest.find({ createdAt: { $gte: startOfWeek, $lte: today } }).populate('materialId requestedById issuedById');
//   const stock = await Inventory.find().populate('projectId materialId');
//   const transactions = await StockTransaction.find({ createdAt: { $gte: startOfWeek, $lte: today } });
//   res.json({ start: startOfWeek.toDateString(), end: today.toDateString(), requests, stock, transactions });
// }));

// // ----------------- ERROR HANDLING MIDDLEWARE -----------------
// app.use((err, req, res, next) => {
//   console.error(err.stack); // Log the full error stack for debugging
//   // Handle specific Mongoose validation errors
//   if (err.name === 'ValidationError') {
//     const messages = Object.values(err.errors).map(val => val.message);
//     return res.status(400).json({ msg: messages.join(', ') });
//   }
//   if (err.name === 'CastError' && err.kind === 'ObjectId') {
//     return res.status(400).json({ msg: `Invalid ID format for ${err.path}` });
//   }
//   // Generic server error
//   res.status(500).json({ msg: 'A server error occurred. Please try again later.' });
// });

// // ----------------- SERVER -----------------
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
