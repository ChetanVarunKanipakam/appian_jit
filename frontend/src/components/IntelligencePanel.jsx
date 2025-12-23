import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  FileText,
  CheckCircle,
  Loader,
  X,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';
import axios from 'axios';

export default function IntelligencePanel({
  isOpen,
  onClose,
  data,
  loading,
  onCitationClick
}) {
  const [feedbackStatus, setFeedbackStatus] = useState('idle'); // 'idle' | 'submitting' | 'success'

  const handleFeedback = async (type) => {
    setFeedbackStatus('submitting');
    try {
      await axios.post('http://localhost:8000/submit_feedback', {
        feedback_type: type,
        case_context: `Year: ${data?.contextYear || 'N/A'} | State: ${data?.state || 'N/A'}`,
        comment: type === 'negative' ? 'AI missed a nuance.' : 'Accurate retrieval.'
      });
      setTimeout(() => setFeedbackStatus('success'), 500);
    } catch (err) {
      console.error("Feedback error:", err);
      setFeedbackStatus('idle');
    }
  };

  useEffect(() => {
    if (loading) setFeedbackStatus('idle');
  }, [loading]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="fixed top-0 right-0 h-full w-96 z-50 bg-white border-l border-gray-200 shadow-xl flex flex-col"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Case Copilot</h2>
              <p className="text-xs text-gray-500">Regulatory intelligence summary</p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-500"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            {/* Loading */}
            {loading && (
              <div className="flex flex-col items-center justify-center h-56 text-gray-500">
                <Loader className="animate-spin mb-3" size={24} />
                <span className="text-sm">Analyzing policy rules…</span>
              </div>
            )}

            {/* Content */}
            {!loading && data && (
              <>
                {/* Status Card */}
                <div
                  className={`border rounded-md px-4 py-3 text-sm ${
                    data.conflict_detected
                      ? 'border-red-200 bg-red-50'
                      : 'border-green-200 bg-green-50'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {data.conflict_detected ? (
                      <AlertTriangle size={18} className="text-red-600 mt-0.5" />
                    ) : (
                      <CheckCircle size={18} className="text-green-600 mt-0.5" />
                    )}
                    <div>
                      <p className="font-medium text-gray-900">
                        {data.conflict_detected
                          ? 'Compliance conflict identified'
                          : 'No policy conflict detected'}
                      </p>
                      <p className="text-xs text-gray-700 mt-1 leading-relaxed">
                        {data.conflict_reason || data.summary}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Summary */}
                {data.conflict_detected && (
                  <div className="text-sm text-gray-700 leading-relaxed">
                    <span className="font-medium text-gray-900">Policy summary:</span>{' '}
                    {data.summary}
                  </div>
                )}

                {/* References */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                    Source references
                  </h3>
                  <ul className="space-y-2">
                    {data.citations?.map((cit, idx) => (
                      <li
                        key={idx}
                        onClick={() =>
                          onCitationClick({
                            url: `http://localhost:8000/documents/${cit.doc_name || 'pilot_policy.pdf'}`,
                            page: cit.page - 1,
                            text: cit.text
                          })
                        }
                        className="cursor-pointer border border-gray-200 rounded px-3 py-2 hover:bg-gray-50"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-blue-700 flex items-center">
                            <FileText size={13} className="mr-1.5" />
                            Page {cit.page}
                            <SourceBadge type={cit.source_type} />
                          </span>
                          <span className="text-[10px] text-gray-400">Open</span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1 line-clamp-2">“{cit.text}”</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>

          {/* Feedback Footer */}
          {data && !loading && (
            <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
              {feedbackStatus === 'success' ? (
                <div className="text-sm text-green-700 flex items-center justify-center">
                  <CheckCircle size={16} className="mr-2" />
                  Feedback recorded
                </div>
              ) : (
                <>
                  <p className="text-xs text-gray-500 text-center mb-3">
                    Was this analysis helpful?
                  </p>
                  <div className="flex justify-center gap-3">
                    <button
                      onClick={() => handleFeedback('positive')}
                      disabled={feedbackStatus === 'submitting'}
                      className="px-4 py-2 text-sm border border-gray-300 rounded bg-white hover:bg-gray-100 disabled:opacity-50"
                    >
                      <ThumbsUp size={14} className="inline mr-1" /> Yes
                    </button>
                    <button
                      onClick={() => handleFeedback('negative')}
                      disabled={feedbackStatus === 'submitting'}
                      className="px-4 py-2 text-sm border border-gray-300 rounded bg-white hover:bg-gray-100 disabled:opacity-50"
                    >
                      <ThumbsDown size={14} className="inline mr-1" /> No
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

const SourceBadge = ({ type }) => (
  <span className="ml-2 text-[10px] font-medium uppercase px-1.5 py-0.5 rounded border border-gray-300 text-gray-600">
    {type || 'DOC'}
  </span>
);
