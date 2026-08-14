import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { 
  ChevronLeft, ChevronRight, ZoomIn, ZoomOut, 
  Download, ExternalLink, RefreshCw, BookOpen, AlertCircle, X
} from 'lucide-react';

// Set worker for pdfjs-dist using Vite local asset URL
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export function getValidPdfUrl(raw: any): string {
  if (!raw) return '';
  if (typeof raw === 'string') return raw;
  if (typeof raw === 'object') {
    if (typeof raw.default === 'string') return raw.default;
    if (typeof raw.url === 'string') return raw.url;
    if (typeof raw.href === 'string') return raw.href;
  }
  return String(raw || '');
}

interface PdfThumbnailProps {
  pdfUrl: any;
  title: string;
  fallbackCover?: string;
  className?: string;
}

export const PdfThumbnail: React.FC<PdfThumbnailProps> = ({ 
  pdfUrl, 
  title, 
  fallbackCover,
  className = "w-[125px] h-[175px]" 
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  const resolvedUrl = getValidPdfUrl(pdfUrl);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(false);

    const renderCover = async () => {
      try {
        if (!resolvedUrl) {
          throw new Error('PDF URL is empty');
        }
        const loadingTask = pdfjsLib.getDocument({ url: resolvedUrl });
        const pdf = await loadingTask.promise;
        if (!isMounted) return;

        const page = await pdf.getPage(1);
        if (!isMounted) return;

        const viewport = page.getViewport({ scale: 0.5 });
        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (!context) return;

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext: any = {
          canvasContext: context,
          viewport: viewport,
        };

        await page.render(renderContext).promise;
        if (isMounted) setLoading(false);
      } catch (err) {
        console.error('Error rendering PDF cover thumbnail:', err);
        if (isMounted) {
          setError(true);
          setLoading(false);
        }
      }
    };

    if (resolvedUrl) {
      renderCover();
    } else {
      setError(true);
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [resolvedUrl]);

  return (
    <div className={`relative flex items-center justify-center bg-slate-100 rounded-xl overflow-hidden shadow-xs border border-slate-200 group ${className}`}>
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 text-slate-400 gap-2 p-2 text-center">
          <RefreshCw className="w-5 h-5 animate-spin text-[#004e7c]" />
          <span className="text-[10px] font-bold text-slate-500">Memuat Cover...</span>
        </div>
      )}

      {error ? (
        fallbackCover ? (
          <img src={fallbackCover} alt={title} className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
        ) : (
          <div className="flex flex-col items-center justify-center p-3 text-center text-slate-400 gap-1">
            <BookOpen className="w-8 h-8 text-slate-300" />
            <span className="text-[10px] font-semibold">PDF Cover</span>
          </div>
        )
      ) : (
        <canvas 
          ref={canvasRef} 
          className={`w-full h-full object-cover transition-transform duration-300 ${loading ? 'opacity-0' : 'opacity-100 group-hover:scale-105'}`} 
        />
      )}
    </div>
  );
};

interface PdfPageItemProps {
  pdfDoc: pdfjsLib.PDFDocumentProxy;
  pageNumber: number;
  scale: number;
}

const PdfPageItem: React.FC<PdfPageItemProps> = ({ pdfDoc, pageNumber, scale }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    let renderTask: any = null;

    const renderPage = async () => {
      try {
        setLoading(true);
        setError(false);
        const page = await pdfDoc.getPage(pageNumber);
        if (!isMounted) return;

        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (!context) return;

        const outputScale = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined;

        renderTask = page.render({
          canvasContext: context,
          viewport: viewport,
          transform: transform
        });

        await renderTask.promise;
        if (isMounted) {
          setLoading(false);
        }
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException') {
          console.error(`Error rendering page ${pageNumber}:`, err);
          if (isMounted) {
            setError(true);
            setLoading(false);
          }
        }
      }
    };

    renderPage();

    return () => {
      isMounted = false;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch (_) {}
      }
    };
  }, [pdfDoc, pageNumber, scale]);

  return (
    <div 
      id={`pdf-page-${pageNumber}`}
      className="bg-white rounded-xl shadow-2xl border border-slate-700/80 overflow-hidden my-4 flex flex-col items-center transition-all duration-300 max-w-full"
    >
      <div className="w-full bg-slate-800/90 px-4 py-2 text-xs font-mono text-slate-300 flex items-center justify-between border-b border-slate-700 select-none">
        <span className="font-bold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-sky-400"></span>
          Halaman {pageNumber}
        </span>
        {loading && (
          <span className="text-sky-300 font-sans text-[11px] flex items-center gap-1.5">
            <RefreshCw className="w-3 h-3 animate-spin" /> Memuat...
          </span>
        )}
      </div>
      <div className="p-2 sm:p-5 flex items-center justify-center min-h-[250px] bg-slate-900/30 w-full overflow-x-auto">
        {loading && (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin text-sky-400" />
            <span className="text-xs font-medium">Memuat Halaman {pageNumber}...</span>
          </div>
        )}
        {error && (
          <div className="py-10 flex flex-col items-center justify-center gap-1 text-rose-400 text-xs font-semibold">
            <AlertCircle className="w-6 h-6" />
            <span>Gagal memuat halaman {pageNumber}</span>
          </div>
        )}
        <canvas 
          ref={canvasRef} 
          className={`block shadow-md max-w-full h-auto transition-opacity duration-300 ${loading || error ? 'hidden' : 'opacity-100'}`} 
        />
      </div>
    </div>
  );
};

