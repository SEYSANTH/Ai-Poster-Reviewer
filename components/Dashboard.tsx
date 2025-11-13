import React, { useState, useCallback, useEffect } from 'react';
import { PosterReview, User, Scores, AIFeedback } from '../types';
import PosterUpload from './PosterUpload';
import ReviewResult from './ReviewResult';
import PosterHistory from './PosterHistory';
import { analyzeImage, calculateScores } from '../services/mockAnalysisService';
import { getFeedback } from '../services/geminiService';
import { generateHash } from '../services/hashingService';
import Spinner from './Spinner';

interface DashboardProps {
  onLogout: () => void;
  user: User;
}

// Caches analysis results globally using the poster hash as the key.
const reviewsCacheDB = {
    getReviewByHash: (hash: string): { scores: Scores, feedback: AIFeedback } | null => {
        const cacheJson = localStorage.getItem('reviewsCacheDB');
        if (!cacheJson) return null;
        const cache = JSON.parse(cacheJson);
        return cache[hash] || null;
    },
    saveReviewToCache: (hash: string, data: { scores: Scores, feedback: AIFeedback }) => {
        const cacheJson = localStorage.getItem('reviewsCacheDB');
        const cache = cacheJson ? JSON.parse(cacheJson) : {};
        cache[hash] = data;
        localStorage.setItem('reviewsCacheDB', JSON.stringify(cache));
    }
}

// Manages the list of reviews for each specific user.
const userReviewsDB = {
    getReviews: (userId: string): PosterReview[] => {
        const reviewsJson = localStorage.getItem('userReviewsDB');
        if (!reviewsJson) return [];
        const allReviews: PosterReview[] = JSON.parse(reviewsJson);
        return allReviews.filter(r => r.userId === userId);
    },
    saveReview: (review: PosterReview) => {
        const reviewsJson = localStorage.getItem('userReviewsDB');
        const allReviews: PosterReview[] = reviewsJson ? JSON.parse(reviewsJson) : [];
        allReviews.unshift(review); // Add to the beginning
        localStorage.setItem('userReviewsDB', JSON.stringify(allReviews));
    }
}

const Modal: React.FC<{ isOpen: boolean; onClose: () => void; children: React.ReactNode; title: string }> = ({ isOpen, onClose, children, title }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center p-4 border-b dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
                    <h3 className="text-xl font-semibold">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">&times;</button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
};


const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [reviews, setReviews] = useState<PosterReview[]>([]);
  const [selectedReviewForDetail, setSelectedReviewForDetail] = useState<PosterReview | null>(null);
  const [currentReview, setCurrentReview] = useState<PosterReview | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);

  useEffect(() => {
    const userReviews = userReviewsDB.getReviews(user.id);
    setReviews(userReviews);
  }, [user.id]);

  const handlePosterUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setCurrentReview(null);

    try {
      const posterHash = await generateHash(file);
      let reviewData = reviewsCacheDB.getReviewByHash(posterHash);

      if (!reviewData) {
        // Cache miss: Analyze the poster and save to cache
        const analysisData = await analyzeImage(posterHash);
        const scores = calculateScores(analysisData);
        const feedback = await getFeedback(analysisData, scores);
        reviewData = { scores, feedback };
        reviewsCacheDB.saveReviewToCache(posterHash, reviewData);
      }
      
      const imageUrl = URL.createObjectURL(file);

      const newReview: PosterReview = {
        id: new Date().toISOString(),
        userId: user.id,
        posterHash: posterHash,
        fileName: file.name,
        imageUrl,
        date: new Date().toLocaleDateString(),
        scores: reviewData.scores,
        feedback: reviewData.feedback,
      };

      userReviewsDB.saveReview(newReview);
      setReviews(prevReviews => [newReview, ...prevReviews]);
      setCurrentReview(newReview);
    } catch (err) {
      console.error("Analysis failed:", err);
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
      setError(`Failed to analyze the poster. ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [user.id]);
  
  const handleViewDetails = useCallback((review: PosterReview) => {
    setSelectedReviewForDetail(review);
  }, []);

  const closeUploadModal = () => {
    setUploadModalOpen(false);
    setCurrentReview(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome, <span className="text-indigo-600 dark:text-indigo-400">{user.name.split(' ')[0]}</span>!
          </h1>
          <div>
            <button onClick={() => setUploadModalOpen(true)} className="mr-4 bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300">
                Upload New Poster
            </button>
            <button onClick={onLogout} className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300">
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <PosterHistory reviews={reviews} onViewDetails={handleViewDetails} />
      </main>

      {/* Upload Modal */}
      <Modal isOpen={isUploadModalOpen} onClose={closeUploadModal} title="Analyze New Poster">
        {!currentReview && !isLoading && !error && <PosterUpload onUpload={handlePosterUpload} isLoading={isLoading} />}
        {isLoading && (
            <div className="flex flex-col items-center justify-center h-full min-h-[300px]">
                <Spinner />
                <p className="mt-4 text-lg font-semibold text-gray-700 dark:text-gray-300">AI is analyzing your poster...</p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">This might take a moment.</p>
            </div>
        )}
        {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg" role="alert">
                <p className="font-bold">Error</p>
                <p>{error}</p>
            </div>
        )}
        {currentReview && <ReviewResult review={currentReview} />}
      </Modal>

      {/* Details Modal */}
      {selectedReviewForDetail && (
        <Modal isOpen={!!selectedReviewForDetail} onClose={() => setSelectedReviewForDetail(null)} title="Review Details">
            <ReviewResult review={selectedReviewForDetail} />
        </Modal>
      )}
    </div>
  );
};

export default Dashboard;