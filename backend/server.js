const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config({ path: require('path').join(__dirname, '.env'), quiet: true });

const app = express();
app.use(cors());
app.use(express.json());

// ─── Schemas ────────────────────────────────────────────────────────────────

const BillItemSchema = new mongoose.Schema({
  itemName:   { type: String, required: true },
  quantity:   { type: Number, required: true },
  unit:       { type: String, default: 'pcs' },
  mrp:        { type: Number, default: 0 },
  actualCost: { type: Number, required: true },
  total:      { type: Number, required: true },
});

// Old utensils returned by customer
const OldUtensilSchema = new mongoose.Schema({
  itemName:  { type: String, required: true },
  quantity:  { type: Number, required: true },
  unit:      { type: String, default: 'kg' },
  ratePerUnit: { type: Number, required: true },
  totalValue:  { type: Number, required: true },
});

const BillSchema = new mongoose.Schema({
  billNumber:      { type: String, unique: true },
  billType:        { type: String, enum: ['sale', 'purchase', 'exchange'], default: 'sale' },
  // sale     = customer buys new items only
  // purchase = customer sells old utensils only (no new items)
  // exchange = customer buys new items AND returns old utensils

  customerName:    { type: String, required: true },
  customerPhone:   { type: String },
  customerAddress: { type: String },

  // New items sold to customer
  items:           [BillItemSchema],
  subTotal:        { type: Number, default: 0 },
  discount:        { type: Number, default: 0 },
  grossTotal:      { type: Number, default: 0 }, // subTotal - discount

  // Old utensils brought by customer
  oldUtensils:     [OldUtensilSchema],
  oldUtensilsTotal:{ type: Number, default: 0 }, // total value of old items

  // Net payable = grossTotal - oldUtensilsTotal
  netPayable:      { type: Number, default: 0 },

  paymentStatus:   { type: String, enum: ['Paid', 'Pending', 'Partial'], default: 'Pending' },
  paidAmount:      { type: Number, default: 0 },
  notes:           { type: String },
  createdAt:       { type: Date, default: Date.now },
});

BillSchema.pre('save', async function () {
  if (!this.billNumber) {
    const count = await Bill.countDocuments();
    const pad = String(count + 1).padStart(5, '0');
    const prefix = this.billType === 'purchase' ? 'PUR' : 'WHL';
    this.billNumber = `${prefix}-${pad}`;
  }
});

const Bill = mongoose.model('Bill', BillSchema);

// ─── Routes ──────────────────────────────────────────────────────────────────

app.post('/api/bills', async (req, res) => {
  try {
    const bill = new Bill(req.body);
    await bill.save();
    res.status(201).json(bill);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

app.get('/api/bills', async (req, res) => {
  try {
    const { search, status, type, page = 1, limit = 15 } = req.query;
    const query = {};
    if (search) query.customerName = { $regex: search, $options: 'i' };
    if (status) query.paymentStatus = status;
    if (type)   query.billType = type;
    const total = await Bill.countDocuments(query);
    const bills = await Bill.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ bills, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/bills/:id', async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) return res.status(404).json({ error: 'Not found' });
    res.json(bill);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/bills/:id', async (req, res) => {
  try {
    const bill = await Bill.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!bill) return res.status(404).json({ error: 'Not found' });
    res.json(bill);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

app.delete('/api/bills/:id', async (req, res) => {
  try {
    await Bill.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/stats', async (req, res) => {
  try {
    const totalBills   = await Bill.countDocuments();
    const sales        = await Bill.countDocuments({ billType: { $in: ['sale', 'exchange'] } });
    const purchases    = await Bill.countDocuments({ billType: 'purchase' });
    const exchanges    = await Bill.countDocuments({ billType: 'exchange' });
    const pending      = await Bill.countDocuments({ paymentStatus: 'Pending' });
    const revenue = await Bill.aggregate([
      { $group: { _id: null,
          totalRevenue:    { $sum: '$netPayable' },
          collected:       { $sum: '$paidAmount' },
          oldUtensilsTotal:{ $sum: '$oldUtensilsTotal' },
      }}
    ]);
    res.json({
      totalBills, sales, purchases, exchanges, pending,
      totalRevenue:     revenue[0]?.totalRevenue || 0,
      collected:        revenue[0]?.collected || 0,
      oldUtensilsTotal: revenue[0]?.oldUtensilsTotal || 0,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

async function startServer({ port = Number(process.env.PORT) || 5000, host = '127.0.0.1', mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wholesale_billing' } = {}) {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
  try {
    return await new Promise((resolve, reject) => {
      const server = app.listen(port, host, () => resolve(server));
      server.once('error', reject);
    });
  } catch (error) {
    await mongoose.disconnect();
    throw error;
  }
}

async function stopServer(server) {
  if (server) {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
  await mongoose.disconnect();
}

if (require.main === module) {
  startServer()
    .then(server => console.log(`Billing server on http://127.0.0.1:${server.address().port}`))
    .catch(error => {
      console.error('Could not start billing server:', error.message);
      process.exit(1);
    });
}

module.exports = { app, startServer, stopServer };
