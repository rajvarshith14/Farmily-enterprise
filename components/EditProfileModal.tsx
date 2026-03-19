
import React, { useState } from 'react';

interface EditProfileModalProps {
    user: any; 
    onClose: () => void;
    onSave: (updatedProfile: any) => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ user, onClose, onSave }) => {
    const [name, setName] = useState(user.name);
    const [location, setLocation] = useState(user.location);
    const [bio, setBio] = useState(user.bio || 'Experienced farmer specializing in organic cultivation.');
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        onSave({
            ...user,
            name,
            location,
            bio,
            profileImage: imagePreview || user.profileImage
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-xl w-full max-w-md shadow-lg">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="font-bold text-lg text-gray-800">Edit Profile</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 font-bold text-2xl">&times;</button>
                </div>
                <div className="p-6 space-y-4">
                    <div className="flex items-center space-x-4">
                        <img src={imagePreview || user.profileImage} alt="Profile Preview" className="w-20 h-20 rounded-full object-cover border-2 border-green-200" />
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Profile Picture</label>
                            <input type="file" accept="image/*" onChange={handleImageChange} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-800" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                        <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-800" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                        <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-800" />
                    </div>
                </div>
                <div className="flex justify-end p-4 bg-gray-50 rounded-b-xl space-x-3">
                    <button onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 font-bold">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-green-600 text-white font-bold">Save Changes</button>
                </div>
            </div>
        </div>
    );
};