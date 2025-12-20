import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, FileText, CheckCircle, Loader, X, ThumbsUp, ThumbsDown } from 'lucide-react';
import axios from 'axios';

export default function IntelligencePanel({ isOpen, onClose, data, loading, onCitationClick }) {
  // --- STATE FOR FEEDBACK ---
  const [feedbackStatus, setFeedbackStatus] = useState('idle'); // 'idle' | 'submitting' | 'success'
  console.log(data)
  const handleFeedback = async (type) => {
    setFeedbackStatus('submitting');
    
    try {
      // 1. Construct the payload matching backend Pydantic model
      const payload = {
        feedback_type: type, // 'positive' or 'negative'
        case_context: `Year: ${data?.contextYear || 'N/A'} | State: ${data?.state || 'N/A'}`,
        comment: type === 'negative' ? "AI missed a nuance." : "Accurate retrieval." // Default comments for speed
      };

      // 2. Send to Backend
      await axios.post('http://localhost:8000/submit_feedback', payload);
      
      // 3. UX Success State
      setTimeout(() => setFeedbackStatus('success'), 600);
      
    } catch (error) {
      console.error("Feedback failed:", error);
      setFeedbackStatus('idle'); 
    }
  };

  // Reset feedback state when new analysis loads
  useEffect(() => {
    if (loading) setFeedbackStatus('idle');
  }, [loading]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="ai-panel"
          initial={{ x: "100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
          className="fixed top-0 right-0 h-full w-96 z-50 bg-white/95 backdrop-blur-md shadow-2xl border-l border-gray-200 overflow-y-auto flex flex-col"
        >
          {/* Header */}
          <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
             <div>
                <h2 className="text-lg font-bold bg-linear-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Case Copilot
                </h2>
                <span className="text-xs text-gray-500">Just-in-Time Intelligence</span>
             </div>
             <button 
                onClick={onClose} 
                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-full transition-colors"
             >
                <X size={20} />
             </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-64 space-y-4">
                <Loader className="animate-spin text-blue-600" size={32} />
                <p className="text-gray-500 text-sm animate-pulse">Scanning Regulations...</p>
              </div>
            ) : data ? (
              <>
                {/* 1. STATUS CARD */}
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-lg border-l-4 shadow-sm ${data.conflict_detected ? 'bg-red-50 border-red-500' : 'bg-green-50 border-green-500'}`}
                >
                  <div className="flex items-start">
                    {data.conflict_detected ? (
                      <AlertTriangle className="text-red-600 mt-0.5 mr-2 shrink-0" size={20} />
                    ) : (
                      <CheckCircle className="text-green-600 mt-0.5 mr-2 shrink-0" size={20} />
                    )}
                    <div>
                      <h3 className={`font-bold text-sm ${data.conflict_detected ? 'text-red-800' : 'text-green-800'}`}>
                        {data.conflict_detected ? "Compliance Conflict" : "Policy Verified"}
                      </h3>
                      <p className={`text-xs mt-1 leading-relaxed ${data.conflict_detected ? 'text-red-700' : 'text-green-700'}`}>
                        {data.conflict_reason || data.summary}
                      </p>
                    </div>
                  </div>
                </motion.div>

                {/* 2. SUMMARY (If conflict, show summary separately) */}
                {data.conflict_detected && (
                   <div className="bg-white p-3 border border-gray-100 rounded text-sm text-gray-600 leading-relaxed shadow-sm">
                     <span className="font-semibold text-gray-800">Rule Summary:</span> {data.summary}
                   </div>
                )}

                {/* 3. CITATIONS */}
                <div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                    References
                  </h3>
                  <div className="space-y-3">
                    {data.citations && data.citations.map((cit, idx) => (
                      <div 
                          key={idx} 
                          onClick={() => onCitationClick({ 
                            url: `http://localhost:8000/documents/${cit.doc_name || 'pilot_policy.pdf'}`, 
                            page: cit.page-1, 
                            text: cit.text
                          })}
                          className="group p-3 bg-white border border-gray-200 rounded-lg hover:border-blue-400 hover:shadow-md cursor-pointer transition-all duration-200"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center text-blue-600 text-sm font-semibold">
                              <FileText size={14} className="mr-1.5" />
                              Page {cit.page}
                              <SourceBadge type={cit.source_type} />
                            </div>
                            <span className="text-[10px] text-gray-400 group-hover:text-blue-500 transition-colors">
                              View ↗
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 italic line-clamp-2">"{cit.text}"</p>
                        </div>
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </div>

          {/* --- FEEDBACK LOOP FOOTER --- */}
          {data && !loading && (
            <div className="bg-gray-50 p-4 border-t border-gray-200">
              {feedbackStatus === 'success' ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center text-green-600 text-sm font-medium py-2"
                >
                  <CheckCircle size={16} className="inline mr-2" />
                  Thanks! Learning recorded.
                </motion.div>
              ) : (
                <>
                  <p className="text-xs text-center text-gray-400 mb-3">
                    Was this recommendation helpful?
                  </p>
                  <div className="flex justify-center space-x-4">
                    <button 
                      onClick={() => handleFeedback('positive')}
                      disabled={feedbackStatus === 'submitting'}
                      className="flex items-center px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all shadow-sm active:scale-95 disabled:opacity-50"
                    >
                      <ThumbsUp size={16} className="mr-2" /> Yes
                    </button>
                    <button 
                      onClick={() => handleFeedback('negative')}
                      disabled={feedbackStatus === 'submitting'}
                      className="flex items-center px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-all shadow-sm active:scale-95 disabled:opacity-50"
                    >
                      <ThumbsDown size={16} className="mr-2" /> No
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Helper component for Source Type
const SourceBadge = ({ type }) => {
  const styles = type === 'Internal SOP' 
    ? "bg-purple-100 text-purple-700 border-purple-200"
    : "bg-orange-100 text-orange-700 border-orange-200";
  
  return (
    <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border ${styles} ml-2`}>
      {type || "DOC"}
    </span>
  );
};