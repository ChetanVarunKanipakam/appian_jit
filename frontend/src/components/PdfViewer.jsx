import React, { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { X, ChevronLeft, ChevronRight, Loader, ExternalLink, AlertTriangle } from 'lucide-react';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Fix worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function PdfViewer({ url, initialPage, onClose, highlightText }) {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(initialPage || 1);
  const [isPageRendered, setIsPageRendered] = useState(false);

  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages);
    setPageNumber(initialPage || 1);
  }
  useEffect(() => {
    if (!isPageRendered || !highlightText) return;

    const timer = setTimeout(() => {
      try {
        // Clean up previous highlights first
        const allSpans = document.querySelectorAll('.react-pdf__Page__textContent span');
        allSpans.forEach(span => {
          span.style.backgroundColor = '';
          span.style.borderBottom = '';
        });

        // -----------------------------------
        // 1. PREPARE THE SEARCH TERMS
        // -----------------------------------
        const normalize = (str) => str.toLowerCase().replace(/\s+/g, ' ').trim();
        
        const targetPhrase = normalize(highlightText);
        // Create a list of significant keywords (longer than 3 chars)
        const keywords = targetPhrase.split(' ').filter(word => word.length > 3);

        if (!targetPhrase) return;

        let firstMatchFound = false;

        // -----------------------------------
        // 2. ITERATE OVER TEXT SPANS
        // -----------------------------------
        allSpans.forEach(span => {
          const spanText = normalize(span.innerText);

          if (!spanText) return;

          let matchQuality = 0; // 0 = None, 1 = Weak, 2 = Strong, 3 = Exact

          // --- TIER 1: EXACT PHRASE MATCH (The Gold Standard) ---
          // Checks if the span contains the full quoted text (or vice versa)
          if (spanText.includes(targetPhrase) || targetPhrase.includes(spanText)) {
            matchQuality = 3; 
          }

          // --- TIER 2: HIGH KEYWORD DENSITY (The "PDF Formatting" Fix) ---
          // PDFs often break sentences into weird chunks. 
          // We check if this span contains a significant chunk of our keywords.
          else {
            const foundKeywords = keywords.filter(word => spanText.includes(word));
            const matchRatio = foundKeywords.length / keywords.length;
            
            // If this span contains >50% of the significant words from the citation
            if (foundKeywords.length >= 2 && matchRatio > 0.5) {
              matchQuality = 2;
            }
            // Special Case: Specific Numbers/Percentages (e.g., "18%")
            else if (/\d+%/.test(targetPhrase) && spanText.includes(targetPhrase.match(/\d+%/)[0])) {
              matchQuality = 2;
            }
          }

          // -----------------------------------
          // 3. APPLY STYLES BASED ON QUALITY
          // -----------------------------------
          if (matchQuality >= 2) {
            // NEON HIGHLIGHT STYLE (High Visibility)
            span.style.backgroundColor = 'rgba(255, 255, 0, 0.4)'; // Yellow highlight
            span.style.borderBottom = '2px solid #ef4444';       // Red underline (Compliance Alert)
            span.style.borderRadius = '2px';
            span.style.transition = 'background 0.3s ease';

            // SCROLL TO FIRST STRONG MATCH
            if (!firstMatchFound) {
              span.scrollIntoView({ behavior: 'smooth', block: 'center' });
              firstMatchFound = true;
              
              // "Pulse" animation to catch attention
              span.style.backgroundColor = 'rgba(255, 255, 0, 1)';
              setTimeout(() => {
                  span.style.backgroundColor = 'rgba(255, 255, 0, 0.4)';
              }, 800);
            }
          }
        });

      } catch (err) {
        console.error('Smart highlight error:', err);
      }
    }, 300); // Slight delay to ensure DOM is ready

    return () => clearTimeout(timer);
  }, [pageNumber, highlightText, isPageRendered]);
  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
       
       {/* CSS FOR ANIMATION AND VISIBILITY */}
       <style>{`
        /* 1. Make Text Layer Interactable but Invisible */
        .react-pdf__Page__textContent {
            opacity: 1 !important;
            pointer-events: none;
        }
        .react-pdf__Page__textContent span {
            color: transparent; /* Hide real text */
            pointer-events: auto; /* Allow hovering the highlight */
            opacity: 1 !important;
            transition: all 0.2s ease;
        }
        
        /* 2. The Pulse Animation */
        @keyframes highlightPulse {
            0% { transform: scale(1); background-color: rgba(255, 230, 0, 0.6); }
            50% { transform: scale(1.05); background-color: rgba(255, 230, 0, 0.8); }
            100% { transform: scale(1); background-color: rgba(255, 230, 0, 0.6); }
        }
        .citation-pulse {
            animation: highlightPulse 2s infinite;
            z-index: 50; /* Bring to front */
        }
     `}</style>
     
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-1.5 rounded">
              <ExternalLink size={18} />
            </div>
            <div>
              <h2 className="font-semibold text-sm md:text-base">Source Verification</h2>
              <p className="text-xs text-slate-400">
                {highlightText ? "Auto-scrolling to key clauses..." : "Verifying immutable record"}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* PDF Canvas Area */}
        <div className="flex-1 bg-slate-100 overflow-auto flex justify-center p-4 relative">
          <Document
            file={url}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={(error) => console.error("PDF Error:", error)}
            loading={
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 z-10">
                <Loader className="animate-spin text-blue-600 mb-3" size={32} />
                <span className="text-slate-500 font-medium text-sm">Retrieving Original Document...</span>
              </div>
            }
            error={
              <div className="flex flex-col items-center justify-center h-full text-red-500 p-4 text-center">
                <AlertTriangle size={32} className="mb-2" />
                <p>Failed to load document.</p>
                <p className="text-xs text-gray-500 mt-2">Check backend connection.</p>
              </div>
            }
          >
            <Page 
              pageNumber={pageNumber} 
              scale={1.2} 
              className="shadow-lg mb-4"
              renderTextLayer={true}       
              renderAnnotationLayer={false}
              onRenderSuccess={() => setIsPageRendered(true)} 
              onLoadSuccess={() => setIsPageRendered(false)}
              width={600}
            />
          </Document>
        </div>

        {/* Footer */}
        <div className="bg-white border-t p-4 flex justify-between items-center px-8">
          <div className="text-sm text-gray-500 font-medium">
             Page <span className="text-black font-bold">{pageNumber}</span> of {numPages || '--'}
          </div>
          
          <div className="flex space-x-4">
            <button 
              disabled={pageNumber <= 1}
              onClick={() => { setIsPageRendered(false); setPageNumber(p => p - 1); }}
              className="flex items-center px-4 py-2 text-sm font-medium border rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              <ChevronLeft size={16} className="mr-2" /> Prev
            </button>
            <button 
              disabled={pageNumber >= numPages}
              onClick={() => { setIsPageRendered(false); setPageNumber(p => p + 1); }}
              className="flex items-center px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 shadow-sm transition-colors"
            >
              Next <ChevronRight size={16} className="ml-2" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}