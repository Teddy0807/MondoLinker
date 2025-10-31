export interface SearchResult {
  pmid: string;
  title: string;
  abstract: string;
  mondo_ids: string[];
  mondo_names: string[];
  mesh_terms: string[];
  score?: number;
}

export interface SearchResponse {
  total: number;
  results: SearchResult[];
  page: number;
  page_size: number;
}

export interface Publication {
  bibliographic_information: {
    pmid: string;
    title: string;
    abstract: string;
    mesh: Array<{
      id: string;
      label: string;
      subheadings?: Array<{
        id: string;
        label: string;
      }>;
    }>;
    publication_types: string[];
  };
  annotation: Array<{
    id: string;
    name: string;
    definition: string;
    synonyms: string[];
    xrefs: string[];
    subset: string[];
    annotation_info: Array<{
      text: string;
      start: string;
      end: string;
      from: string;
    }>;
  }>;
}

export interface Stats {
  total_publications: number;
  total_annotations: number;
  unique_mondo_ids: number;
  unique_mesh_terms: number;
}

