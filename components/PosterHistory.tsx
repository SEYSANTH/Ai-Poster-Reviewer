import React, { useState, useMemo } from 'react';
import { PosterReview } from '../types';

interface PosterHistoryProps {
  reviews: PosterReview[];
  onViewDetails: (review: PosterReview) => void;
}

const PosterHistory: React.FC<PosterHistoryProps> = ({ reviews, onViewDetails }) => {
    const [filter, setFilter] = useState<'date' | 'score'>('date');

    const sortedReviews = useMemo(() => {
        return [...reviews].sort((a, b) => {
            if (filter === 'score') {
                return b.scores.total - a.scores.total;
            }
            return new Date(b.id).getTime() - new Date(a.id).getTime();
        });
    }, [reviews, filter]);

    const averageScore = useMemo(() => {
        if (reviews.length === 0) return 0;
        const total = reviews.reduce((acc, review) => acc + review.scores.total, 0);
        return (total / reviews.length).toFixed(1);
    }, [reviews]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-4">
        <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">My Review History</h2>
            {reviews.length > 0 && 
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Average Score: <span className="font-bold text-indigo-600 dark:text-indigo-400">{averageScore}</span>
                </p>
            }
        </div>
        <div className="flex items-center text-sm self-end sm:self-center">
            <span className="mr-2 text-gray-600 dark:text-gray-400">Sort by:</span>
            <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as 'date' | 'score')}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-1.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
            >
                <option value="date">Date</option>
                <option value="score">Score</option>
            </select>
        </div>
      </div>
      <div className="overflow-x-auto">
        {sortedReviews.length > 0 ? (
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Poster Name</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Score</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Summary</th>
                        <th scope="col" className="relative px-6 py-3"><span className="sr-only">View</span></th>
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {sortedReviews.map(review => (
                        <tr key={review.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0 h-16 w-12">
                                        <img className="h-16 w-12 object-cover rounded" src={review.imageUrl} alt={review.fileName} />
                                    </div>
                                    <div className="ml-4">
                                        <div className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-xs">{review.fileName}</div>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{review.date}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white">{review.scores.total.toFixed(0)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 truncate max-w-sm">{review.feedback.summary}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <button onClick={() => onViewDetails(review)} className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-200">View Details</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        ) : (
          <div className="text-center text-gray-500 dark:text-gray-400 py-16">
            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No reviews yet</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Upload a poster to get your first review.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PosterHistory;
