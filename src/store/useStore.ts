import { create } from 'zustand';

interface User {
  id: number;
  username: string;
  country: string;
  is_admin: boolean;
}

interface Animal {
  id: number;
  user_id: number;
  x: number;
  y: number;
  real_name: string;
  custom_name: string;
  sound_data: string;
  image_data: string;
}

interface GameState {
  user: User | null;
  setUser: (user: User | null) => void;
  animals: Animal[];
  setAnimals: (animals: Animal[]) => void;
  addAnimal: (animal: Animal) => void;
  isOnline: boolean;
  setOnline: (status: boolean) => void;
}

export const useStore = create<GameState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  animals: [],
  setAnimals: (animals) => set({ animals }),
  addAnimal: (animal) => set((state) => ({ animals: [...state.animals, animal] })),
  isOnline: navigator.onLine,
  setOnline: (status) => set({ isOnline: status }),
}));

window.addEventListener('online', () => useStore.getState().setOnline(true));
window.addEventListener('offline', () => useStore.getState().setOnline(false));
