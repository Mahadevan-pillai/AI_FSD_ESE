import React from 'react';
import { ShieldAlert, CheckCircle, Info, Activity } from 'lucide-react';

const AIAnalysisResult = ({ aiData }) => {
    if (!aiData) return null;

    const getPriorityIcon = (priority) => {
        switch (priority?.toLowerCase()) {
            case 'high':
            case 'critical':
                return <ShieldAlert className="text-danger" size={24} />;
            case 'medium':
                return <Activity className="text-warning" size={24} />;
            default:
                return <CheckCircle className="text-success" size={24} />;
        }
    };

    return (
        <div className="ai-result-card glass-panel">
            <div className="ai-header">
                <h3><Info size={20} /> AI Analysis Report</h3>
            </div>
            <div className="ai-content">
                <div className="ai-row">
                    <strong>Priority:</strong>
                    <span className={`badge badge-${aiData.priority?.toLowerCase()}`}>
                        {getPriorityIcon(aiData.priority)} {aiData.priority}
                    </span>
                </div>
                <div className="ai-row">
                    <strong>Suggested Department:</strong>
                    <span>{aiData.department}</span>
                </div>
                <div className="ai-row">
                    <strong>Summary:</strong>
                    <p>{aiData.summary}</p>
                </div>
                <div className="ai-row">
                    <strong>Auto Response:</strong>
                    <p className="auto-response-text">{aiData.autoResponse}</p>
                </div>
            </div>
        </div>
    );
};

export default AIAnalysisResult;
