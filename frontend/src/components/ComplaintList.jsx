import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Search, Filter, RefreshCw } from 'lucide-react';

const ComplaintList = () => {
    const { token } = useContext(AuthContext);
    const [complaints, setComplaints] = useState([]);
    const [searchLocation, setSearchLocation] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchComplaints = async () => {
        setLoading(true);
        try {
            let url = 'https://ai-fsd-ese-tszt.onrender.com/api/complaints';
            if (filterCategory) {
                url += `?category=${filterCategory}`;
            }
            const res = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
            setComplaints(res.data);
        } catch (err) {
            console.error("Failed to fetch complaints", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        if (!searchLocation) return fetchComplaints();
        setLoading(true);
        try {
            const res = await axios.get(`https://ai-fsd-ese-tszt.onrender.com/api/complaints/search?location=${searchLocation}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComplaints(res.data);
        } catch (err) {
            console.error("Failed to search complaints", err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            await axios.put(`https://ai-fsd-ese-tszt.onrender.com/api/complaints/${id}`, 
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchComplaints(); // Refresh list
        } catch (err) {
            console.error("Failed to update status", err);
        }
    };

    useEffect(() => {
        fetchComplaints();
    }, [filterCategory]);

    return (
        <div className="container mt-4">
            <div className="list-header">
                <h2>Complaint Tracking</h2>
                <div className="controls">
                    <div className="search-box">
                        <input 
                            type="text" 
                            placeholder="Search by Location..." 
                            value={searchLocation} 
                            onChange={(e) => setSearchLocation(e.target.value)} 
                            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        <button onClick={handleSearch} className="btn-icon"><Search size={18} /></button>
                    </div>
                    <div className="filter-box">
                        <Filter size={18} />
                        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                            <option value="">All Categories</option>
                            <option value="Water Supply">Water Supply</option>
                            <option value="Electricity">Electricity</option>
                            <option value="Sanitation">Sanitation</option>
                            <option value="Roads & Transport">Roads & Transport</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <button onClick={fetchComplaints} className="btn-icon refresh-btn"><RefreshCw size={18} /></button>
                </div>
            </div>

            {loading ? (
                <div className="loading-state">Loading complaints...</div>
            ) : complaints.length === 0 ? (
                <div className="empty-state">No complaints found.</div>
            ) : (
                <div className="complaint-grid">
                    {complaints.map(complaint => (
                        <div key={complaint._id} className="complaint-card glass-panel">
                            <div className="card-top">
                                <span className="category-badge">{complaint.category}</span>
                                <span className={`status-badge status-${complaint.status.toLowerCase()}`}>{complaint.status}</span>
                            </div>
                            <h3>{complaint.title}</h3>
                            <p className="description">{complaint.description}</p>
                            <div className="card-meta">
                                <span><strong>Location:</strong> {complaint.location}</span>
                                <span><strong>By:</strong> {complaint.name} ({complaint.email})</span>
                                <span><strong>Date:</strong> {new Date(complaint.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="card-actions">
                                <label>Update Status: </label>
                                <select 
                                    value={complaint.status} 
                                    onChange={(e) => handleStatusUpdate(complaint._id, e.target.value)}
                                    className="status-select"
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Resolved">Resolved</option>
                                    <option value="Closed">Closed</option>
                                </select>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ComplaintList;
