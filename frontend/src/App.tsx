import { useState, useEffect, useRef } from 'react';
import SearchForm from './components/SearchForm';
import SearchResults from './components/SearchResults';
import PublicationDetail from './components/PublicationDetail';
import Stats from './components/Stats';
import type { SearchResult, Publication } from './types';
import { getStats, searchPublications } from './api';
import type { Stats as StatsType } from './types';
import './App.css';

interface SearchParams {
  q?: string;
  mondo_id?: string;
  mesh?: string;
  pmid?: string;
  page_size?: number;
}

function App() {
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selectedPublication, setSelectedPublication] = useState<Publication | null>(null);
  const [stats, setStats] = useState<StatsType | null>(null);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const searchParamsRef = useRef<SearchParams>({});

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const statsData = await getStats();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const executeSearch = async (params: SearchParams, page: number) => {
    setLoading(true);
    try {
      const response = await searchPublications({
        ...params,
        page,
        page_size: params.page_size || 20,
      });
      setSearchResults(response.results);
      setTotal(response.total);
      setCurrentPage(response.page);
      setSelectedPublication(null);
    } catch (error) {
      console.error('Search error:', error);
      alert('検索中にエラーが発生しました。');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchResults = (results: SearchResult[], totalCount: number, page: number, params: SearchParams) => {
    setSearchResults(results);
    setTotal(totalCount);
    setCurrentPage(page);
    setSelectedPublication(null);
    searchParamsRef.current = params;
  };

  const handlePageChange = (page: number) => {
    executeSearch(searchParamsRef.current, page);
  };

  const handleSelectPublication = (publication: Publication) => {
    setSelectedPublication(publication);
  };

  const handleBack = () => {
    setSelectedPublication(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>MondoLinker</h1>
        <p className="subtitle">PubMed文献 × Mondoオントロジー検索システム</p>
      </header>

      <main className="app-main">
        {!selectedPublication ? (
          <>
            <Stats stats={stats} />
            <SearchForm
              onSearch={handleSearchResults}
              onLoadingChange={setLoading}
            />
            {loading && <div className="loading">検索中...</div>}
            <SearchResults
              results={searchResults}
              total={total}
              currentPage={currentPage}
              pageSize={searchParamsRef.current.page_size || 20}
              onPageChange={handlePageChange}
              onSelectPublication={handleSelectPublication}
            />
          </>
        ) : (
          <PublicationDetail
            publication={selectedPublication}
            onBack={handleBack}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>&copy; 2024 MondoLinker</p>
      </footer>
    </div>
  );
}

export default App;

