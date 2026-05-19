const dns = require('dns').promises;   // or just require('dns') in older Node
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart_complaints')
    .then(() => console.log('MongoDB Connected successfully'))
    .catch(err => console.error('MongoDB connection error:', err));

// ---------------------------------------------------------
// SCHEMAS & MODELS
// ---------------------------------------------------------

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

const ComplaintSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    location: { type: String, required: true },
    status: { type: String, default: "Pending" },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
const Complaint = mongoose.model('Complaint', ComplaintSchema);

// ---------------------------------------------------------
// MIDDLEWARE
// ---------------------------------------------------------

const authMiddleware = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'Access denied. No token provided.' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
        req.user = decoded;
        next();
    } catch (ex) {
        res.status(400).json({ message: 'Invalid token.' });
    }
};

// ---------------------------------------------------------
// ROUTES: AUTHENTICATION
// ---------------------------------------------------------

app.post('/api/auth/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({ name, email, password: hashedPassword });
        await user.save();

        const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '1d' });
        res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: 'Invalid email or password' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

        const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '1d' });
        res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// ---------------------------------------------------------
// ROUTES: COMPLAINTS
// ---------------------------------------------------------

// Add Complaint
app.post('/api/complaints', authMiddleware, async (req, res) => {
    try {
        const { name, email, title, description, category, location } = req.body;
        if (!title || !description || !category || !location) {
            return res.status(400).json({ message: 'Missing required fields' });
        }
        
        const complaint = new Complaint({
            name, email, title, description, category, location
        });
        await complaint.save();
        res.status(201).json({ message: 'Complaint stored successfully', complaint });
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// Get All Complaints
app.get('/api/complaints', authMiddleware, async (req, res) => {
    try {
        const { category } = req.query;
        let filter = {};
        if (category) filter.category = category;
        
        const complaints = await Complaint.find(filter).sort({ createdAt: -1 });
        res.json(complaints);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// Search Complaint by Location
app.get('/api/complaints/search', authMiddleware, async (req, res) => {
    try {
        const { location } = req.query;
        if (!location) return res.status(400).json({ message: 'Location query parameter is required' });

        const complaints = await Complaint.find({ location: { $regex: new RegExp(location, 'i') } });
        res.json(complaints);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// Update Complaint Status
app.put('/api/complaints/:id', authMiddleware, async (req, res) => {
    try {
        const { status } = req.body;
        const complaint = await Complaint.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
        res.json({ message: 'Complaint updated successfully', complaint });
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// ---------------------------------------------------------
// ROUTES: AI ANALYSIS
// ---------------------------------------------------------

app.post('/api/ai/analyze', authMiddleware, async (req, res) => {
    try {
        const { description } = req.body;
        if (!description) return res.status(400).json({ message: 'Description is required' });

        let aiResult = {
            priority: 'Medium',
            department: 'General Support',
            summary: description.substring(0, 100) + '...',
            autoResponse: 'Thank you for your complaint. We are looking into it.'
        };

        if (process.env.GEMINI_API_KEY) {
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
                const prompt = `
                    Analyze the following complaint: "${description}"
                    Return a JSON object with strictly these keys:
                    - "priority": Calculate urgency (Low, Medium, High, Critical)
                    - "department": Suggest the responsible department (e.g., Water Supply, Sanitation, Electricity, etc.)
                    - "summary": A concise 1-sentence summary.
                    - "autoResponse": A polite auto-generated response to the user acknowledging their specific issue.
                    Return ONLY valid JSON.
                `;

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                });
                
                let textResult = response.text;
                textResult = textResult.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
                const parsedResult = JSON.parse(textResult);
                
                aiResult = { ...aiResult, ...parsedResult };
            } catch (aiErr) {
                console.error("AI Generation Error:", aiErr.message);
                // Fallback to default aiResult
            }
        } else {
             console.log("No GEMINI_API_KEY found, using mock AI response.");
             // Simple mock logic based on test cases
             const lowerDesc = description.toLowerCase();
             if (lowerDesc.includes('water')) { aiResult.department = 'Water department'; }
             if (lowerDesc.includes('electricity') || lowerDesc.includes('current')) { aiResult.priority = 'High'; aiResult.department = 'Electricity department'; }
             if (lowerDesc.includes('garbage') || lowerDesc.includes('waste')) { aiResult.department = 'Sanitation department'; }
        }

        res.json(aiResult);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// Start Server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
