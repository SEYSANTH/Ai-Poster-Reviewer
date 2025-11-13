
import React, { useRef } from 'react';
import { PosterReview } from '../types';
import ScoreGauge from './ScoreGauge';
import { CheckCircleIcon, LightBulbIcon, DocumentTextIcon, PaletteIcon, CollectionIcon } from './icons';

// Declare jspdf and html2canvas from global scope
declare const jspdf: any;
declare const html2canvas: any;

interface ReviewResultProps {
  review: PosterReview;
}

const ReviewResult: React.FC<ReviewResultProps> = ({ review }) => {
    const reportRef = useRef<HTMLDivElement>(null);

    const handleDownloadPdf = () => {
        const input = reportRef.current;
        if (input) {
            html2canvas(input).then((canvas: any) => {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jspdf.jsPDF({
                    orientation: 'portrait',
                    unit: 'px',
                    format: [canvas.width, canvas.height]
                });
                pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
                pdf.save(`${review.fileName.split('.')[0]}-review.pdf`);
            });
        }
    };


  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 relative">
       <button 
         onClick={handleDownloadPdf}
         className="absolute top-4 right-4 bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 px-3 py-1.5 rounded-md text-sm font-medium hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors"
       >
         Download Report
       </button>
      <div ref={reportRef} className="p-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{review.fileName}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Reviewed on {review.date}</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
                <img src={review.imageUrl} alt={review.fileName} className="rounded-lg object-contain w-full h-auto max-h-96" />
            </div>
            <div className="md:col-span-2 flex flex-col items-center justify-center">
                <ScoreGauge score={review.feedback.posterScore} />
                <p className="mt-4 text-center text-gray-600 dark:text-gray-300">{review.feedback.summary}</p>
            </div>
        </div>

        <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-6">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Score Breakdown</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    <DocumentTextIcon className="w-8 h-8 mx-auto text-indigo-500 mb-2"/>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Readability</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{review.scores.textReadability.toFixed(0)}/40</p>
                </div>
                 <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    <PaletteIcon className="w-8 h-8 mx-auto text-indigo-500 mb-2"/>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Color Balance</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{review.scores.colorBalance.toFixed(0)}/30</p>
                </div>
                 <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    <CollectionIcon className="w-8 h-8 mx-auto text-indigo-500 mb-2"/>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Layout Simplicity</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{review.scores.layoutSimplicity.toFixed(0)}/30</p>
                </div>
            </div>
             <div className="mt-6 bg-blue-50 dark:bg-blue-900/50 p-4 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-200"><strong className="font-semibold">Score Explanation:</strong> {review.feedback.scoreExplanation}</p>
            </div>
        </div>

        <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-6">
             <h3 className="flex items-center text-xl font-semibold text-gray-900 dark:text-white mb-4">
                <LightBulbIcon className="w-6 h-6 mr-2 text-yellow-500"/>
                Improvement Suggestions
             </h3>
             <ul className="space-y-3">
                {review.feedback.suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start">
                        <CheckCircleIcon className="w-5 h-5 text-green-500 mr-3 mt-1 flex-shrink-0"/>
                        <span className="text-gray-700 dark:text-gray-300">{suggestion}</span>
                    </li>
                ))}
             </ul>
        </div>
      </div>
    </div>
  );
};

export default ReviewResult;
