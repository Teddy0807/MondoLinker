from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import json
from pathlib import Path

app = FastAPI(title="MondoLinker API", version="1.0.0")

# CORS設定（フロントエンドからのアクセスを許可）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# データディレクトリのパス
DATA_DIR = Path(__file__).parent.parent / "data"

# データキャッシュ
_data_cache: Dict[str, Dict[str, Any]] = {}


class AnnotationInfo(BaseModel):
    text: str
    start: str
    end: str
    from_field: str = Field(alias="from")
    
    class Config:
        populate_by_name = True


class Annotation(BaseModel):
    id: str
    name: str
    definition: str
    synonyms: List[str]
    xrefs: List[str]
    subset: List[str]
    annotation_info: List[AnnotationInfo]


class MeshTerm(BaseModel):
    id: str
    label: str
    subheadings: Optional[List[Dict[str, str]]] = None


class BibliographicInformation(BaseModel):
    pmid: str
    title: str
    abstract: str
    mesh: List[MeshTerm]
    publication_types: List[str]


class Publication(BaseModel):
    bibliographic_information: BibliographicInformation
    annotation: List[Annotation]


class SearchResult(BaseModel):
    pmid: str
    title: str
    abstract: str
    mondo_ids: List[str]
    mondo_names: List[str]
    mesh_terms: List[str]
    score: Optional[float] = None


class SearchResponse(BaseModel):
    total: int
    results: List[SearchResult]
    page: int
    page_size: int


def load_all_publications() -> Dict[str, Dict[str, Any]]:
    """データディレクトリから全JSONファイルを読み込む"""
    global _data_cache
    
    if _data_cache:
        return _data_cache
    
    if not DATA_DIR.exists():
        return {}
    
    for json_file in DATA_DIR.glob("*.json"):
        try:
            with open(json_file, 'r', encoding='utf-8') as f:
                data = json.load(f)
                pmid = data.get('bibliographic_information', {}).get('pmid')
                if pmid:
                    _data_cache[pmid] = data
        except Exception as e:
            print(f"Error loading {json_file}: {e}")
    
    return _data_cache


def search_publications(
    query: Optional[str] = None,
    mondo_id: Optional[str] = None,
    mesh_term: Optional[str] = None,
    pmid: Optional[str] = None,
    limit: int = 20,
    offset: int = 0
) -> tuple[List[Dict[str, Any]], int]:
    """文献を検索する"""
    publications = load_all_publications()
    results = []
    
    # PMID指定の場合
    if pmid:
        if pmid in publications:
            pub = publications[pmid]
            bib_info = pub.get('bibliographic_information', {})
            annotations = pub.get('annotation', [])
            
            # 検索結果の整形（通常の検索と同じフォーマット）
            mondo_ids = [ann.get('id', '') for ann in annotations]
            mondo_names = [ann.get('name', '') for ann in annotations]
            mesh_terms = [mesh.get('label', '') for mesh in bib_info.get('mesh', [])]
            
            result = {
                'pmid': bib_info.get('pmid', ''),
                'title': bib_info.get('title', ''),
                'abstract': bib_info.get('abstract', ''),
                'mondo_ids': mondo_ids,
                'mondo_names': mondo_names,
                'mesh_terms': mesh_terms,
                'score': None,  # PMID検索はスコアなし
                '_full_data': pub  # 詳細表示用に全データも保持
            }
            return [result], 1
        return [], 0
    
    # 検索条件に一致する文献をフィルタリング
    for pub in publications.values():
        match = True
        score = 0.0
        
        bib_info = pub.get('bibliographic_information', {})
        annotations = pub.get('annotation', [])
        
        # クエリ検索（タイトル、要約）
        if query:
            query_lower = query.lower()
            title = bib_info.get('title', '').lower()
            abstract = bib_info.get('abstract', '').lower()
            
            if query_lower in title:
                score += 10.0
            if query_lower in abstract:
                score += 5.0
            
            if query_lower not in title and query_lower not in abstract:
                match = False
        
        # Mondo ID検索
        if mondo_id:
            mondo_match = False
            for ann in annotations:
                if ann.get('id') == mondo_id:
                    mondo_match = True
                    score += 20.0
                    break
            if not mondo_match:
                match = False
        
        # MeSH検索
        if mesh_term:
            mesh_match = False
            mesh_lower = mesh_term.lower()
            for mesh in bib_info.get('mesh', []):
                if mesh_lower in mesh.get('label', '').lower():
                    mesh_match = True
                    score += 15.0
                    break
            if not mesh_match:
                match = False
        
        if match:
            # 検索結果の整形
            mondo_ids = [ann.get('id', '') for ann in annotations]
            mondo_names = [ann.get('name', '') for ann in annotations]
            mesh_terms = [mesh.get('label', '') for mesh in bib_info.get('mesh', [])]
            
            result = {
                'pmid': bib_info.get('pmid', ''),
                'title': bib_info.get('title', ''),
                'abstract': bib_info.get('abstract', ''),
                'mondo_ids': mondo_ids,
                'mondo_names': mondo_names,
                'mesh_terms': mesh_terms,
                'score': score,
                '_full_data': pub  # 詳細表示用に全データも保持
            }
            results.append(result)
    
    # スコアでソート（降順）
    results.sort(key=lambda x: x.get('score', 0), reverse=True)
    
    # ページネーション
    total = len(results)
    results = results[offset:offset + limit]
    
    return results, total


