import React from 'react';
import { NewspaperIcon } from './Icons';
import { newsData } from '../data/newsData';

export const MarketNews: React.FC = () => {
    return (
        <div className="px-4 mb-8">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center">
                    <NewspaperIcon className="w-5 h-5 text-blue-600 mr-2"/>
                    Latest Market News
                </h2>
                <a href="#" onClick={(e) => { e.preventDefault(); alert('View all news page coming soon!'); }} className="text-blue-600 text-[10px] font-black uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full hover:bg-blue-100 transition-colors">
                    View All
                </a>
            </div>
            <div className="bg-white rounded-[2rem] shadow-sm overflow-hidden border border-gray-100">
                <div className="divide-y divide-gray-100">
                    {newsData.map(article => (
                        <a href={article.link} target="_blank" rel="noopener noreferrer" key={article.id} className="block p-5 hover:bg-blue-50/50 transition-colors group">
                            <div className="flex items-center text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                                <span className="text-blue-600">{article.source}</span>
                                <span className="mx-2">â€¢</span>
                                <span>{article.date}</span>
                            </div>
                            <h3 className="font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors leading-snug">{article.title}</h3>
                            <p className="text-sm text-gray-500 line-clamp-2 font-medium leading-relaxed">{article.snippet}</p>
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
};
