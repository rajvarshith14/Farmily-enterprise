import React, { useState } from 'react';
import { articleList, articlesData } from '../data/learningData';
import { cropGuidesData, cropCategories, CropGuide } from '../data/cropGuideData';
import { GovtSchemesIcon, NewspaperIcon, ExpertChatIcon, BookmarkIcon, ShareIcon, FilePdfIcon, ChevronDownIcon } from './Icons';
import { searchFarmingArticles, ArticleSearchResult } from '../services/geminiService';
import { SavedArticle } from '../types';
import { MarketNews } from './MarketNews';
import { IndiaMap3D } from './IndiaMap3D';

// --- TYPE DEFINITIONS ---
type View = 'main' | 'cropGuide' | 'article' | 'allArticles' | 'savedArticles' | 'searchArticles' | 'externalArticle';
type Article = (typeof articlesData)[keyof typeof articlesData];
type ArticleId = keyof typeof articlesData;


// --- ICON COMPONENTS ---
const BackArrowIcon: React.FC<{ className?: string }> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
    </svg>
);
const SearchIcon: React.FC<{ className?: string }> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
);
const PlayCircleIcon: React.FC<{ className?: string }> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm14.024-.983a1.125 1.125 0 010 1.966l-5.603 3.113A1.125 1.125 0 019 15.113V8.887c0-.857.921-1.4 1.671-.983l5.603 3.113z" clipRule="evenodd" />
    </svg>
);

// --- SUB-COMPONENTS for Detail Views ---
const ArticleDetail: React.FC<{ articleId: ArticleId, onBack: () => void, onViewArticle: (id: ArticleId) => void, isSaved: boolean, onToggleSave: (article: SavedArticle) => void }> = ({ articleId, onBack, onViewArticle, isSaved, onToggleSave }) => {
    const article = articlesData[articleId];

    const handleShare = async () => {
        const shareData = {
            title: article.title,
            text: `Check out this article on Farmily: ${article.title}`,
            url: window.location.href,
        };
        try {
            if (navigator.share) await navigator.share(shareData);
            else alert('Share not supported on this browser.');
        } catch (err) { console.error("Share failed:", err); }
    };

    const handleSave = () => {
        const articleInfo = articleList.find(a => a.id === articleId);
        if (articleInfo) {
            onToggleSave({
                id: articleInfo.id,
                type: 'internal',
                internalId: articleInfo.id,
                title: articleInfo.title,
                snippet: articleInfo.snippet,
                readTime: articleInfo.readTime,
                date: articleInfo.date,
            });
        }
    };

    return (
        <div className="bg-white h-full flex flex-col">
            <header className="bg-green-600 text-white p-4 flex items-center shadow-md sticky top-0 z-10">
                <button onClick={onBack} className="mr-4 p-1 rounded-full"><BackArrowIcon className="w-6 h-6" /></button>
                <h2 className="text-xl font-bold line-clamp-1">{article.title}</h2>
            </header>
            <main className="flex-1 overflow-y-auto">
                <div className="p-4 pb-40">
                    <div className="text-sm text-gray-500 mb-4 border-b pb-3">
                        By <strong>{article.author}</strong> • {article.date}
                    </div>
                    <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: article.content }} />

                    {article.related && article.related.length > 0 && (
                        <div className="mt-8">
                            <h3 className="font-bold text-lg text-gray-800 mb-3">Related Articles</h3>
                            <div className="space-y-3">
                                {article.related.map(item => {
                                    const relatedArticleInfo = articleList.find(a => a.id === item.id);
                                    if (!relatedArticleInfo) return null;
                                    return (
                                        <div key={item.id} onClick={() => onViewArticle(item.id as ArticleId)} className="farmer-card p-3 cursor-pointer">
                                            <div className="font-bold text-gray-900">{relatedArticleInfo.title}</div>
                                            <div className="text-sm text-gray-600 mt-1 flex items-center">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                {relatedArticleInfo.readTime}
                                            </div>
                                        </div>
                                    )
                                }).filter(Boolean)}
                            </div>
                        </div>
                    )}
                </div>
            </main>
            <footer className="p-3 border-t bg-white fixed bottom-[60px] left-0 right-0 flex space-x-3 z-30">
                <button
                    onClick={handleSave}
                    className={`flex-1 border-2 p-3 rounded-lg font-bold flex items-center justify-center transition-colors ${isSaved ? 'bg-green-600 border-green-600 text-white' : 'border-green-600 text-green-600 hover:bg-green-50'}`}
                >
                    <BookmarkIcon className={`w-5 h-5 mr-2 ${isSaved ? 'fill-white' : ''}`} />
                    {isSaved ? 'Saved' : 'Save'}
                </button>
                <button
                    onClick={handleShare}
                    className="flex-1 border-2 border-gray-600 text-gray-600 p-3 rounded-lg font-bold flex items-center justify-center hover:bg-gray-100"
                >
                    <ShareIcon className="w-5 h-5 mr-2" />
                    Share
                </button>
            </footer>
            <style>{`
                .prose h4 { margin-top: 1.5em; margin-bottom: 0.5em; font-weight: 700; color: #15803d; /* text-green-700 */ }
                .prose strong { font-weight: 600; color: #1f2937; }
                .prose p { margin-bottom: 1em; line-height: 1.6; color: #374151; /* text-gray-700 */ }
            `}</style>
        </div>
    );
};

