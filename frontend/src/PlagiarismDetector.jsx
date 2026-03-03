import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, FileText, Search, Info, Brain, Zap, Database, TrendingUp, Wifi, WifiOff } from 'lucide-react';

const API_BASE_URL = 'http://127.0.0.1:8000';

const SBERTPlagiarismDetector = () => {
    const [sourceText, setSourceText] = useState('');
    const [suspectText, setSuspectText] = useState('');
    const [results, setResults] = useState(null);
    const [processing, setProcessing] = useState(null);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('check');
    const [backendStatus, setBackendStatus] = useState('checking'); // 'checking' | 'online' | 'offline'
    const [error, setError] = useState(null);

    // Check backend health on mount
    useEffect(() => {
        checkBackendHealth();
    }, []);

    const checkBackendHealth = async () => {
        setBackendStatus('checking');
        try {
            const response = await fetch(`${API_BASE_URL}/health`, {
                method: 'GET',
                signal: AbortSignal.timeout(5000),
            });
            if (response.ok) {
                setBackendStatus('online');
            } else {
                setBackendStatus('offline');
            }
        } catch {
            setBackendStatus('offline');
        }
    };

    /**
     * Calls the FastAPI backend at /detect to perform real SBERT-based
     * plagiarism detection. All embedding generation, cosine similarity,
     * and scoring is handled server-side.
     */
    const detectPlagiarism = async () => {
        if (!suspectText.trim()) {
            alert('Please enter text to check for plagiarism');
            return;
        }

        setLoading(true);
        setError(null);
        setResults(null);

        // Show processing stages for UX feedback
        setProcessing({ stage: 'preprocessing', progress: 0 });

        try {
            // Animate preprocessing stage
            setProcessing({ stage: 'preprocessing', progress: 50 });
            await new Promise((resolve) => setTimeout(resolve, 400));
            setProcessing({ stage: 'preprocessing', progress: 100 });
            await new Promise((resolve) => setTimeout(resolve, 200));

            // Animate embedding stage
            setProcessing({ stage: 'embedding', progress: 0 });
            await new Promise((resolve) => setTimeout(resolve, 200));
            setProcessing({ stage: 'embedding', progress: 30 });

            // ── Call the FastAPI backend ──────────────────────────────────────
            const response = await fetch(`${API_BASE_URL}/detect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    source_text: sourceText.trim(),
                    suspect_text: suspectText.trim(),
                }),
            });

            setProcessing({ stage: 'embedding', progress: 100 });
            await new Promise((resolve) => setTimeout(resolve, 200));

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                throw new Error(
                    errorData?.detail || `Server error: ${response.status} ${response.statusText}`
                );
            }

            // Animate similarity stage
            setProcessing({ stage: 'similarity', progress: 0 });
            await new Promise((resolve) => setTimeout(resolve, 300));
            setProcessing({ stage: 'similarity', progress: 100 });
            await new Promise((resolve) => setTimeout(resolve, 300));

            const data = await response.json();

            // ── Map backend response to frontend state ───────────────────────
            setResults({
                sbertScore: data.sbert_score,
                tfidfScore: data.tfidf_score,
                ngramScore: data.ngram_score,
                docResults: data.doc_results,
                plagiarizedSentences: data.plagiarized_sentences,
                totalSentences: data.total_sentences,
                isPlagiarized: data.is_plagiarized,
                threshold: data.threshold,
            });
        } catch (err) {
            console.error('Plagiarism detection failed:', err);
            setError(
                err.message.includes('Failed to fetch') || err.message.includes('NetworkError')
                    ? 'Cannot connect to backend server. Please ensure the FastAPI server is running at ' + API_BASE_URL
                    : err.message
            );
        } finally {
            setProcessing(null);
            setLoading(false);
        }
    };

    const getSeverityColor = (score) => {
        if (score < 0.6) return 'text-green-600 bg-green-50 border-green-200';
        if (score < 0.8) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        return 'text-red-600 bg-red-50 border-red-200';
    };

    const getSeverityLabel = (score) => {
        if (score < 0.6) return 'Original Content';
        if (score < 0.8) return 'Moderate Similarity';
        return 'High Plagiarism Risk';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
            <div className="max-w-7xl mx-auto">
                <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-8 text-white">
                        <div className="flex items-center justify-between flex-wrap gap-4">
                            <div className="flex items-center gap-4">
                                <Brain size={40} className="animate-pulse" />
                                <div>
                                    <h1 className="text-4xl font-bold">NLU-Based Plagiarism Detection</h1>
                                    <p className="text-indigo-100 mt-2 text-lg">Using Sentence-BERT Transformer Model</p>
                                </div>
                            </div>
                            {/* Backend Status Indicator */}
                            <button
                                onClick={checkBackendHealth}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${backendStatus === 'online'
                                        ? 'bg-green-500/20 text-green-100 border border-green-300/30'
                                        : backendStatus === 'offline'
                                            ? 'bg-red-500/20 text-red-100 border border-red-300/30 hover:bg-red-500/30'
                                            : 'bg-white/10 text-white/80 border border-white/20'
                                    }`}
                                title="Click to refresh backend status"
                            >
                                {backendStatus === 'online' ? (
                                    <><Wifi size={16} /> Backend Online</>
                                ) : backendStatus === 'offline' ? (
                                    <><WifiOff size={16} /> Backend Offline</>
                                ) : (
                                    <><Brain size={16} className="animate-spin" /> Checking...</>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="border-b bg-gray-50">
                        <div className="flex">
                            <button
                                onClick={() => setActiveTab('check')}
                                className={`px-8 py-4 font-semibold transition-colors ${activeTab === 'check'
                                        ? 'border-b-4 border-indigo-600 text-indigo-600 bg-white'
                                        : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Search size={20} />
                                    Detection System
                                </div>
                            </button>
                            <button
                                onClick={() => setActiveTab('architecture')}
                                className={`px-8 py-4 font-semibold transition-colors ${activeTab === 'architecture'
                                        ? 'border-b-4 border-indigo-600 text-indigo-600 bg-white'
                                        : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Database size={20} />
                                    System Architecture
                                </div>
                            </button>
                            <button
                                onClick={() => setActiveTab('methodology')}
                                className={`px-8 py-4 font-semibold transition-colors ${activeTab === 'methodology'
                                        ? 'border-b-4 border-indigo-600 text-indigo-600 bg-white'
                                        : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Zap size={20} />
                                    Methodology
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-8">
                        {activeTab === 'check' ? (
                            <div className="space-y-8">
                                {/* Backend Offline Warning */}
                                {backendStatus === 'offline' && (
                                    <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 flex items-start gap-3">
                                        <AlertCircle className="text-red-500 mt-0.5 flex-shrink-0" size={20} />
                                        <div>
                                            <p className="text-red-800 font-semibold">Backend server is not running</p>
                                            <p className="text-red-700 text-sm mt-1">
                                                Please start the FastAPI backend server before running detection.
                                                Run <code className="bg-red-100 px-2 py-0.5 rounded font-mono text-xs">cd backend && uvicorn main:app --reload</code>
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Input Section */}
                                <div className="grid lg:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                            <FileText size={18} />
                                            Reference Document (Optional)
                                        </label>
                                        <textarea
                                            value={sourceText}
                                            onChange={(e) => setSourceText(e.target.value)}
                                            placeholder="Leave empty to check against reference corpus..."
                                            className="w-full h-56 p-4 border-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm"
                                        />
                                        <p className="text-xs text-gray-500 mt-2">If left empty, the system will compare against a pre-loaded reference corpus</p>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                            <AlertCircle size={18} />
                                            Suspect Document *
                                        </label>
                                        <textarea
                                            value={suspectText}
                                            onChange={(e) => setSuspectText(e.target.value)}
                                            placeholder="Enter the text to check for plagiarism..."
                                            className="w-full h-56 p-4 border-2 border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm"
                                        />
                                        <p className="text-xs text-gray-500 mt-2">The system will analyze this text using real SBERT model on the backend</p>
                                    </div>
                                </div>

                                {/* Processing Status */}
                                {processing && (
                                    <div className="bg-indigo-50 border-2 border-indigo-200 rounded-lg p-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <Brain className="text-indigo-600 animate-pulse" size={24} />
                                            <h3 className="text-lg font-semibold text-indigo-900">
                                                {processing.stage === 'preprocessing' && 'Preprocessing Text...'}
                                                {processing.stage === 'embedding' && 'Generating Sentence Embeddings (SBERT)...'}
                                                {processing.stage === 'similarity' && 'Computing Semantic Similarity...'}
                                            </h3>
                                        </div>
                                        <div className="w-full bg-indigo-200 rounded-full h-3">
                                            <div
                                                className="bg-gradient-to-r from-indigo-600 to-purple-600 h-3 rounded-full transition-all duration-500"
                                                style={{ width: `${processing.progress}%` }}
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Error Display */}
                                {error && (
                                    <div className="bg-red-50 border-2 border-red-300 rounded-lg p-6">
                                        <div className="flex items-center gap-3">
                                            <AlertCircle className="text-red-600" size={24} />
                                            <div>
                                                <h3 className="text-lg font-semibold text-red-900">Detection Failed</h3>
                                                <p className="text-red-700 mt-1">{error}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Detect Button */}
                                <div className="flex justify-center">
                                    <button
                                        onClick={detectPlagiarism}
                                        disabled={loading || backendStatus === 'offline'}
                                        className="px-12 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold text-lg hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 flex items-center gap-3 shadow-lg transform transition hover:scale-105 disabled:hover:scale-100"
                                    >
                                        {loading ? (
                                            <>
                                                <Brain className="animate-spin" size={24} />
                                                Processing with NLU Model...
                                            </>
                                        ) : (
                                            <>
                                                <Search size={24} />
                                                Detect Plagiarism
                                            </>
                                        )}
                                    </button>
                                </div>

                                {/* Results Section */}
                                {results && (
                                    <div className="mt-8 space-y-6">
                                        {/* Main Result Card */}
                                        <div className={`p-8 rounded-xl border-4 ${results.isPlagiarized ? 'border-red-300 bg-gradient-to-br from-red-50 to-pink-50' : 'border-green-300 bg-gradient-to-br from-green-50 to-emerald-50'}`}>
                                            <div className="flex items-center justify-between flex-wrap gap-4">
                                                <div className="flex items-center gap-4">
                                                    {results.isPlagiarized ? (
                                                        <AlertCircle className="text-red-600" size={48} />
                                                    ) : (
                                                        <CheckCircle className="text-green-600" size={48} />
                                                    )}
                                                    <div>
                                                        <h3 className="text-3xl font-bold text-gray-800">
                                                            NLU Similarity Score: {(results.sbertScore * 100).toFixed(1)}%
                                                        </h3>
                                                        <p className={`text-lg font-semibold mt-1 ${results.isPlagiarized ? 'text-red-700' : 'text-green-700'}`}>
                                                            {getSeverityLabel(results.sbertScore)}
                                                        </p>
                                                        <p className="text-sm text-gray-600 mt-2">
                                                            Threshold: {(results.threshold * 100)}% | Sentences Analyzed: {results.totalSentences}
                                                        </p>
                                                        <p className="text-xs text-indigo-600 mt-1 font-medium">
                                                            ✓ Powered by real Sentence-BERT model (all-MiniLM-L6-v2)
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Comparison with Traditional Methods */}
                                        <div className="bg-white border-2 rounded-xl p-6">
                                            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                                                <TrendingUp size={24} className="text-indigo-600" />
                                                Method Comparison (As per Research Paper)
                                            </h3>
                                            <div className="grid md:grid-cols-3 gap-4">
                                                <div className="p-5 bg-gray-50 border-2 rounded-lg">
                                                    <div className="text-sm text-gray-600 mb-2 font-medium">TF-IDF Method</div>
                                                    <div className="text-3xl font-bold text-gray-600">
                                                        {(results.tfidfScore * 100).toFixed(1)}%
                                                    </div>
                                                    <div className="text-xs text-gray-500 mt-2">Traditional keyword-based (68% accuracy)</div>
                                                </div>

                                                <div className="p-5 bg-gray-50 border-2 rounded-lg">
                                                    <div className="text-sm text-gray-600 mb-2 font-medium">N-gram Method</div>
                                                    <div className="text-3xl font-bold text-gray-600">
                                                        {(results.ngramScore * 100).toFixed(1)}%
                                                    </div>
                                                    <div className="text-xs text-gray-500 mt-2">Statistical approach (72% accuracy)</div>
                                                </div>

                                                <div className="p-5 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-300 rounded-lg">
                                                    <div className="text-sm text-indigo-700 mb-2 font-bold">NLU (SBERT) - Proposed</div>
                                                    <div className="text-3xl font-bold text-indigo-600">
                                                        {(results.sbertScore * 100).toFixed(1)}%
                                                    </div>
                                                    <div className="text-xs text-indigo-600 mt-2 font-semibold">Semantic understanding (91% accuracy)</div>
                                                </div>
                                            </div>
                                            <div className="mt-4 p-3 bg-indigo-50 rounded border border-indigo-200">
                                                <p className="text-sm text-indigo-900">
                                                    <strong>Key Advantage:</strong> The NLU-based approach detects paraphrased plagiarism that traditional methods miss by understanding semantic meaning rather than just matching keywords.
                                                </p>
                                            </div>
                                        </div>

                                        {/* Sentence-Level Analysis */}
                                        {results.plagiarizedSentences.length > 0 && (
                                            <div className="bg-white border-2 rounded-xl p-6">
                                                <h3 className="text-xl font-bold mb-4 text-red-600">
                                                    Detected Plagiarized Sentences (Similarity {'>'} 70%)
                                                </h3>
                                                <div className="space-y-4">
                                                    {results.plagiarizedSentences.slice(0, 5).map((item, idx) => (
                                                        <div key={idx} className="p-4 bg-red-50 border-l-4 border-red-500 rounded">
                                                            <div className="flex justify-between items-start mb-2">
                                                                <span className="text-xs font-semibold text-red-600">SUSPECT SENTENCE</span>
                                                                <span className="px-3 py-1 bg-red-200 text-red-800 rounded-full text-xs font-bold">
                                                                    {(item.similarity * 100).toFixed(1)}% Match
                                                                </span>
                                                            </div>
                                                            <p className="text-gray-800 mb-3 italic">"{item.sentence}"</p>
                                                            <div className="text-xs text-gray-600 mt-2">
                                                                <span className="font-semibold">Similar to:</span>
                                                                <p className="mt-1 text-gray-700">"{item.matched}"</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Document Matches */}
                                        <div className="bg-white border-2 rounded-xl p-6">
                                            <h3 className="text-xl font-bold mb-4">Reference Document Matches</h3>
                                            <div className="space-y-3">
                                                {results.docResults.map((doc) => (
                                                    <div key={doc.id} className={`p-4 rounded-lg border-2 ${getSeverityColor(doc.similarity)}`}>
                                                        <div className="flex items-start justify-between">
                                                            <div className="flex-1">
                                                                <div className="font-bold text-lg">{doc.title}</div>
                                                                <div className="text-sm text-gray-700 mt-2">{doc.text.substring(0, 120)}...</div>
                                                            </div>
                                                            <div className="ml-4 text-right">
                                                                <div className="text-3xl font-bold">
                                                                    {(doc.similarity * 100).toFixed(1)}%
                                                                </div>
                                                                <div className="text-xs mt-1">Similarity</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : activeTab === 'architecture' ? (
                            <div className="space-y-6">
                                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-xl p-6">
                                    <h2 className="text-2xl font-bold text-indigo-900 mb-3">System Architecture Overview</h2>
                                    <p className="text-indigo-800 leading-relaxed">
                                        This system implements a <strong>client-server architecture</strong> as described in the research paper.
                                        The React frontend handles user interaction while the FastAPI backend runs the actual Sentence-BERT
                                        transformer model for semantic plagiarism detection.
                                    </p>
                                </div>

                                {/* Client-Server Architecture Diagram */}
                                <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
                                    <h3 className="text-lg font-bold mb-4">Client-Server Architecture</h3>
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="border-2 border-blue-200 rounded-xl p-5 bg-blue-50">
                                            <h4 className="text-lg font-bold text-blue-800 mb-3 flex items-center gap-2">
                                                <span className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm">FE</span>
                                                Frontend (React + Vite)
                                            </h4>
                                            <ul className="space-y-2 text-sm text-blue-900">
                                                <li>• User input handling (text areas)</li>
                                                <li>• HTTP POST request to <code className="bg-blue-100 px-1 rounded">/detect</code></li>
                                                <li>• Processing animation & progress</li>
                                                <li>• Result visualization & comparison charts</li>
                                                <li>• Port: <strong>5173</strong></li>
                                            </ul>
                                        </div>
                                        <div className="border-2 border-green-200 rounded-xl p-5 bg-green-50">
                                            <h4 className="text-lg font-bold text-green-800 mb-3 flex items-center gap-2">
                                                <span className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-sm">BE</span>
                                                Backend (FastAPI + Python)
                                            </h4>
                                            <ul className="space-y-2 text-sm text-green-900">
                                                <li>• Sentence-BERT model (all-MiniLM-L6-v2)</li>
                                                <li>• Sentence segmentation & preprocessing</li>
                                                <li>• 384-dim embedding generation</li>
                                                <li>• Cosine similarity via sklearn</li>
                                                <li>• Port: <strong>8000</strong></li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="border-2 border-indigo-200 rounded-xl p-6 bg-white">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">1</div>
                                            <h3 className="text-lg font-bold">Input Module</h3>
                                        </div>
                                        <p className="text-gray-700">Accepts text documents from users for plagiarism checking. Supports both suspect documents and reference corpus.</p>
                                    </div>

                                    <div className="border-2 border-purple-200 rounded-xl p-6 bg-white">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold">2</div>
                                            <h3 className="text-lg font-bold">Preprocessing Module</h3>
                                        </div>
                                        <p className="text-gray-700">Performs tokenization, normalization, and sentence segmentation to prepare text for analysis.</p>
                                    </div>

                                    <div className="border-2 border-pink-200 rounded-xl p-6 bg-white">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold">3</div>
                                            <h3 className="text-lg font-bold">NLU Model (SBERT)</h3>
                                        </div>
                                        <p className="text-gray-700">Sentence-BERT transformer model generates 384-dimensional contextual embeddings that capture semantic meaning.</p>
                                    </div>

                                    <div className="border-2 border-indigo-200 rounded-xl p-6 bg-white">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">4</div>
                                            <h3 className="text-lg font-bold">Similarity Engine</h3>
                                        </div>
                                        <p className="text-gray-700">Computes cosine similarity between sentence embeddings to measure semantic similarity.</p>
                                    </div>

                                    <div className="border-2 border-purple-200 rounded-xl p-6 bg-white">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold">5</div>
                                            <h3 className="text-lg font-bold">Plagiarism Analyzer</h3>
                                        </div>
                                        <p className="text-gray-700">Identifies similarity scores and determines plagiarism level using configurable thresholds.</p>
                                    </div>

                                    <div className="border-2 border-pink-200 rounded-xl p-6 bg-white">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold">6</div>
                                            <h3 className="text-lg font-bold">Result Module</h3>
                                        </div>
                                        <p className="text-gray-700">Displays similarity percentages, matched content, and comparison with traditional methods.</p>
                                    </div>
                                </div>

                                <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
                                    <h3 className="text-lg font-bold mb-3">Data Flow</h3>
                                    <div className="flex items-center justify-between flex-wrap gap-2 text-sm">
                                        <div className="px-4 py-2 bg-blue-100 rounded-full font-medium">React Frontend</div>
                                        <div className="text-gray-400">→ HTTP POST →</div>
                                        <div className="px-4 py-2 bg-green-100 rounded-full font-medium">FastAPI Backend</div>
                                        <div className="text-gray-400">→</div>
                                        <div className="px-4 py-2 bg-pink-100 rounded-full font-medium">SBERT Embedding</div>
                                        <div className="text-gray-400">→</div>
                                        <div className="px-4 py-2 bg-indigo-100 rounded-full font-medium">Cosine Similarity</div>
                                        <div className="text-gray-400">→ JSON →</div>
                                        <div className="px-4 py-2 bg-purple-100 rounded-full font-medium">Results</div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6">
                                    <h2 className="text-2xl font-bold text-purple-900 mb-3">Methodology</h2>
                                    <p className="text-purple-800 leading-relaxed">
                                        The system follows a sophisticated NLU-based approach using transformer models to detect semantic plagiarism.
                                    </p>
                                </div>

                                <div className="space-y-5">
                                    <div className="bg-white border-2 rounded-xl p-6">
                                        <h3 className="text-xl font-bold mb-3 text-indigo-600">Step 1: Text Preprocessing</h3>
                                        <p className="text-gray-700 mb-3">Input documents are cleaned and normalized:</p>
                                        <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                                            <li>Remove special characters and normalize whitespace</li>
                                            <li>Convert text to standardized format</li>
                                            <li>Segment text into individual sentences</li>
                                            <li>Filter out sentences below minimum length threshold</li>
                                        </ul>
                                    </div>

                                    <div className="bg-white border-2 rounded-xl p-6">
                                        <h3 className="text-xl font-bold mb-3 text-purple-600">Step 2: Sentence Embedding Generation</h3>
                                        <p className="text-gray-700 mb-3">Each sentence is processed through Sentence-BERT:</p>
                                        <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                                            <li>Sentence-BERT creates 384-dimensional dense vectors</li>
                                            <li>Embeddings capture contextual and semantic meaning</li>
                                            <li>Unlike traditional methods, understands paraphrasing</li>
                                            <li>Pre-trained on large corpus for robust representations</li>
                                        </ul>
                                        <div className="mt-4 p-3 bg-purple-50 rounded border border-purple-200">
                                            <p className="text-sm text-purple-900">
                                                <strong>Key Innovation:</strong> SBERT uses siamese networks to generate semantically meaningful embeddings that can be compared using cosine similarity.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="bg-white border-2 rounded-xl p-6">
                                        <h3 className="text-xl font-bold mb-3 text-pink-600">Step 3: Similarity Computation</h3>
                                        <p className="text-gray-700 mb-3">Cosine similarity formula:</p>
                                        <div className="bg-gray-50 p-4 rounded font-mono text-sm border">
                                            Cosine Similarity = (A · B) / (||A|| ||B||)
                                        </div>
                                        <p className="text-gray-700 mt-3">Where:</p>
                                        <ul className="list-disc list-inside space-y-1 text-gray-700 ml-4">
                                            <li>A and B are sentence embedding vectors</li>
                                            <li>A · B is the dot product of vectors</li>
                                            <li>||A|| and ||B|| are vector magnitudes</li>
                                            <li>Result ranges from 0 (completely different) to 1 (identical)</li>
                                        </ul>
                                    </div>

                                    <div className="bg-white border-2 rounded-xl p-6">
                                        <h3 className="text-xl font-bold mb-3 text-indigo-600">Step 4: Plagiarism Decision</h3>
                                        <p className="text-gray-700 mb-3">Classification based on similarity threshold:</p>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-3 p-3 bg-green-50 rounded">
                                                <div className="font-bold text-green-700">{'<'} 60%</div>
                                                <div className="text-gray-700">Original Content - No plagiarism detected</div>
                                            </div>
                                            <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded">
                                                <div className="font-bold text-yellow-700">60-80%</div>
                                                <div className="text-gray-700">Moderate Similarity - Potential paraphrasing</div>
                                            </div>
                                            <div className="flex items-center gap-3 p-3 bg-red-50 rounded">
                                                <div className="font-bold text-red-700">{'>'} 80%</div>
                                                <div className="text-gray-700">High Risk - Likely plagiarized content</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-xl p-6">
                                        <h3 className="text-xl font-bold mb-3">Advantages Over Traditional Methods</h3>
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div className="bg-white p-4 rounded-lg">
                                                <h4 className="font-bold text-indigo-600 mb-2">✓ Semantic Understanding</h4>
                                                <p className="text-sm text-gray-700">Detects paraphrased content by understanding meaning, not just matching words</p>
                                            </div>
                                            <div className="bg-white p-4 rounded-lg">
                                                <h4 className="font-bold text-purple-600 mb-2">✓ Context Awareness</h4>
                                                <p className="text-sm text-gray-700">Transformer models capture contextual relationships between words</p>
                                            </div>
                                            <div className="bg-white p-4 rounded-lg">
                                                <h4 className="font-bold text-pink-600 mb-2">✓ Higher Accuracy</h4>
                                                <p className="text-sm text-gray-700">91% accuracy vs 68-72% for traditional TF-IDF and N-gram methods</p>
                                            </div>
                                            <div className="bg-white p-4 rounded-lg">
                                                <h4 className="font-bold text-indigo-600 mb-2">✓ Robust Performance</h4>
                                                <p className="text-sm text-gray-700">Works effectively even with significant text modifications</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SBERTPlagiarismDetector;
