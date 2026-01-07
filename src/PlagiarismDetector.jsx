import React, { useState } from 'react';
import { AlertCircle, CheckCircle, FileText, Search, Info } from 'lucide-react';

const PlagiarismDetector = () => {
  const [sourceText, setSourceText] = useState('');
  const [suspectText, setSuspectText] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('check');

  // Sample reference documents for demonstration
  const sampleDocs = [
    {
      id: 1,
      title: "Introduction to Machine Learning",
      text: "Machine learning is a subset of artificial intelligence that enables computers to learn from data without being explicitly programmed. It uses algorithms to identify patterns and make predictions based on historical data."
    },
    {
      id: 2,
      title: "Deep Learning Fundamentals",
      text: "Deep learning is an advanced machine learning technique that uses neural networks with multiple layers. These networks can automatically learn hierarchical representations of data, making them powerful for tasks like image recognition and natural language processing."
    },
    {
      id: 3,
      title: "Natural Language Processing Overview",
      text: "Natural language processing is a field of artificial intelligence focused on enabling computers to understand, interpret, and generate human language. NLP techniques are used in applications such as machine translation, sentiment analysis, and chatbots."
    }
  ];

  // Tokenization
  const tokenize = (text) => {
    return text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2);
  };

  // N-gram generation
  const generateNGrams = (tokens, n) => {
    const ngrams = [];
    for (let i = 0; i <= tokens.length - n; i++) {
      ngrams.push(tokens.slice(i, i + n).join(' '));
    }
    return ngrams;
  };

  // Cosine similarity calculation
  const cosineSimilarity = (text1, text2) => {
    const tokens1 = tokenize(text1);
    const tokens2 = tokenize(text2);
    
    const allTokens = [...new Set([...tokens1, ...tokens2])];
    const vector1 = allTokens.map(token => tokens1.filter(t => t === token).length);
    const vector2 = allTokens.map(token => tokens2.filter(t => t === token).length);
    
    const dotProduct = vector1.reduce((sum, val, i) => sum + val * vector2[i], 0);
    const magnitude1 = Math.sqrt(vector1.reduce((sum, val) => sum + val * val, 0));
    const magnitude2 = Math.sqrt(vector2.reduce((sum, val) => sum + val * val, 0));
    
    return magnitude1 && magnitude2 ? dotProduct / (magnitude1 * magnitude2) : 0;
  };

  // Jaccard similarity
  const jaccardSimilarity = (text1, text2) => {
    const set1 = new Set(tokenize(text1));
    const set2 = new Set(tokenize(text2));
    
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);
    
    return union.size > 0 ? intersection.size / union.size : 0;
  };

  // Longest Common Subsequence
  const lcsLength = (text1, text2) => {
    const tokens1 = tokenize(text1);
    const tokens2 = tokenize(text2);
    const m = tokens1.length;
    const n = tokens2.length;
    const dp = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));
    
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (tokens1[i - 1] === tokens2[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
    }
    
    const maxLen = Math.max(m, n);
    return maxLen > 0 ? dp[m][n] / maxLen : 0;
  };

  // Semantic fingerprinting using n-grams
  const semanticFingerprint = (text1, text2) => {
    const ngrams1 = new Set(generateNGrams(tokenize(text1), 3));
    const ngrams2 = new Set(generateNGrams(tokenize(text2), 3));
    
    const intersection = new Set([...ngrams1].filter(x => ngrams2.has(x)));
    const union = new Set([...ngrams1, ...ngrams2]);
    
    return union.size > 0 ? intersection.size / union.size : 0;
  };

  const detectPlagiarism = () => {
    if (!suspectText.trim()) {
      alert('Please enter text to check for plagiarism');
      return;
    }

    setLoading(true);
    
    // Simulate processing time
    setTimeout(() => {
      const sourceToCheck = sourceText.trim() || sampleDocs.map(doc => doc.text).join(' ');
      
      // Calculate different similarity metrics
      const cosine = cosineSimilarity(suspectText, sourceToCheck);
      const jaccard = jaccardSimilarity(suspectText, sourceToCheck);
      const lcs = lcsLength(suspectText, sourceToCheck);
      const semantic = semanticFingerprint(suspectText, sourceToCheck);
      
      // Weighted average for overall score
      const overallScore = (cosine * 0.3 + jaccard * 0.2 + lcs * 0.25 + semantic * 0.25);
      
      // Check against individual documents
      const docResults = sampleDocs.map(doc => ({
        ...doc,
        similarity: cosineSimilarity(suspectText, doc.text)
      })).sort((a, b) => b.similarity - a.similarity);
      
      setResults({
        overallScore,
        cosine,
        jaccard,
        lcs,
        semantic,
        docResults,
        isPlagiarized: overallScore > 0.3
      });
      
      setLoading(false);
    }, 1500);
  };

  const getSeverityColor = (score) => {
    if (score < 0.3) return 'text-green-600 bg-green-50';
    if (score < 0.6) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getSeverityLabel = (score) => {
    if (score < 0.3) return 'Low Risk';
    if (score < 0.6) return 'Moderate Risk';
    return 'High Risk';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
            <div className="flex items-center gap-3">
              <FileText size={32} />
              <div>
                <h1 className="text-3xl font-bold">NLU Plagiarism Detection System</h1>
                <p className="text-blue-100 mt-1">Advanced Natural Language Understanding Techniques</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b">
            <div className="flex">
              <button
                onClick={() => setActiveTab('check')}
                className={`px-6 py-3 font-medium ${
                  activeTab === 'check'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Plagiarism Check
              </button>
              <button
                onClick={() => setActiveTab('about')}
                className={`px-6 py-3 font-medium ${
                  activeTab === 'about'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                About Techniques
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === 'check' ? (
              <div className="space-y-6">
                {/* Input Section */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Source/Reference Text (Optional)
                    </label>
                    <textarea
                      value={sourceText}
                      onChange={(e) => setSourceText(e.target.value)}
                      placeholder="Leave empty to check against sample database..."
                      className="w-full h-48 p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Text to Check for Plagiarism *
                    </label>
                    <textarea
                      value={suspectText}
                      onChange={(e) => setSuspectText(e.target.value)}
                      placeholder="Enter the text you want to check..."
                      className="w-full h-48 p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Check Button */}
                <div className="flex justify-center">
                  <button
                    onClick={detectPlagiarism}
                    disabled={loading}
                    className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 flex items-center gap-2"
                  >
                    {loading ? (
                      <>Processing...</>
                    ) : (
                      <>
                        <Search size={20} />
                        Detect Plagiarism
                      </>
                    )}
                  </button>
                </div>

                {/* Results Section */}
                {results && (
                  <div className="mt-8 space-y-6">
                    {/* Overall Score */}
                    <div className={`p-6 rounded-lg border-2 ${results.isPlagiarized ? 'border-red-300 bg-red-50' : 'border-green-300 bg-green-50'}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {results.isPlagiarized ? (
                            <AlertCircle className="text-red-600" size={32} />
                          ) : (
                            <CheckCircle className="text-green-600" size={32} />
                          )}
                          <div>
                            <h3 className="text-xl font-bold">
                              Overall Plagiarism Score: {(results.overallScore * 100).toFixed(1)}%
                            </h3>
                            <p className={`text-sm font-medium ${results.isPlagiarized ? 'text-red-600' : 'text-green-600'}`}>
                              {getSeverityLabel(results.overallScore)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Detailed Metrics */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="p-4 bg-white border rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Cosine Similarity</div>
                        <div className="text-2xl font-bold text-blue-600">
                          {(results.cosine * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Vector space model</div>
                      </div>
                      
                      <div className="p-4 bg-white border rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Jaccard Index</div>
                        <div className="text-2xl font-bold text-green-600">
                          {(results.jaccard * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Token overlap</div>
                      </div>
                      
                      <div className="p-4 bg-white border rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">LCS Ratio</div>
                        <div className="text-2xl font-bold text-purple-600">
                          {(results.lcs * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Sequence matching</div>
                      </div>
                      
                      <div className="p-4 bg-white border rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Semantic Fingerprint</div>
                        <div className="text-2xl font-bold text-orange-600">
                          {(results.semantic * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-gray-500 mt-1">N-gram analysis</div>
                      </div>
                    </div>

                    {/* Document Matches */}
                    <div className="bg-white border rounded-lg p-6">
                      <h3 className="text-lg font-bold mb-4">Top Matching Documents</h3>
                      <div className="space-y-3">
                        {results.docResults.slice(0, 3).map((doc, idx) => (
                          <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                            <div className="flex-1">
                              <div className="font-medium">{doc.title}</div>
                              <div className="text-sm text-gray-600 mt-1 truncate">{doc.text.substring(0, 100)}...</div>
                            </div>
                            <div className={`ml-4 px-3 py-1 rounded-full text-sm font-medium ${getSeverityColor(doc.similarity)}`}>
                              {(doc.similarity * 100).toFixed(1)}%
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <div className="flex items-start gap-3">
                    <Info className="text-blue-600 mt-1" size={24} />
                    <div>
                      <h3 className="text-lg font-bold text-blue-900 mb-2">NLU Techniques Implemented</h3>
                      <p className="text-blue-800">
                        This system uses multiple Natural Language Understanding techniques to detect plagiarism accurately.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="border rounded-lg p-5">
                    <h4 className="font-bold text-lg mb-2">1. Cosine Similarity</h4>
                    <p className="text-gray-700">
                      Measures the similarity between documents by representing them as vectors in a multi-dimensional space. 
                      It calculates the cosine of the angle between these vectors, with values closer to 1 indicating higher similarity.
                    </p>
                  </div>

                  <div className="border rounded-lg p-5">
                    <h4 className="font-bold text-lg mb-2">2. Jaccard Index</h4>
                    <p className="text-gray-700">
                      Calculates the ratio of common tokens to the total unique tokens in both documents. 
                      It measures the overlap between two sets of words, useful for identifying copied content.
                    </p>
                  </div>

                  <div className="border rounded-lg p-5">
                    <h4 className="font-bold text-lg mb-2">3. Longest Common Subsequence (LCS)</h4>
                    <p className="text-gray-700">
                      Finds the longest sequence of words that appear in the same order in both documents. 
                      This technique is effective at detecting paraphrased content that maintains the original structure.
                    </p>
                  </div>

                  <div className="border rounded-lg p-5">
                    <h4 className="font-bold text-lg mb-2">4. Semantic Fingerprinting</h4>
                    <p className="text-gray-700">
                      Uses n-gram analysis (sequences of n consecutive words) to create a fingerprint of the document. 
                      Comparing these fingerprints helps detect plagiarism even when words are slightly modified.
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 border rounded-lg p-5">
                  <h4 className="font-bold text-lg mb-2">Implementation Features</h4>
                  <ul className="list-disc list-inside space-y-2 text-gray-700">
                    <li>Tokenization with preprocessing (lowercase, punctuation removal)</li>
                    <li>Multi-metric analysis for comprehensive detection</li>
                    <li>Weighted scoring system combining all techniques</li>
                    <li>Document-level comparison against reference database</li>
                    <li>Real-time similarity calculation</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlagiarismDetector;