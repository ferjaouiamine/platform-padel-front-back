const Coach = require('../Models/Coach');

exports.getAll = async (req, res) => {
  try { const data = await Coach.find();
     res.status(200).json({ success: true, data }); } 
     catch (err) { res.status(500).json({ success: false, message: err.message }); }
};


exports.getById = async (req, res) => {
  try { const data = await Coach.findById(req.params.id); 
    if (!data) return res.status(404).json({ success: false, message: 'Non trouvé' }); 
    res.status(200).json({ success: true, data }); } 
    catch (err) { res.status(500).json({ success: false, message: err.message }); }
};


exports.post = async (req, res) => { 
  try { const obj = new Coach(req.body); 
    const saved = await obj.save(); res.status(201).json({ success: true, data: saved }); } 
    catch (err) { res.status(500).json({ success: false, message: err.message }); } };


exports.put = async (req, res) => {
   try { const updated = await Coach.findByIdAndUpdate(req.params.id, req.body, { new: true }); 
   if (!updated) return res.status(404).json({ success: false, message: 'Non trouvé' }); 
   res.status(200).json({ success: true, data: updated }); } 
   catch (err) { res.status(500).json({ success: false, message: err.message }); } };


exports.delete = async (req, res) => { 
  try { const deleted = await Coach.findByIdAndDelete(req.params.id);
     if (!deleted) return res.status(404).json({ success: false, message: 'Non trouvé' });
      res.status(200).json({ success: true, data: deleted }); }
       catch (err) { res.status(500).json({ success: false, message: err.message }); } };