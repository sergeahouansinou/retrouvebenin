
import React, { useState, useRef } from 'react';
import { ItemType, Category, Item } from '../types';
import { analyzeItemContent } from '../services/geminiService';
import { Upload, Loader2, MapPin, Sparkles, X, Gift } from 'lucide-react';

interface ReportFormProps {
  type: ItemType;
  userId: string;
  onSubmit: (item: Omit<Item, 'id' | 'createdAt' | 'status'>) => void;
  onCancel: () => void;
}

export const ReportForm: React.FC<ReportFormProps> = ({ type, userId, onSubmit, onCancel }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState<Category>(Category.OTHER);
  const [contactInfo, setContactInfo] = useState('');
  const [imageFile, setImageFile] = useState<string | null>(null); // Primary image for AI
  const [reward, setReward] = useState('');
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isLost = type === ItemType.LOST;
  const themeColor = isLost ? 'rose' : 'emerald';

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageFile(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAIAnalyze = async () => {
    if (!description && !imageFile) {
      alert("Veuillez ajouter une description ou une photo pour que l'IA puisse vous aider.");
      return;
    }

    setIsAnalyzing(true);
    try {
      const suggestion = await analyzeItemContent(description, imageFile || undefined);
      
      if (suggestion) {
        if (suggestion.title) setTitle(suggestion.title);
        const foundCategory = Object.values(Category).find(c => c === suggestion.category) as Category;
        if (foundCategory) setCategory(foundCategory);
        
        // If description is empty or very short, auto-fill it (optional strategy)
        if (description.length < 5 && suggestion.summary) {
            setDescription(suggestion.summary);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      type,
      userId,
      title,
      description,
      location,
      date,
      category,
      contactInfo,
      images: imageFile ? [imageFile] : [],
      reward: reward || undefined,
    });
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden my-8">
      <div className={`bg-${themeColor}-600 p-6 text-white text-center relative overflow-hidden`}>
         <div className="absolute top-0 left-0 w-full h-full bg-white opacity-10 transform -skew-y-6 origin-top-left scale-150"></div>
         <h2 className="text-3xl font-bold relative z-10">
          {isLost ? 'Déclarer une Perte' : 'Déclarer une Trouvaille'}
        </h2>
        <p className="text-${themeColor}-100 mt-2 relative z-10 opacity-90">
          Aidez la communauté à vous aider. Soyez précis.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        
        {/* Top Section: Image & AI */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Photo principale</label>
                <div 
                    className={`border-2 border-dashed border-${themeColor}-100 bg-${themeColor}-50/30 rounded-2xl h-48 flex flex-col items-center justify-center text-center hover:bg-${themeColor}-50 transition-colors cursor-pointer relative overflow-hidden group`}
                    onClick={() => fileInputRef.current?.click()}
                >
                    {imageFile ? (
                    <img src={imageFile} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                    <>
                        <div className={`w-12 h-12 bg-${themeColor}-100 rounded-full flex items-center justify-center mb-3 text-${themeColor}-600`}>
                        <Upload className="w-6 h-6" />
                        </div>
                        <p className="text-xs text-gray-500 font-medium px-4">Appuyez pour ajouter une photo</p>
                    </>
                    )}
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImageUpload} 
                        className="hidden" 
                        accept="image/*"
                    />
                    {imageFile && (
                    <button 
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setImageFile(null); }}
                        className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full hover:bg-red-500 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                    )}
                </div>
            </div>

            <div className="md:col-span-8 flex flex-col">
                <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-semibold text-gray-700">Description</label>
                    <button
                        type="button"
                        onClick={handleAIAnalyze}
                        disabled={isAnalyzing || (!imageFile && !description)}
                        className="text-xs flex items-center text-indigo-600 hover:text-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed font-medium bg-indigo-50 px-3 py-1 rounded-full transition-colors"
                    >
                        {isAnalyzing ? (
                            <>
                                <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
                                Analyse...
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-3 h-3 mr-1.5" />
                                Remplir avec l'IA
                            </>
                        )}
                    </button>
                </div>
                <textarea
                    rows={6}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Décrivez l'objet en détail (couleur, marque, signes distinctifs...)"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:bg-white transition-all resize-none"
                />
            </div>
        </div>

        <hr className="border-gray-100" />

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Titre de l'annonce</label>
                <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Portefeuille cuir noir - Quartier Haie Vive"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                />
            </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Catégorie</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            >
              {Object.values(Category).map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Lieu (Ville, Quartier)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex: Cotonou, Cadjehoun"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Contact (Visible par tous)</label>
            <input
              type="text"
              required
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="+229 ..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>

          {/* Reward Field - Only for Lost items */}
          {isLost && (
             <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-amber-600 mb-1 flex items-center">
                    <Gift className="w-4 h-4 mr-1" />
                    Récompense (Optionnel)
                </label>
                <input
                    type="text"
                    value={reward}
                    onChange={(e) => setReward(e.target.value)}
                    placeholder="Ex: 10.000 FCFA"
                    className="w-full rounded-xl border-2 border-amber-100 bg-amber-50/30 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all placeholder-amber-300 text-amber-900"
                />
             </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-4 pt-6 border-t border-gray-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-8 py-3 rounded-xl text-gray-600 font-medium hover:bg-gray-100 transition-colors"
          >
            Annuler
          </button>
          <button
            type="submit"
            className={`px-8 py-3 rounded-xl text-white font-bold shadow-lg shadow-${themeColor}-200 hover:shadow-xl hover:-translate-y-0.5 transition-all transform ${isLost ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
          >
            Publier l'annonce
          </button>
        </div>
      </form>
    </div>
  );
};
