import { useState } from 'react';
import { searchPublications } from '../api';
import type { SearchResponse } from '../types';
import './SearchForm.css';

interface SearchParams {
  q?: string;
  mondo_id?: string;
  mesh?: string;
  pmid?: string;
  page_size?: number;
}

interface SearchFormProps {
  onSearch: (results: SearchResponse['results'], total: number, page: number, params: SearchParams) => void;
  onLoadingChange: (loading: boolean) => void;
}

function SearchForm({ onSearch, onLoadingChange }: SearchFormProps) {
  const [query, setQuery] = useState('');
  const [mondoId, setMondoId] = useState('');
  const [meshTerm, setMeshTerm] = useState('');
  const [pmid, setPmid] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const handleSearch = async (searchPage: number = 1) => {
    if (!query && !mondoId && !meshTerm && !pmid) {
      alert('少なくとも1つの検索条件を入力してください。');
      return;
    }

    onLoadingChange(true);
    try {
      const response = await searchPublications({
        q: query || undefined,
        mondo_id: mondoId || undefined,
        mesh: meshTerm || undefined,
        pmid: pmid || undefined,
        page: searchPage,
        page_size: pageSize,
      });

      const params: SearchParams = {
        q: query || undefined,
        mondo_id: mondoId || undefined,
        mesh: meshTerm || undefined,
        pmid: pmid || undefined,
        page_size: pageSize,
      };
      onSearch(response.results, response.total, response.page, params);
      setPage(response.page);
    } catch (error) {
      console.error('Search error:', error);
      alert('検索中にエラーが発生しました。');
    } finally {
      onLoadingChange(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(1);
  };

  const handleClear = () => {
    setQuery('');
    setMondoId('');
    setMeshTerm('');
    setPmid('');
    setPage(1);
    onSearch([], 0, 1);
  };

  return (
    <div className="search-form-container">
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-form-grid">
          <div className="form-group">
            <label htmlFor="query">キーワード検索</label>
            <input
              type="text"
              id="query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="タイトル・要約を検索"
            />
          </div>

          <div className="form-group">
            <label htmlFor="mondo-id">Mondo ID</label>
            <input
              type="text"
              id="mondo-id"
              value={mondoId}
              onChange={(e) => setMondoId(e.target.value)}
              placeholder="例: MONDO:0011122"
            />
          </div>

          <div className="form-group">
            <label htmlFor="mesh">MeSH用語</label>
            <input
              type="text"
              id="mesh"
              value={meshTerm}
              onChange={(e) => setMeshTerm(e.target.value)}
              placeholder="例: Obesity"
            />
          </div>

          <div className="form-group">
            <label htmlFor="pmid">PubMed ID</label>
            <input
              type="text"
              id="pmid"
              value={pmid}
              onChange={(e) => setPmid(e.target.value)}
              placeholder="例: 27471819"
            />
          </div>
        </div>

        <div className="form-options">
          <div className="form-group-inline">
            <label htmlFor="page-size">表示件数:</label>
            <select
              id="page-size"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            検索
          </button>
          <button type="button" onClick={handleClear} className="btn btn-secondary">
            クリア
          </button>
        </div>
      </form>
    </div>
  );
}

export default SearchForm;