const CropGuideDetail: React.FC<{ crop: CropGuide; onBack: () => void }> = ({ crop, onBack }) => {
    const [expandedSection, setExpandedSection] = useState<string | null>(null);

    const toggleSection = (title: string) => {
        setExpandedSection(prev => prev === title ? null : title);
    };

    return (
        <div className="bg-[#fcfdfc] min-h-full">
            <header className="bg-green-700 text-white p-4 flex items-center shadow-md sticky top-0 z-10 transition-colors">
                <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-white/20 transition-colors"><BackArrowIcon className="w-5 h-5" /></button>
                <h2 className="text-lg font-bold">Cultivation Guide</h2>
            </header>

            <main className="p-4 overflow-y-auto pb-24 space-y-6">
                {/* Crop Header */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-start gap-4">
                    <div className="w-16 h-16 shrink-0 bg-green-50 rounded-full flex items-center justify-center pt-1" dangerouslySetInnerHTML={{ __html: crop.iconSvg }}></div>
                    <div>
                        <h1 className="text-2xl font-black text-gray-900 leading-tight">{crop.name}</h1>
                        <p className="text-sm font-medium text-green-700 mt-1">{crop.subtitle}</p>
                    </div>
                </div>

                {/* Quick Stats Box */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 grid grid-cols-2 gap-4 divide-x divide-gray-100">
                    <div className="px-2">
                        <div className="text-[11px] uppercase tracking-wider font-bold text-gray-400 mb-1">Duration</div>
                        <div className="font-semibold text-gray-800 text-sm">{crop.growingDuration}</div>
                    </div>
                    <div className="px-4">
                        <div className="text-[11px] uppercase tracking-wider font-bold text-gray-400 mb-1">Best Season</div>
                        <div className="font-semibold text-gray-800 text-sm">{crop.bestSeason}</div>
                    </div>
                </div>

                {/* Intro */}
                <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100 text-sm text-gray-700 leading-relaxed italic border-l-4 border-l-blue-400">
                    "{crop.intro}"
                </div>

                {/* Expandable Sections */}
                <div className="space-y-3">
                    <h3 className="font-bold text-gray-900 border-b border-gray-200 pb-2 mb-4 text-base"><span className="mr-2">📝</span>Actionable Guidance</h3>
                    {crop.sections.map((section, idx) => {
                        const isExpanded = expandedSection === section.title;
                        const bgColor = isExpanded ? 'bg-green-50' : 'bg-white';
                        const borderColor = isExpanded ? 'border-green-200' : 'border-gray-200';

                        return (
                            <div key={section.title} className={`rounded-lg overflow-hidden transition-all duration-300 border shadow-sm ${bgColor} ${borderColor}`}>
                                <button
                                    onClick={() => toggleSection(section.title)}
                                    className="w-full text-left p-4 flex justify-between items-center group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${isExpanded ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-500 group-hover:bg-green-100 group-hover:text-green-700'}`}>
                                            {idx + 1}
                                        </div>
                                        <h3 className={`font-bold text-[15px] transition-colors ${isExpanded ? 'text-green-800' : 'text-gray-800 group-hover:text-green-700'}`}>{section.title}</h3>
                                    </div>
                                    <ChevronDownIcon className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-green-600' : 'text-gray-400 group-hover:text-green-600'}`} />
                                </button>
                                <div
                                    className={`overflow-hidden transition-[max-height,opacity] duration-400 ease-in-out ${isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}
                                >
                                    <div className="px-4 pb-5 pt-1 pl-14">
                                        <ul className="space-y-2">
                                            {section.items.map((item, i) => (
                                                <li key={i} className="text-sm text-gray-700 flex items-start gap-2 leading-relaxed">
                                                    <span className="text-green-500 mt-0.5 shrink-0">•</span>
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </main>
        </div>
    );
};

const ArticleSearch: React.FC<{ onBack: () => void, savedArticles: SavedArticle[], onToggleSave: (article: SavedArticle) => void }> = ({ onBack, savedArticles, onToggleSave }) => {
    const [query, setQuery] = useState('');
    const [searchResult, setSearchResult] = useState<ArticleSearchResult | null>(null);
    const [savedObject, setSavedObject] = useState<SavedArticle | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;
        setIsLoading(true);
        setError('');
        setSearchResult(null);
        setSavedObject(null);
        try {
            const result = await searchFarmingArticles(query);
            setSearchResult(result);
            setSavedObject({
                id: `external-${Date.now()}`,
                type: 'external',
                title: `Search: ${query}`,
                summary: result.summary,
                sources: result.sources,
            });
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const isSaved = savedObject ? savedArticles.some(a => a.id === savedObject.id) : false;

    const handleShare = async () => {
        if (!searchResult) return;
        try {
            if (navigator.share) await navigator.share({ title: `Farming Article Search: ${query}`, text: searchResult.summary });
            else alert('Share not supported on this browser.');
        } catch (err) { console.error("Share failed:", err); }
    };

    return (
        <div className="flex flex-col h-full bg-gray-50">
            <header className="bg-green-600 text-white p-4 flex items-center shadow-md sticky top-0 z-10">
                <button onClick={onBack} className="mr-4 p-1 rounded-full"><BackArrowIcon className="w-6 h-6" /></button>
                <h2 className="text-xl font-bold">Search Articles Online</h2>
            </header>
            <form onSubmit={handleSearch} className="p-4 border-b bg-white sticky top-[73px] z-10 flex gap-2">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g., 'paddy disease control'"
                    className="flex-grow p-3 border rounded-lg bg-white"
                />
                <button type="submit" disabled={isLoading} className="p-3 bg-green-600 text-white rounded-lg font-bold disabled:bg-gray-400">
                    {isLoading ? <div className="spinner w-6 h-6"></div> : <SearchIcon className="w-6 h-6" />}
                </button>
            </form>
            <main className="flex-1 overflow-y-auto p-4">
                {error && <div className="text-center p-4 text-red-500 bg-red-50 rounded-lg">{error}</div>}
                {isLoading && !searchResult && <div className="text-center text-gray-600">Searching the web...</div>}
                {!isLoading && !searchResult && !error && <div className="text-center text-gray-500">Enter a topic to search for the latest articles from Google.</div>}
                {searchResult && savedObject && (
                    <div className="space-y-4">
                        <div className="flex space-x-3">
                            <button
                                onClick={() => onToggleSave(savedObject)}
                                className={`flex-1 border-2 p-3 rounded-lg font-bold flex items-center justify-center transition-colors ${isSaved ? 'bg-green-600 border-green-600 text-white' : 'border-green-600 text-green-600 hover:bg-green-50'}`}
                            >
                                <BookmarkIcon className={`w-5 h-5 mr-2 ${isSaved ? 'fill-white' : ''}`} />
                                {isSaved ? 'Saved' : 'Save'}
                            </button>
                            <button
                                onClick={handleShare}
                                className="flex-1 border-2 border-gray-600 text-gray-600 p-3 rounded-lg font-bold flex items-center justify-center hover:bg-gray-100"
                            >
                                <ShareIcon className="w-5 h-5 mr-2" />
                                Share
                            </button>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow-sm">
                            <h3 className="font-bold text-lg mb-2">AI Summary for "{query}"</h3>
                            <p className="text-gray-700 whitespace-pre-wrap">{searchResult.summary}</p>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow-sm">
                            <h3 className="font-bold text-lg mb-2">Sources</h3>
                            <ul className="space-y-2 list-disc list-inside">
                                {searchResult.sources.map(source => (
                                    <li key={source.uri}>
                                        <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                            {source.title}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

const ExternalArticleDetail: React.FC<{ article: SavedArticle, onBack: () => void }> = ({ article, onBack }) => (
    <div className="flex flex-col h-full bg-gray-50">
        <header className="bg-green-600 text-white p-4 flex items-center shadow-md sticky top-0 z-10">
            <button onClick={onBack} className="mr-4 p-1 rounded-full"><BackArrowIcon className="w-6 h-6" /></button>
            <h2 className="text-xl font-bold line-clamp-1">{article.title}</h2>
        </header>
        <main className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="bg-white p-4 rounded-lg shadow-sm">
                <h3 className="font-bold text-lg mb-2">AI Summary</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{article.summary}</p>
            </div>
            {article.sources && article.sources.length > 0 && (
                <div className="bg-white p-4 rounded-lg shadow-sm">
                    <h3 className="font-bold text-lg mb-2">Sources</h3>
                    <ul className="space-y-2 list-disc list-inside">
                        {article.sources.map(source => (
                            <li key={source.uri}>
                                <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                    {source.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </main>
    </div>
);


// --- MAIN LEARNING CENTER COMPONENT ---
interface LearningCenterProps {
    onBack: () => void;
    onToolClick: (toolId: string) => void;
    savedArticles: SavedArticle[];
    onToggleSave: (article: SavedArticle) => void;
    onNavigateToSupport?: () => void;
}

export const LearningCenter: React.FC<LearningCenterProps> = ({ onBack, onToolClick, savedArticles, onToggleSave, onNavigateToSupport }) => {
    const [view, setView] = useState<View>('main');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [selectedMapState, setSelectedMapState] = useState<string | null>(null);
    const [showMoreVideos, setShowMoreVideos] = useState(false);
    const [expandedCropCategory, setExpandedCropCategory] = useState<string | null>(null);

    const handleVideoClick = (url?: string) => {
        if (url) window.open(url, '_blank', 'noopener,noreferrer');
        else alert('Video coming soon!');
    };

    const handleCropGuideClick = (cropId: string) => {
        setSelectedId(cropId);
        setView('cropGuide');
    };

    const handleArticleClick = (articleId: ArticleId) => {
        setSelectedId(articleId);
        setView('article');
    };

    const handleSavedArticleClick = (article: SavedArticle) => {
        setSelectedId(article.id);
        if (article.type === 'internal' && article.internalId) {
            setView('article');
        } else {
            setView('externalArticle');
        }
    };

    const resetView = () => {
        setView('main');
        setSelectedId(null);
    };

    if (view === 'article' && selectedId && selectedId in articlesData) {
        return <ArticleDetail articleId={selectedId as ArticleId} onBack={resetView} onViewArticle={handleArticleClick} isSaved={savedArticles.some(a => a.id === selectedId)} onToggleSave={onToggleSave} />;
    }
    if (view === 'cropGuide' && selectedId && cropGuidesData.some(c => c.id === selectedId)) {
        return <CropGuideDetail crop={cropGuidesData.find(c => c.id === selectedId)!} onBack={resetView} />;
    }
    if (view === 'searchArticles') {
        return <ArticleSearch onBack={resetView} savedArticles={savedArticles} onToggleSave={onToggleSave} />;
    }
    if (view === 'externalArticle' && selectedId) {
        const article = savedArticles.find(a => a.id === selectedId);
        if (article) return <ExternalArticleDetail article={article} onBack={() => setView('savedArticles')} />;
    }

    if (view === 'allArticles' || view === 'savedArticles') {
        const isSavedView = view === 'savedArticles';
        const articlesToShow = isSavedView ? savedArticles : articleList.map(a => {
            const saved: SavedArticle = {
                id: a.id,
                type: 'internal',
                internalId: a.id,
                title: a.title,
                snippet: a.snippet,
                readTime: a.readTime,
                date: a.date
            }
            return saved;
        });

        return (
            <div className="flex flex-col h-full bg-white">
                <header className="bg-green-600 text-white p-4 flex items-center shadow-md sticky top-0 z-20">
                    <button onClick={resetView} className="p-2 -ml-2 rounded-full text-white"><BackArrowIcon className="w-6 h-6" /></button>
                    <h1 className="text-xl font-bold text-white ml-4">{isSavedView ? 'Saved Articles' : 'All Articles'}</h1>
                </header>
                <main className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
                    {!isSavedView && (
                        <button onClick={() => setView('searchArticles')} className="w-full p-4 bg-blue-500 text-white font-bold rounded-lg flex items-center justify-center gap-2">
                            <SearchIcon className="w-5 h-5" /> Search for more articles online
                        </button>
                    )}
                    {articlesToShow.length > 0 ? articlesToShow.map(article => (
                        <div key={article.id} onClick={() => handleSavedArticleClick(article)} className="bg-emerald-50/60 p-4 rounded-xl cursor-pointer hover:shadow-md transition-shadow">
                            <div className="font-bold text-gray-900">{article.title}</div>
                            <div className="text-sm text-gray-600 mt-1 line-clamp-2">{article.snippet || article.summary}</div>
                            {article.type === 'internal' && <div className="flex items-center mt-2 text-xs text-gray-500">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                {article.readTime} · {article.date}
                            </div>}
                            {article.type === 'external' && <div className="flex items-center mt-2 text-xs text-blue-500 font-semibold">From Web Search</div>}
                        </div>
                    )) : <p className="text-center text-gray-500 mt-8">{isSavedView ? "You haven't saved any articles yet." : "No articles available."}</p>}
                </main>
            </div>
        )
    }

    const featuredVideosList = [
        { id: '1', youtubeId: 'TZXKndFji60', title: 'How to identify crop diseases using your phone', description: 'Step-by-step guide to recognizing the signs of pests and blights using smart lens apps.', duration: '5:42' },
        { id: '2', youtubeId: '2WrkXYnM3NE', title: 'How to apply organic fertilizers effectively', description: 'Enhance your soil health organically. Learn when and how much to apply for maximum yield.', duration: '12:15' },
        { id: '3', youtubeId: 'vNblN2Uz3p8', title: 'Basics of crop rotation to improve yield', description: 'Prevent soil erosion and break pest cycles by applying standard alternating crop rules.', duration: '8:30' },
        { id: '4', youtubeId: 'fX8AaPZObX8', title: 'How to use weather alerts for farming decisions', description: 'A breakdown of our smart weather dashboard limits and how to predict rain windows safely.', duration: '6:10' },
        { id: '5', youtubeId: 'tm78kZ-xoc8', title: 'Government schemes every Indian farmer must know', description: 'Summary of the top 3 schemes running this fiscal year including PM-Kisan payouts.', duration: '10:05' }
    ];

    const extraVideosList = [
        { id: 'ex1', youtubeId: 'F2o_M_L4M7A', title: 'Setting up a simple drip irrigation line' },
        { id: 'ex2', youtubeId: 'm4sOq_E1J3I', title: 'Building a makeshift greenhouse for seedlings' },
        { id: 'ex3', youtubeId: 'e86p15T9yEY', title: 'Testing soil ph acidity easily at home' },
        { id: 'ex4', youtubeId: 'r54iVjV9G-Q', title: 'The secret to growing massive seasonal pumpkins' },
        { id: 'ex5', youtubeId: 'TzY9L6iJ-4A', title: 'Preventing monsoon flooding damage to roots' }
    ];

    return (
        <div className="flex flex-col h-full bg-gray-100">
            <header className="bg-green-600 p-4 flex items-center justify-between shadow-md sticky top-0 z-20">
                <div className="flex items-center">
                    <button onClick={onBack} className="p-2 -ml-2 rounded-full text-white"><BackArrowIcon className="w-6 h-6" /></button>
                    <h1 className="text-xl font-bold text-white ml-4">Learning Center</h1>
                </div>
                <button onClick={() => setView('savedArticles')} className="p-2 rounded-full text-white relative">
                    <BookmarkIcon className="w-6 h-6" />
                    {savedArticles.length > 0 && <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center">{savedArticles.length}</span>}
                </button>
            </header>

            <main className="flex-1 overflow-y-auto p-4 space-y-8 pb-24 bg-white">
                <div className="relative">
                    <input type="text" placeholder="Search for farming techniques, crop..." className="w-full p-3 pl-10 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-green-500" />
                    <SearchIcon className="h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                </div>

                {/* Support Banner */}
                <div
                    onClick={() => onNavigateToSupport?.()}
                    className="bg-blue-600 rounded-xl shadow-md p-4 flex items-center cursor-pointer hover:bg-blue-700 transition-colors"
                >
                    <div className="bg-white/20 p-3 rounded-full mr-4 shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white mb-1">Support</h2>
                        <p className="text-blue-100 text-sm md:text-base leading-snug">
                            Support farmers in urgent need — learn & donate
                        </p>
                    </div>
                </div>

                {/* 3D India Map Section */}
                <div className="rounded-xl shadow-sm overflow-hidden mb-6 w-full">
                    <IndiaMap3D onStateClick={(stateName) => setSelectedMapState(stateName || null)} />
                </div>

                {/* Advanced Carousel Video Section (Pastel Backdrop) */}
                <div className="bg-[#f2f7fc] -mx-4 px-4 py-8 border-y border-[#e2eaf2]">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold text-gray-800 flex items-center">
                            <PlayCircleIcon className="w-6 h-6 text-green-600 mr-2" />
                            Featured Video Tutorials
                        </h2>
                    </div>

                    {/* Featured Top Video */}
                    {featuredVideosList.length > 0 && (
                        <div onClick={() => window.open(`https://www.youtube.com/watch?v=${featuredVideosList[0].youtubeId}`, '_blank')} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer mb-4 group">
                            <div className="relative h-56 bg-black">
                                <img
                                    src={`https://loremflickr.com/800/450/farming,agriculture?lock=100`}
                                    alt={featuredVideosList[0].title}
                                    className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <PlayCircleIcon className="w-20 h-20 text-red-600 bg-white/30 rounded-full" />
                                </div>
                                <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs font-bold px-2 py-1 rounded">
                                    {featuredVideosList[0].duration}
                                </div>
                            </div>
                            <div className="p-4 bg-white">
                                <h3 className="font-bold text-lg text-gray-900 group-hover:text-green-700 transition-colors">{featuredVideosList[0].title}</h3>
                                <p className="text-sm text-gray-500 mt-1">{featuredVideosList[0].description}</p>
                            </div>
                        </div>
                    )}

                    {/* Grid of Other Videos */}
                    <div className="grid grid-cols-2 gap-3">
                        {featuredVideosList.slice(1).map((video, index) => (
                            <div key={video.id} onClick={() => window.open(`https://www.youtube.com/watch?v=${video.youtubeId}`, '_blank')} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer group flex flex-col">
                                <div className="relative h-28 bg-gray-800 shrink-0">
                                    <img
                                        src={`https://loremflickr.com/800/450/farming,agriculture?lock=${index + 101}`}
                                        alt={video.title}
                                        className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-colors">
                                        <PlayCircleIcon className="w-10 h-10 text-white drop-shadow-md opacity-90 group-hover:scale-110 transition-transform duration-300" />
                                    </div>
                                    <div className="absolute bottom-1 right-1 bg-black/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                                        {video.duration}
                                    </div>
                                </div>
                                <div className="p-3 bg-white flex-1 flex flex-col justify-center">
                                    <h4 className="font-semibold text-[13px] leading-tight text-gray-900 line-clamp-2 group-hover:text-green-700 transition-colors">{video.title}</h4>
                                    <p className="text-[11px] text-gray-500 mt-1 line-clamp-1">{video.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Inline Expand "More Tutorials" Button */}
                    <div className="mt-2 text-center">
                        <button
                            onClick={() => setShowMoreVideos(!showMoreVideos)}
                            className="bg-white border-2 border-green-600 text-green-700 px-6 py-2.5 rounded-full font-bold text-sm hover:bg-green-50 transition-colors shadow-sm inline-flex items-center"
                        >
                            {showMoreVideos ? 'Show Less Videos' : 'Load More Tutorials'}
                            <ChevronDownIcon className={`w-4 h-4 ml-2 transition-transform duration-300 ${showMoreVideos ? 'rotate-180' : ''}`} />
                        </button>
                    </div>

                    {/* Expanded 5 extra generic Videos */}
                    {showMoreVideos && (
                        <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-[#e2eaf2]">
                            {extraVideosList.map((video, index) => (
                                <div key={video.id} onClick={() => window.open(`https://www.youtube.com/watch?v=${video.youtubeId}`, '_blank')} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer group flex flex-col">
                                    <div className="relative h-24 bg-gray-900 shrink-0">
                                        <img
                                            src={`https://loremflickr.com/800/450/farmer,field?lock=${index + 201}`}
                                            alt={video.title}
                                            className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                                        />
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-colors">
                                            <PlayCircleIcon className="w-10 h-10 text-white drop-shadow-md opacity-90 group-hover:scale-110 transition-transform duration-300" />
                                        </div>
                                    </div>
                                    <div className="p-3 bg-white flex-1 flex flex-col justify-center">
                                        <h4 className="font-semibold text-[13px] leading-tight text-gray-900 line-clamp-2 group-hover:text-green-700 transition-colors">{video.title}</h4>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Categorized Crop Guides Section */}
                <div>
                    <h2 className="text-lg font-bold text-gray-800 flex items-center mb-3">
                        <span className="text-xl mr-2">🌿</span>Crop-Specific Guides
                    </h2>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-100">
                        {cropCategories.map((category) => {
                            const isCategoryExpanded = expandedCropCategory === category.id;
                            const categoryCrops = cropGuidesData.filter(crop => crop.categoryId === category.id);

                            return (
                                <div key={category.id} className="transition-colors duration-200">
                                    <button
                                        onClick={() => setExpandedCropCategory(isCategoryExpanded ? null : category.id)}
                                        className={`w-full text-left p-4 flex justify-between items-center group transition-colors hover:bg-green-50/50 ${isCategoryExpanded ? 'bg-green-50/50' : ''}`}
                                    >
                                        <div className="flex items-center">
                                            <div className={`w-2 h-6 rounded-r-full mr-3 transition-colors ${isCategoryExpanded ? 'bg-green-600' : 'bg-gray-200 group-hover:bg-green-400'}`}></div>
                                            <span className={`font-bold text-[15px] transition-colors ${isCategoryExpanded ? 'text-green-800' : 'text-gray-800'}`}>
                                                {category.title}
                                            </span>
                                            <span className="ml-2 bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full font-semibold">
                                                {categoryCrops.length}
                                            </span>
                                        </div>
                                        <ChevronDownIcon className={`w-5 h-5 transition-transform duration-300 ${isCategoryExpanded ? 'rotate-180 text-green-600' : 'text-gray-400 group-hover:text-green-600'}`} />
                                    </button>

                                    <div className={`overflow-hidden transition-[max-height,opacity] duration-500 ease-in-out bg-gray-50/30 ${isCategoryExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                        <div className="p-4 pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {categoryCrops.map(crop => (
                                                <div
                                                    key={crop.id}
                                                    onClick={() => handleCropGuideClick(crop.id)}
                                                    className="bg-white rounded-lg border border-gray-100 p-3 flex items-center cursor-pointer shadow-sm hover:shadow-md hover:border-green-300 transition-all group"
                                                >
                                                    <div
                                                        className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center shrink-0 mr-3 group-hover:bg-green-50 transition-colors pt-0.5"
                                                        dangerouslySetInnerHTML={{ __html: crop.iconSvg }}
                                                    ></div>
                                                    <div className="flex-1 overflow-hidden">
                                                        <div className="font-bold text-[14px] text-gray-900 truncate group-hover:text-green-700 transition-colors">{crop.name}</div>
                                                        <div className="text-[11px] text-gray-500 truncate">{crop.subtitle}</div>
                                                    </div>
                                                    <div className="shrink-0 ml-2">
                                                        <ChevronDownIcon className="w-4 h-4 text-gray-300 -rotate-90 group-hover:text-green-500 transition-colors" />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Articles Section */}
                <div>
                    <div className="flex justify-between items-center mb-3">
                        <h2 className="text-lg font-bold text-gray-800 flex items-center"><NewspaperIcon className="w-6 h-6 text-green-600 mr-2" />Latest Articles</h2>
                        <button onClick={() => setView('allArticles')} className="text-green-600 text-sm font-bold hover:underline">View All</button>
                    </div>
                    <div className="space-y-4">
                        {articleList.slice(0, 2).map(article => (
                            <div key={article.id} onClick={() => handleArticleClick(article.id)} className="bg-emerald-50/60 p-4 rounded-xl cursor-pointer hover:shadow-md transition-shadow">
                                <div className="font-bold text-gray-900">{article.title}</div>
                                <div className="text-sm text-gray-600 mt-1 line-clamp-2">{article.snippet}</div>
                                <div className="flex items-center mt-2 text-xs text-gray-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    {article.readTime} · {article.date}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Government Schemes Section */}
                <div>
                    <div className="flex justify-between items-center mb-3">
                        <h2 className="text-lg font-bold text-gray-800 flex items-center"><GovtSchemesIcon className="w-6 h-6 text-green-600 mr-2" />Government Schemes</h2>
                        <button onClick={() => onToolClick('govt-schemes')} className="text-green-600 text-sm font-bold hover:underline">View All</button>
                    </div>
                    <div className="bg-emerald-50/60 p-4 rounded-xl">
                        <h3 className="font-bold text-gray-900">PM-KISAN Scheme</h3>
                        <p className="text-sm text-gray-600 mt-1">Income support of ₹6,000/year for small farmers</p>
                        <a href="https://pmkisan.gov.in/" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-green-700 mt-2 inline-flex items-center hover:underline">
                            Learn More
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002 2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                        </a>
                    </div>
                </div>

                <MarketNews />

                {/* Need Personalized Advice Section */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                    <h2 className="text-lg font-bold text-gray-800 text-center">Need Personalized Advice?</h2>
                    <p className="text-sm text-gray-600 mt-1 mb-4 text-center">Connect with our agricultural experts for specific questions about your crops.</p>
                    <button onClick={() => onToolClick('expert-chat')} className="w-full bg-green-600 text-white p-3 rounded-lg font-bold flex items-center justify-center hover:bg-green-700 transition-colors">
                        <ExpertChatIcon className="w-5 h-5 mr-2" />Chat with Expert
                    </button>
                </div>
            </main>
        </div>
    );
};
