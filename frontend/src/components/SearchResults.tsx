import { useState } from 'react';
import { getPublication } from '../api';
import type { SearchResult, Publication } from '../types';
import './SearchResults.css';

interface SearchResultsProps {
  results: SearchResult[];
  total: number;
  currentPage: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onSelectPublication: (publication: Publication) => void;
}

function SearchResults({
  results,
  total,
  currentPage,
  pageSize = 20,
  onPageChange,
  onSelectPublication,
}: SearchResultsProps) {
  const [loading, setLoading] = useState<string | null>(null);

  const handleSelect = async (pmid: string) => {
    setLoading(pmid);
    try {
      const publication = await getPublication(pmid);
      onSelectPublication(publication);
    } catch (error) {
      console.error('Failed to load publication:', error);
      alert('文献の読み込みに失敗しました。');
    } finally {
      setLoading(null);
    }
  };

  const totalPages = Math.ceil(total / pageSize);

  if (results.length === 0) {
    return (
      <div className="search-results-empty">
        <p>検索結果がありません。</p>
      </div>
    );
  }

  return (
    <div className="search-results">
      <div className="search-results-header">
        <h2>検索結果: {total}件</h2>
      </div>

      <div className="results-list">
        {results.map((result) => (
          <div key={result.pmid} className="result-card">
            <div className="result-header">
              <h3 className="result-title">{result.title}</h3>
              <a
                href={`https://pubmed.ncbi.nlm.nih.gov/${result.pmid}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="result-pmid-link"
              >
                PMID: {result.pmid}
              </a>
            </div>

            <div className="result-abstract">
              {result.abstract.length > 300
                ? `${result.abstract.substring(0, 300)}...`
                : result.abstract}
            </div>

            {result.mondo_names.length > 0 && (
              <div className="result-tags">
                <span className="tag-label">Mondo:</span>
                {result.mondo_names.map((name, idx) => (
                  <span key={idx} className="tag tag-mondo">
                    {name}
                  </span>
                ))}
              </div>
            )}

            {result.mesh_terms.length > 0 && (
              <div className="result-tags">
                <span className="tag-label">MeSH:</span>
                {result.mesh_terms.slice(0, 5).map((term, idx) => (
                  <span key={idx} className="tag tag-mesh">
                    {term}
                  </span>
                ))}
                {result.mesh_terms.length > 5 && (
                  <span className="tag-more">+{result.mesh_terms.length - 5}</span>
                )}
              </div>
            )}

            <div className="result-actions">
              <a
                href={`https://pubmed.ncbi.nlm.nih.gov/${result.pmid}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pubmed"
              >
                PubMedで見る
                <svg
                  className="external-link-icon"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M10 2H13.5C13.7761 2 14 2.22386 14 2.5V13.5C14 13.7761 13.7761 14 13.5 14H2.5C2.22386 14 2 13.7761 2 13.5V2.5C2 2.22386 2.22386 2 2.5 2H6"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M9 7L13.5 2.5M13.5 2.5H10M13.5 2.5V6"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
              <button
                className="btn-detail"
                onClick={() => handleSelect(result.pmid)}
                disabled={loading === result.pmid}
              >
                {loading === result.pmid ? '読み込み中...' : '詳細を見る'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="pagination-btn"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            前へ
          </button>
          <span className="pagination-info">
            ページ {currentPage} / {totalPages}
          </span>
          <button
            className="pagination-btn"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            次へ
          </button>
        </div>
      )}
    </div>
  );
}

export default SearchResults;

