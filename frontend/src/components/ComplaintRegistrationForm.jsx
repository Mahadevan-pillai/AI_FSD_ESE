import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import AIAnalysisResult from './AIAnalysisResult';
import { FileText, Send, Loader } from 'lucide-react';

const ComplaintRegistrationForm = () => {
    const { token, user } = useContext(AuthContext);
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Water Supply',
        location: ''
    });

    const [aiData, setAiData] = useState(null);
    const [loadingAi, setLoadingAi] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAnalyze = async () => {
        if (!formData.description) return;
        setLoadingAi(true);
        try {
            const res = await axios.post('https://ai-fsd-ese-tszt.onrender.com/api/ai/analyze', 
                { description: formData.description },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setAiData(res.data);
        } catch (err) {
            console.error("AI Analysis failed", err);
        } finally {
            setLoadingAi(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setMessage('');
        try {
            await axios.post('https://ai-fsd-ese-tszt.onrender.com/api/complaints', 
                { 
                    ...formData,
                    name: user.name,
                    email: user.email
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setMessage('Complaint stored successfully');
            setTimeout(() => navigate('/complaints'), 2000);
        } catch (err) {
            setMessage(err.response?.data?.message || 'Failed to submit complaint');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="container mt-4">
            <div className="card glass-panel">
                <div className="card-header">
                    <h2><FileText size={24} /> Register a Complaint</h2>
                </div>
                
                {message && <div className="alert">{message}</div>}

                <form onSubmit={handleSubmit} className="form-grid">
                    <div className="form-group">
                        <label>Complaint Title</label>
                        <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="Brief title of the issue" />
                    </div>

                    <div className="form-group">
                        <label>Category</label>
                        <select name="category" value={formData.category} onChange={handleChange}>
                            <option value="Water Supply">Water Supply</option>
                            <option value="Electricity">Electricity</option>
                            <option value="Sanitation">Sanitation</option>
                            <option value="Roads & Transport">Roads & Transport</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div className="form-group full-width">
                        <label>Complaint Description</label>
                        <textarea 
                            name="description" 
                            value={formData.description} 
                            onChange={handleChange} 
                            rows="4" 
                            required 
                            placeholder="Describe the issue in detail..."
                            onBlur={handleAnalyze}
                        ></textarea>
                        <small className="hint-text">AI will analyze this description automatically when you finish typing.</small>
                    </div>

                    <div className="form-group">
                        <label>Location</label>
                        <input type="text" name="location" value={formData.location} onChange={handleChange} required placeholder="e.g., Ghaziabad" />
                    </div>

                    <div className="form-group full-width ai-section">
                        {loadingAi ? (
                            <div className="loading-state">
                                <Loader className="spin" size={24} /> Analyzing complaint with AI...
                            </div>
                        ) : (
                            <AIAnalysisResult aiData={aiData} />
                        )}
                    </div>

                    <div className="form-group full-width">
                        <button type="submit" className="btn btn-primary" disabled={submitting}>
                            {submitting ? 'Submitting...' : <><Send size={18} /> Submit Complaint</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ComplaintRegistrationForm;
