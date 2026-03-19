import React, { useState } from 'react';
import { useTranslation } from '../contexts/LanguageContext';
import { CameraIcon } from './Icons';

interface ShareStoryModalProps {
    onClose: () => void;
    allCrops: { [key: string]: string[] };
}

export const ShareStoryModal: React.FC<ShareStoryModalProps> = ({ onClose, allCrops }) => {
    const { t } = useTranslation();
    const [cropType, setCropType] = useState('Tomato');
    const [experience, setExperience] = useState('');
    const [photo, setPhoto] = useState<string | null>(null);

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhoto(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!experience.trim()) {
            alert('Please share your experience.');
            return;
        }
        // In a real app, you would send this data to a server
        console.log({ cropType, experience, photo });
        alert(t('shareStory.successMessage'));
        onClose();
    };
    
    const cropOptions = Object.values(allCrops).flat();

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-xl w-full max-w-md">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="font-bold text-lg text-gray-800">{t('shareStory.title')}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl font-bold">&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label htmlFor="cropType" className="block text-sm font-medium text-gray-700 mb-1">{t('shareStory.cropType')}</label>
                        <select
                            id="cropType"
                            value={cropType}
                            onChange={(e) => setCropType(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50"
                        >
                            {cropOptions.map(crop => <option key={crop} value={crop}>{crop}</option>)}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-1">{t('shareStory.yourExperience')}</label>
                        <textarea
                            id="experience"
                            rows={5}
                            value={experience}
                            onChange={(e) => setExperience(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50"
                            placeholder={t('shareStory.experiencePlaceholder')}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('shareStory.uploadPhoto')}</label>
                        <div className="relative mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                            <div className="space-y-1 text-center">
                                {photo ? (
                                    <img src={photo} alt="Preview" className="mx-auto h-24 w-auto rounded-md" />
                                ) : (
                                    <>
                                        <CameraIcon className="mx-auto h-12 w-12 text-gray-400" />
                                        <p className="text-sm text-gray-600">{t('shareStory.tapToUpload')}</p>
                                    </>
                                )}
                            </div>
                            <input
                                id="file-upload"
                                name="file-upload"
                                type="file"
                                accept="image/*"
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                onChange={handlePhotoChange}
                            />
                        </div>
                    </div>
                    
                    <button
                        type="submit"
                        className="w-full p-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700"
                    >
                        {t('shareStory.button')}
                    </button>
                </form>
            </div>
        </div>
    );
};
