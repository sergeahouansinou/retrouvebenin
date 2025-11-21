
export enum ItemType {
  LOST = 'LOST',
  FOUND = 'FOUND'
}

export enum Category {
  DOCUMENT = 'Documents',
  ELECTRONICS = 'Électronique',
  KEYS = 'Clés',
  WALLET = 'Portefeuille',
  CLOTHING = 'Vêtements',
  ACCESSORIES = 'Accessoires',
  PETS = 'Animaux',
  VEHICLE = 'Véhicules',
  OTHER = 'Autre'
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'USER' | 'ADMIN';
}

export interface Item {
  id: string;
  userId: string; // Owner/Reporter ID
  type: ItemType;
  title: string;
  description: string;
  location: string;
  date: string;
  category: Category;
  images: string[]; // Array of images
  reward?: string; // Optional reward for lost items
  contactInfo: string;
  status: 'OPEN' | 'PENDING' | 'RESOLVED';
  createdAt: number;
}

export interface Message {
  id: string;
  itemId: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: number;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'MATCH' | 'MESSAGE' | 'SYSTEM';
  title: string;
  message: string;
  read: boolean;
  timestamp: number;
  relatedItemId?: string;
}

export interface AISuggestion {
  title: string;
  category: Category;
  summary: string;
}

export interface SearchFilters {
  query: string;
  type: 'ALL' | ItemType;
  category: string;
  location: string;
}
