import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface User {
  id: string;
  email: string;
  name: string;
  is_premium: number;
  ai_credits: number;
}

export interface Book {
  id: string;
  user_id: string;
  title: string;
  author: string;
  cover_image?: string;
  theme: string;
  created_at: string;
  updated_at: string;
  pages?: Page[];
}

export interface Page {
  id: string;
  book_id: string;
  title: string;
  content: string;
  order_index: number;
  created_at: string;
  updated_at: string;
}
