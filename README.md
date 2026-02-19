# Plagiarism Detector

## Overview
A sophisticated NLU-based Plagiarism Detection System built with React and Vite. This application utilizes a simulated Sentence-BERT (SBERT) approach to detect semantic plagiarism, offering a significant improvement over traditional keyword-based methods.

## Features

- **Semantic Analysis**: Uses simulated SBERT embeddings to understand the context and meaning of text, not just word matching.
- **Multi-Method Comparison**: Compares results against traditional TF-IDF and N-gram methods to showcase improvements.
- **Detailed Reporting**:
  - Similarity scores with severity indicators.
  - Sentence-level breakdown of plagiarized content.
  - Document-level matching against a reference corpus.
- **Interactive UI**:
  - Real-time processing capability simulation.
  - Visualizations for processing stages (Preprocessing, Embedding, Similarity).
  - Clean, modern interface built with Tailwind CSS.
- **Educational Insights**:
  - "System Architecture" tab explaining the technical flow.
  - "Methodology" tab detailing the algorithmic approach.

## Tech Stack

- **Frontend Framework**: React 19
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Linting**: ESLint

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```

2. Navigate to the project directory:
   ```bash
   cd plagiarism-detector
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

### Building for Production

To create a production build:
```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

- `src/PlagiarismDetector.jsx`: Main application component containing the logic and UI.
- `src/main.jsx`: Entry point.
- `public/`: Static assets.

## Methodology

The system operates in four main stages:
1. **Preprocessing**: Tokenization, normalization, and sentence segmentation.
2. **Embedding**: Generating 384-dimensional dense vectors for each sentence.
3. **Similarity Computation**: Calculating Cosine Similarity between vectors.
4. **Analysis**: Classifying results based on similarity thresholds (Original < 60% < Moderate < 80% < High Risk).
