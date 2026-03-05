import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Camera, Mic, Square, Check, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { saveAnimalLocal } from '../lib/db';

const ai = new GoogleGenAI({ apiKey: (import.meta as any).env?.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY });

export default function AddAnimalModal({ onClose, x, y }: { onClose: () => void, x: number, y: number }) {
  const [step, setStep] = useState(1); // 1: Image, 2: Name, 3: Sound
  const [image, setImage] = useState<string | null>(null);
  const [realName, setRealName] = useState('');
  const [customName, setCustomName] = useState('');
  const [soundData, setSoundData] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const user = useStore(state => state.user);
  const addAnimal = useStore(state => state.addAnimal);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setImage(base64);
      setLoading(true);

      try {
        const base64Data = base64.split(',')[1];
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-pro-preview',
          contents: {
            parts: [
              { inlineData: { data: base64Data, mimeType: file.type } },
              { text: 'Identify this animal. Respond with ONLY the common name of the animal.' }
            ]
          }
        });
        
        const name = response.text?.trim() || 'Unknown Animal';
        setRealName(name);
        setCustomName(name);
        setStep(2);
      } catch (err) {
        console.error('Failed to analyze image', err);
        setRealName('Unknown Animal');
        setCustomName('Unknown Animal');
        setStep(2);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          setSoundData(reader.result as string);
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSave = async () => {
    if (!user || !image || !soundData) return;

    const newAnimal = {
      id: Date.now(), // Temp ID
      user_id: user.id,
      x,
      y,
      real_name: realName,
      custom_name: customName,
      sound_data: soundData,
      image_data: image,
    };

    addAnimal(newAnimal);
    await saveAnimalLocal(newAnimal);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600">
          <X size={24} />
        </button>

        <h2 className="text-2xl font-bold mb-6 text-zinc-800">Add an Animal</h2>

        {step === 1 && (
          <div className="text-center space-y-6">
            <p className="text-zinc-600">Upload a photo of the animal you want to add to the map.</p>
            <label className="cursor-pointer inline-flex items-center justify-center w-full h-48 border-2 border-dashed border-zinc-300 rounded-xl hover:bg-zinc-50 transition">
              <div className="flex flex-col items-center text-zinc-500">
                <Camera size={48} className="mb-2" />
                <span>Click to upload image</span>
              </div>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={loading} />
            </label>
            {loading && <p className="text-indigo-600 animate-pulse">Analyzing image...</p>}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="flex justify-center">
              <img src={image!} alt="Animal" className="w-32 h-32 object-cover rounded-xl shadow-md" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">AI Detected Name</label>
              <input type="text" disabled value={realName} className="w-full bg-zinc-100 border border-zinc-300 rounded-xl px-4 py-2 text-zinc-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Custom Name (Optional)</label>
              <input 
                type="text" 
                value={customName} 
                onChange={e => setCustomName(e.target.value)} 
                className="w-full border border-zinc-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none" 
              />
            </div>
            <button onClick={() => setStep(3)} className="w-full bg-indigo-600 text-white rounded-xl py-2 font-medium hover:bg-indigo-700">
              Next: Record Sound
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="text-center space-y-6">
            <p className="text-zinc-600">Record the sound this animal makes!</p>
            
            <div className="flex justify-center">
              {!isRecording ? (
                <button onClick={startRecording} className="w-24 h-24 rounded-full bg-red-100 text-red-600 flex items-center justify-center hover:bg-red-200 transition">
                  <Mic size={40} />
                </button>
              ) : (
                <button onClick={stopRecording} className="w-24 h-24 rounded-full bg-red-600 text-white flex items-center justify-center animate-pulse">
                  <Square size={32} fill="currentColor" />
                </button>
              )}
            </div>

            {soundData && (
              <div className="space-y-4">
                <audio src={soundData} controls className="w-full" />
                <button onClick={handleSave} className="w-full bg-green-600 text-white rounded-xl py-2 font-medium hover:bg-green-700 flex items-center justify-center gap-2">
                  <Check size={20} /> Add to Map
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