@app.get("/")
async def root():
    """ルートエンドポイント"""
    return {"message": "MondoLinker API", "version": "1.0.0"}


@app.get("/api/search", response_model=SearchResponse)
async def search(
    q: Optional[str] = Query(None, description="検索クエリ（タイトル、要約）"),
    mondo_id: Optional[str] = Query(None, description="Mondo ID"),
    mesh: Optional[str] = Query(None, description="MeSH用語"),
    pmid: Optional[str] = Query(None, description="PubMed ID"),
    page: int = Query(1, ge=1, description="ページ番号"),
    page_size: int = Query(20, ge=1, le=100, description="1ページあたりの結果数")
):
    """文献を検索する"""
    offset = (page - 1) * page_size
    
    results, total = search_publications(
        query=q,
        mondo_id=mondo_id,
        mesh_term=mesh,
        pmid=pmid,
        limit=page_size,
        offset=offset
    )
    
    # 検索結果から_full_dataを除外
    search_results = []
    for r in results:
        search_result = SearchResult(
            pmid=r['pmid'],
            title=r['title'],
            abstract=r['abstract'],
            mondo_ids=r['mondo_ids'],
            mondo_names=r['mondo_names'],
            mesh_terms=r['mesh_terms'],
            score=r.get('score')
        )
        search_results.append(search_result)
    
    return SearchResponse(
        total=total,
        results=search_results,
        page=page,
        page_size=page_size
    )


@app.get("/api/publication/{pmid}", response_model=Publication)
async def get_publication(pmid: str):
    """PMIDで指定された文献の詳細を取得する"""
    publications = load_all_publications()
    
    if pmid not in publications:
        raise HTTPException(status_code=404, detail="Publication not found")
    
    return publications[pmid]


@app.get("/api/stats")
async def get_stats():
    """データベースの統計情報を取得する"""
    publications = load_all_publications()
    
    total_publications = len(publications)
    total_annotations = sum(len(pub.get('annotation', [])) for pub in publications.values())
    
    mondo_ids = set()
    for pub in publications.values():
        for ann in pub.get('annotation', []):
            mondo_ids.add(ann.get('id', ''))
    
    mesh_terms = set()
    for pub in publications.values():
        for mesh in pub.get('bibliographic_information', {}).get('mesh', []):
            mesh_terms.add(mesh.get('label', ''))
    
    return {
        "total_publications": total_publications,
        "total_annotations": total_annotations,
        "unique_mondo_ids": len(mondo_ids),
        "unique_mesh_terms": len(mesh_terms)
    }