interface InlinePdfReaderProps {
  pdfUrl: any;
  title: string;
  size?: string;
  onClose?: () => void;
  onDownload?: () => void;
}

export const InlinePdfReader: React.FC<InlinePdfReaderProps> = ({
  pdfUrl,
  title,
  size,
  onClose,
  onDownload
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [activePageNum, setActivePageNum] = useState<number>(1);
  const [numPages, setNumPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1.2);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [useIframeFallback, setUseIframeFallback] = useState<boolean>(false);

  const resolvedUrl = getValidPdfUrl(pdfUrl);

  // Load PDF document
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setErrorMsg(null);
    setPdfDoc(null);
    setActivePageNum(1);
    setUseIframeFallback(false);

    const loadPdf = async () => {
      try {
        if (!resolvedUrl) {
          throw new Error('PDF URL is empty');
        }
        const loadingTask = pdfjsLib.getDocument({ url: resolvedUrl });
        const pdf = await loadingTask.promise;
        if (!isMounted) return;

        setPdfDoc(pdf);
        setNumPages(pdf.numPages);
        setLoading(false);
      } catch (err: any) {
        console.error('Failed to load PDF document via pdfjsLib:', err);
        if (isMounted) {
          setUseIframeFallback(true);
          setLoading(false);
        }
      }
    };

    if (resolvedUrl) {
      loadPdf();
    } else {
      setErrorMsg('URL file PDF tidak ditemukan.');
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [resolvedUrl]);

  // Scroll observer to update current active page indicator as user scrolls down
  const handleScroll = () => {
    if (!scrollContainerRef.current || numPages === 0) return;
    const container = scrollContainerRef.current;
    const containerTop = container.scrollTop;

    for (let p = 1; p <= numPages; p++) {
      const el = document.getElementById(`pdf-page-${p}`);
      if (el) {
        const top = el.offsetTop - container.offsetTop;
        const height = el.offsetHeight;
        if (containerTop >= top - height / 2 && containerTop < top + height / 2) {
          setActivePageNum(p);
          break;
        }
      }
    }
  };

  const scrollToPage = (pNum: number) => {
    setActivePageNum(pNum);
    const targetEl = document.getElementById(`pdf-page-${pNum}`);
    if (targetEl && scrollContainerRef.current) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToTop = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleZoomIn = () => {
    setScale(prev => Math.min(2.5, prev + 0.2));
  };

  const handleZoomOut = () => {
    setScale(prev => Math.max(0.6, prev - 0.2));
  };

  return (
    <div className="bg-slate-900 rounded-3xl p-4 sm:p-6 text-white shadow-2xl border border-slate-700 animate-in fade-in slide-in-from-top-3 duration-300 space-y-4">
      {/* Reader Toolbar */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#004e7c] text-sky-200 rounded-xl border border-sky-400/20 shadow-xs">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h5 className="font-extrabold text-sm sm:text-base text-sky-300">
              {title}
            </h5>
            <p className="text-xs text-slate-400 font-medium">
              Dokumen Resmi Kelurahan Taroada {size ? `• ${size}` : ''}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-between lg:justify-end">
          {/* Zoom Controls */}
          {!useIframeFallback && numPages > 0 && (
            <div className="flex items-center gap-1 bg-slate-800 px-2 py-1.5 rounded-xl border border-slate-700 text-xs font-bold">
              <button
                onClick={handleZoomOut}
                disabled={scale <= 0.6}
                className="p-1 text-slate-300 hover:text-white disabled:opacity-30 rounded cursor-pointer transition-colors"
                title="Perkecil Tampilan"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-slate-300 font-mono text-[11px] px-1 min-w-[38px] text-center">
                {Math.round(scale * 100)}%
              </span>
              <button
                onClick={handleZoomIn}
                disabled={scale >= 2.5}
                className="p-1 text-slate-300 hover:text-white disabled:opacity-30 rounded cursor-pointer transition-colors"
                title="Perbesar Tampilan"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <a 
              href={resolvedUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-colors"
              title="Buka PDF di Tab Baru Browser"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tab Baru</span>
            </a>

            {onDownload && (
              <button
                onClick={onDownload}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#004e7c] hover:bg-[#003d61] text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                title="Unduh Berkas PDF"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh</span>
              </button>
            )}

            {onClose && (
              <button
                onClick={onClose}
                className="p-2 bg-rose-600/80 hover:bg-rose-600 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center justify-center"
                title="Tutup Pratinjau PDF"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reader Main Scrollable Viewport */}
      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="bg-slate-950 rounded-2xl border border-slate-800 p-2 sm:p-6 min-h-[500px] max-h-[78vh] overflow-y-auto overflow-x-auto relative shadow-inner flex flex-col items-center custom-scrollbar"
      >
        {loading && (
          <div className="py-28 flex flex-col items-center justify-center gap-3 text-slate-400">
            <RefreshCw className="w-9 h-9 animate-spin text-sky-400" />
            <p className="text-sm font-semibold text-slate-300">Memuat berkas PDF...</p>
            <p className="text-xs text-slate-500">Mempersiapkan seluruh halaman untuk dibaca</p>
          </div>
        )}

        {errorMsg && (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-rose-400 max-w-md text-center mx-auto">
            <AlertCircle className="w-10 h-10 text-rose-500" />
            <p className="text-sm font-bold text-slate-200">{errorMsg}</p>
            <a 
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold text-xs rounded-xl border border-slate-700 inline-flex items-center gap-2"
            >
              <ExternalLink className="w-4 h-4" />
              Buka File PDF Secara Langsung
            </a>
          </div>
        )}

        {!loading && !errorMsg && useIframeFallback && (
          <iframe 
            src={`${resolvedUrl}#toolbar=1&navpanes=1`} 
            className="w-full h-[700px] rounded-xl border-0 bg-white" 
            title={`PDF Reader ${title}`}
          />
        )}

        {/* Scrollable list of all pages */}
        {!loading && !errorMsg && !useIframeFallback && pdfDoc && numPages > 0 && (
          <div className="w-full max-w-4xl flex flex-col items-center space-y-4">
            {Array.from({ length: numPages }, (_, i) => i + 1).map((p) => (
              <PdfPageItem 
                key={p} 
                pdfDoc={pdfDoc} 
                pageNumber={p} 
                scale={scale} 
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer Navigation Bar */}
      {!loading && !errorMsg && !useIframeFallback && numPages > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 px-2 pt-1 border-t border-slate-800">
          <div className="flex items-center gap-2 font-medium text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>
              Menampilkan Halaman <strong className="text-sky-300 font-mono text-sm">{activePageNum}</strong> dari <strong className="text-white font-mono">{numPages}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollToPage(Math.max(1, activePageNum - 1))}
              disabled={activePageNum <= 1}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-lg font-bold transition-colors cursor-pointer flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Hal. Sebelum
            </button>
            <button
              onClick={() => scrollToPage(Math.min(numPages, activePageNum + 1))}
              disabled={activePageNum >= numPages}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-lg font-bold transition-colors cursor-pointer flex items-center gap-1"
            >
              Hal. Berikut <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={scrollToTop}
              className="px-3 py-1.5 bg-[#004e7c] hover:bg-[#003d61] text-sky-200 rounded-lg font-bold transition-colors cursor-pointer ml-1"
              title="Kembali ke Halaman Pertama (Atas)"
            >
              ↑ Ke Atas
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

