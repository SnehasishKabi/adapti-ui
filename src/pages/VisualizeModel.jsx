import React, { useState, useEffect, useRef } from 'react';
import mermaid from 'mermaid';

function DiagramApp() {
  const [topic, setTopic] = useState('');
  const [mermaidCode, setMermaidCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [relatedImages, setRelatedImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const diagramRef = useRef(null);
  const svgRef = useRef('');

  // Initialize Mermaid with dark theme
  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'dark',
      securityLevel: 'strict',
      flowchart: {
        useMaxWidth: true,
        htmlLabels: false,
        curve: 'basis'
      }
    });
  }, []);

  // Render diagram when mermaidCode changes
  useEffect(() => {
    if (!mermaidCode || !diagramRef.current) return;

    const renderDiagram = async () => {
      try {
        diagramRef.current.innerHTML = '';
        const id = `mermaid-${Date.now()}`;
        const { svg } = await mermaid.render(id, mermaidCode);
        diagramRef.current.innerHTML = svg;
        svgRef.current = svg;
      } catch (err) {
        console.error('Mermaid render error:', err);
        setError('Failed to render diagram. Please try again.');
      }
    };

    renderDiagram();
  }, [mermaidCode]);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Please enter a topic');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    setMermaidCode('');
    setRelatedImages([]);

    try {
      // Call your FastAPI backend for diagram
      const response = await fetch('http://localhost:8000/api/diagram/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic: topic.trim(),
          layout: 'TD'
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate diagram');
      }

      setMermaidCode(data.mermaidCode);
      setSuccess('Diagram generated successfully!');
      setTimeout(() => setSuccess(''), 3000);

      // Fetch related images from Wikimedia Commons
      fetchWikimediaImages(topic.trim());
    } catch (err) {
      setError(err.message || 'Failed to connect to server. Make sure backend is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const fetchWikimediaImages = async (searchTopic) => {
    setLoadingImages(true);
    try {
      // Wikimedia Commons API search
      const searchUrl = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(searchTopic)}&srnamespace=6&srlimit=12&format=json&origin=*`;
      
      const searchResponse = await fetch(searchUrl);
      const searchData = await searchResponse.json();

      if (!searchData.query || !searchData.query.search) {
        setRelatedImages([]);
        return;
      }

      // Get image details for each result
      const imagePromises = searchData.query.search.slice(0, 8).map(async (item) => {
        const title = item.title;
        const infoUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=400&format=json&origin=*`;
        
        const infoResponse = await fetch(infoUrl);
        const infoData = await infoResponse.json();
        
        const pages = infoData.query.pages;
        const pageId = Object.keys(pages)[0];
        const imageInfo = pages[pageId].imageinfo?.[0];
        
        if (imageInfo && imageInfo.thumburl) {
          return {
            url: imageInfo.url,
            thumb: imageInfo.thumburl,
            title: title.replace('File:', ''),
            description: imageInfo.extmetadata?.ImageDescription?.value || '',
            license: imageInfo.extmetadata?.LicenseShortName?.value || 'Unknown'
          };
        }
        return null;
      });

      const images = (await Promise.all(imagePromises)).filter(img => img !== null);
      setRelatedImages(images);
    } catch (err) {
      console.error('Failed to fetch Wikimedia images:', err);
      // Don't show error to user, just fail silently for images
    } finally {
      setLoadingImages(false);
    }
  };

  const handleCopySvg = async () => {
    if (!svgRef.current) {
      setError('No diagram to copy');
      return;
    }
    try {
      await navigator.clipboard.writeText(svgRef.current);
      setSuccess('SVG copied to clipboard!');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      setError('Failed to copy SVG');
    }
  };

  const handleDownloadSvg = () => {
    if (!svgRef.current) {
      setError('No diagram to download');
      return;
    }
    const blob = new Blob([svgRef.current], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${topic.replace(/\s+/g, '_')}_diagram.svg`;
    link.click();
    URL.revokeObjectURL(url);
    setSuccess('SVG downloaded!');
    setTimeout(() => setSuccess(''), 2000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !loading) {
      handleGenerate();
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="text-center mb-8 pt-8">
          <h1 className="text-5xl font-bold text-white mb-3">
            Visual Learning Mode
          </h1>
          <p className="text-gray-400 text-lg">
            Transform any topic into an interactive flowchart
          </p>
        </header>

        {/* Search Box */}
        <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Enter Topic
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="e.g., Operating System, Machine Learning, Photosynthesis..."
                className="w-full px-5 py-4 text-lg bg-gray-900 border-2 border-gray-600 text-white placeholder-gray-500 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/50 transition-all"
                disabled={loading}
              />
            </div>
            <div className="sm:flex sm:items-end">
              <button
                onClick={handleGenerate}
                disabled={loading || !topic.trim()}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-lg font-semibold rounded-xl hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Generating...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <span>🚀</span>
                    Generate
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Status Messages */}
          {error && (
            <div className="mt-4 p-4 bg-red-900/50 border-l-4 border-red-500 rounded-lg">
              <div className="flex items-start">
                <span className="text-red-400 text-xl mr-3">❌</span>
                <div>
                  <p className="font-semibold text-red-300">Error</p>
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              </div>
            </div>
          )}

          {success && (
            <div className="mt-4 p-4 bg-green-900/50 border-l-4 border-green-500 rounded-lg">
              <div className="flex items-start">
                <span className="text-green-400 text-xl mr-3">✅</span>
                <p className="font-semibold text-green-300">{success}</p>
              </div>
            </div>
          )}
        </div>

        {/* Diagram Display */}
        {mermaidCode ? (
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-xl p-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  📊 {topic}
                </h2>
                <p className="text-gray-400 text-sm mt-1">Interactive Diagram</p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleCopySvg}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg font-medium text-sm"
                  title="Copy SVG code"
                >
                  📋 Copy SVG
                </button>
                <button
                  onClick={handleDownloadSvg}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-md hover:shadow-lg font-medium text-sm"
                  title="Download as SVG file"
                >
                  💾 Download SVG
                </button>
              </div>
            </div>

            {/* Diagram Container */}
            <div className="border-2 border-gray-700 rounded-xl p-6 bg-gray-900 overflow-auto">
              <div
                ref={diagramRef}
                className="flex items-center justify-center min-h-[400px]"
              />
            </div>
          </div>
        ) : !loading && (
          /* Empty State */
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-xl p-16 text-center">
            <div className="text-7xl mb-6">🎨</div>
            <h3 className="text-3xl font-bold text-white mb-3">
              Ready to Visualize?
            </h3>
            <p className="text-gray-400 text-lg max-w-md mx-auto">
              Enter any topic above and click Generate to create an interactive flowchart diagram
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm">
              <span className="bg-gray-700 text-gray-300 px-4 py-2 rounded-full">💡 Try: Operating System</span>
              <span className="bg-gray-700 text-gray-300 px-4 py-2 rounded-full">🧠 Try: Neural Networks</span>
              <span className="bg-gray-700 text-gray-300 px-4 py-2 rounded-full">🌱 Try: Photosynthesis</span>
            </div>
          </div>
        )}

        {/* Related Images Section */}
        {(mermaidCode && (loadingImages || relatedImages.length > 0)) && (
          <div className="mt-6 bg-gray-800 border border-gray-700 rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              🖼️ Related Images
              <span className="text-sm font-normal text-gray-400">(from Wikimedia Commons)</span>
            </h2>
            
            {loadingImages ? (
              <div className="flex items-center justify-center py-12">
                <svg className="animate-spin h-8 w-8 text-indigo-500" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span className="ml-3 text-gray-400">Loading images...</span>
              </div>
            ) : relatedImages.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {relatedImages.map((image, index) => (
                  <a
                    key={index}
                    href={image.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative bg-gray-900 rounded-lg overflow-hidden border border-gray-700 hover:border-indigo-500 transition-all hover:shadow-lg hover:shadow-indigo-500/20"
                  >
                    <div className="aspect-square overflow-hidden">
                      <img
                        src={image.thumb}
                        alt={image.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <p className="text-white text-xs font-medium line-clamp-2">{image.title}</p>
                        <p className="text-gray-400 text-xs mt-1">{image.license}</p>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <p>No images found for this topic</p>
              </div>
            )}
            
            {relatedImages.length > 0 && (
              <p className="text-xs text-gray-500 mt-4 text-center">
                Click on any image to view full size. All images are from Wikimedia Commons and are free to reuse.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default DiagramApp;