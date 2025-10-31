import axios from 'axios';
import type { SearchResponse, Publication, Stats } from './types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const searchPublications = async (
  params: {
    q?: string;
    mondo_id?: string;
    mesh?: string;
    pmid?: string;
    page?: number;
    page_size?: number;
  }
): Promise<SearchResponse> => {
  const response = await api.get<SearchResponse>('/search', { params });
  return response.data;
};

export const getPublication = async (pmid: string): Promise<Publication> => {
  const response = await api.get<Publication>(`/publication/${pmid}`);
  return response.data;
};

export const getStats = async (): Promise<Stats> => {
  const response = await api.get<Stats>('/stats');
  return response.data;
};

