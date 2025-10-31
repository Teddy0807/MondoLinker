import type { Publication } from '../types';
import './PublicationDetail.css';

interface PublicationDetailProps {
  publication: Publication;
  onBack: () => void;
}

function PublicationDetail({ publication, onBack }: PublicationDetailProps) {
  const { bibliographic_information, annotation } = publication;

  return (
    <div className="publication-detail">
      <button className="btn-back" onClick={onBack}>
        ← 検索結果に戻る
      </button>

      <div className="detail-card">
        <div className="detail-header">
          <h1 className="detail-title">{bibliographic_information.title}</h1>
          <div className="detail-pmid-container">
            <a
              href={`https://pubmed.ncbi.nlm.nih.gov/${bibliographic_information.pmid}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="detail-pmid-link"
            >
              PMID: {bibliographic_information.pmid}
            </a>
            <a
              href={`https://pubmed.ncbi.nlm.nih.gov/${bibliographic_information.pmid}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pubmed-detail"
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
          </div>
        </div>

        <div className="detail-section">
          <h2 className="section-title">要約</h2>
          <p className="detail-abstract">{bibliographic_information.abstract}</p>
        </div>

        {bibliographic_information.mesh.length > 0 && (
          <div className="detail-section">
            <h2 className="section-title">MeSH用語</h2>
            <div className="mesh-list">
              {bibliographic_information.mesh.map((mesh, idx) => (
                <div key={idx} className="mesh-item">
                  <span className="mesh-id">{mesh.id}</span>
                  <span className="mesh-label">{mesh.label}</span>
                  {mesh.subheadings && mesh.subheadings.length > 0 && (
                    <div className="mesh-subheadings">
                      {mesh.subheadings.map((sub, subIdx) => (
                        <span key={subIdx} className="mesh-subheading">
                          {sub.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {annotation.length > 0 && (
          <div className="detail-section">
            <h2 className="section-title">Mondoアノテーション</h2>
            <div className="annotation-list">
              {annotation.map((ann, idx) => (
                <div key={idx} className="annotation-item">
                  <div className="annotation-header">
                    <h3 className="annotation-name">{ann.name}</h3>
                    <span className="annotation-id">{ann.id}</span>
                  </div>
                  <p className="annotation-definition">{ann.definition}</p>

                  {ann.synonyms.length > 0 && (
                    <div className="annotation-synonyms">
                      <strong>同義語: </strong>
                      {ann.synonyms.join(', ')}
                    </div>
                  )}

                  {ann.xrefs.length > 0 && (
                    <div className="annotation-xrefs">
                      <strong>外部参照: </strong>
                      <div className="xref-list">
                        {ann.xrefs.map((xref, xrefIdx) => (
                          <span key={xrefIdx} className="xref-tag">{xref}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {ann.annotation_info.length > 0 && (
                    <div className="annotation-info">
                      <strong>出現箇所:</strong>
                      <ul>
                        {ann.annotation_info.map((info, infoIdx) => (
                          <li key={infoIdx}>
                            「{info.text}」 ({info.from}, 位置: {info.start}-{info.end})
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="detail-section">
          <h2 className="section-title">公開タイプ</h2>
          <div className="publication-types">
            {bibliographic_information.publication_types.map((type, idx) => (
              <span key={idx} className="pub-type">{type}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PublicationDetail;

