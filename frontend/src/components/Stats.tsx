import type { Stats as StatsType } from '../types';
import './Stats.css';

interface StatsProps {
  stats: StatsType | null;
}

function Stats({ stats }: StatsProps) {
  if (!stats) {
    return null;
  }

  return (
    <div className="stats-container">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.total_publications.toLocaleString()}</div>
          <div className="stat-label">総文献数</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.total_annotations.toLocaleString()}</div>
          <div className="stat-label">総アノテーション数</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.unique_mondo_ids.toLocaleString()}</div>
          <div className="stat-label">ユニークMondo ID</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.unique_mesh_terms.toLocaleString()}</div>
          <div className="stat-label">ユニークMeSH用語</div>
        </div>
      </div>
    </div>
  );
}

export default Stats;

