'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import axios from 'axios';
import dayjs from 'dayjs';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTags, faFolder } from '@fortawesome/free-solid-svg-icons';
import { faCalendarDays } from '@fortawesome/free-regular-svg-icons';
import { getErrorMessage } from '@/lib/apiError';
import { PAGE_SIZE, parsePage } from '@/lib/params';
import type { ApiResponse } from '@/types/api';
import type { Category } from '@/types/category';
import type { CategoryInfo, ContentList, ContentSummary } from '@/types/content';

const Pagination = dynamic(() => import('react-js-pagination'), { ssr: false });

export default function CategoriesList() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [ctnt, setCtnt] = useState<ContentSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  // 게시물 목록 조회 실패 시 백엔드가 내려준 오류 문구. '게시물이 없습니다.'와 구분해 안내한다.
  const [error, setError] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const router = useRouter();

  // 선택한 카테고리와 페이지는 URL로만 정한다. 게시물을 봤다가 뒤로 와도 보던 페이지가 유지되고,
  // 전체 카테고리 조회가 실패해도 선택한 카테고리의 게시물은 볼 수 있다. 파라미터가 없으면 전체 목록을 보여준다.
  const cateNo = searchParams.get('cateNo');
  const cateName = searchParams.get('cateName');
  const page = parsePage(searchParams.get('page'));
  const selectedCategory = useMemo(
    () => (cateNo && cateName ? { cateNo: Number(cateNo), cateNm: cateName } : null),
    [cateNo, cateName]
  );

  useEffect(() => {
    axios
      .get<ApiResponse<Category[]>>(`${process.env.NEXT_PUBLIC_BE_API_URL}/categories`)
      .then((response) => {
        const data = response.data.data || [];
        const unique = data.filter((c, i, arr) => arr.findIndex((x) => x.cateNo === c.cateNo) === i);
        setCategories(unique);
      })
      .catch((err) => {
        setCategoriesError(getErrorMessage(err));
      });
  }, []);

  useEffect(() => {
    if (!selectedCategory) return;
    setLoading(true);
    setError(null);

    axios
      .get<ApiResponse<ContentList>>(`${process.env.NEXT_PUBLIC_BE_API_URL}/categories/${selectedCategory.cateNo}?page=${page}`)
      .then((response) => {
        const dataObj = response.data?.data;
        setCtnt(dataObj?.list || []);
        setTotal(dataObj?.totalCount || 0);
        setLoading(false);
      })
      .catch((err) => {
        setCtnt([]);
        setTotal(0);
        setError(getErrorMessage(err));
        setLoading(false);
      });
  }, [selectedCategory, page]);

  const categoryUrl = (category: CategoryInfo) =>
    `/categories?cateNo=${category.cateNo}&cateName=${encodeURIComponent(category.cateNm)}`;

  const handleCategoryClick = (category: CategoryInfo) => {
    router.push(categoryUrl(category));
  };

  const handleBack = () => {
    router.push('/categories');
  };

  const handlePageChange = (p: number) => {
    if (selectedCategory) router.push(`${categoryUrl(selectedCategory)}&page=${p}`);
  };

  if (selectedCategory) {
    return (
      <div className="col-md-10 col-lg-8 col-xl-7 list-section list-section-padded">
        <div className="tag-breadcrumb">
          <button className="breadcrumb-link" onClick={handleBack}>
            Categories
          </button>
          <span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-current">{selectedCategory.cateNm}</span>
          {!error && <span className="breadcrumb-count">{total}</span>}
        </div>
        <hr className="my-4" />
        <div className="list-content">
          {loading ? (
            <div className="spinner-wrap">
              <div className="spinner" />
            </div>
          ) : error ? (
            <p>{error}</p>
          ) : ctnt.length > 0 ? (
            ctnt.map((e) => (
              <div key={e.ctntNo} className="post-preview">
                <Link href={`/contents/${e.ctntNo}`}>
                  <h2 className="post-title">{e.title}</h2>
                  <h3 className="post-subtitle">{e.subTitle} . . .</h3>
                </Link>
                <div className="post-meta">
                  <p>
                    {e.category?.cateNm && (
                      <>
                        <FontAwesomeIcon icon={faFolder} />{' '}
                        <Link
                          href={`/categories?cateNo=${e.category.cateNo}&cateName=${encodeURIComponent(e.category.cateNm)}`}
                          className="tag-link"
                        >
                          {e.category.cateNm}
                        </Link>
                        <span style={{ marginRight: '0.75rem' }} />
                      </>
                    )}
                    {e.tags && e.tags.length > 0 && (
                      <>
                        <FontAwesomeIcon icon={faTags} />{' '}
                        {e.tags.map(function (tag, idx) {
                          return (
                            <span key={tag.tagNo}>
                              <Link
                                href={`/tags?tagNo=${tag.tagNo}&tagName=${encodeURIComponent(tag.tagName)}`}
                                className="tag-link"
                              >
                                {tag.tagName}
                              </Link>
                              {idx < e.tags.length - 1 && ', '}
                            </span>
                          );
                        })}
                      </>
                    )}
                  </p>
                  <p>
                    <FontAwesomeIcon icon={faCalendarDays} />{' '}
                    {dayjs(e.inpDttm).format('YYYY년 M월 D일 H시 m분')}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p>게시물이 없습니다.</p>
          )}
        </div>
        <div className="d-flex justify-content-center mb-4 pagnation">
          {!loading && total > 0 && (
            <Pagination
              activePage={page}
              itemsCountPerPage={PAGE_SIZE}
              totalItemsCount={Math.max(0, total)}
              pageRangeDisplayed={5}
              prevPageText={'‹'}
              nextPageText={'›'}
              onChange={handlePageChange}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="col-md-10 col-lg-8 col-xl-7 list-section list-section-padded">
      <div className="tag-breadcrumb">
        <button className="breadcrumb-link" onClick={handleBack}>
          Categories
        </button>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-current">All</span>
      </div>
      <hr className="my-4" />
      {categoriesError && <p>{categoriesError}</p>}
      <div className="cate-tree">
        {categories.map((e) => (
          <div key={e.cateNo}>
            <div className="cate-tree-row" onClick={() => handleCategoryClick(e)}>
              <span className="cate-tree-left">
                <FontAwesomeIcon icon={faFolder} className="cate-tree-icon" />
                <span className="cate-tree-name">{e.cateNm}</span>
                {e.ctntCount !== undefined && (
                  <span className="cate-tree-count">({e.ctntCount})</span>
                )}
              </span>
              <span className="cate-tree-right">
                {e.updDttm && (
                  <span className="cate-tree-date">
                    {dayjs(e.updDttm).format('YYYY. M. D.')}
                  </span>
                )}
              </span>
            </div>
            {e.categories && e.categories.length > 0 &&
              e.categories.map((sub, subIdx) => (
                <div
                  key={sub.cateNo}
                  className="cate-tree-row cate-tree-row--sub"
                  onClick={() => handleCategoryClick(sub)}
                >
                  <span className="cate-tree-left">
                    <span className="cate-tree-connector">
                      {subIdx === e.categories.length - 1 ? '└' : '├'}
                    </span>
                    <FontAwesomeIcon icon={faFolder} className="cate-tree-icon cate-tree-icon--sub" />
                    <span className="cate-tree-name">{sub.cateNm}</span>
                    {sub.ctntCount !== undefined && (
                      <span className="cate-tree-count">({sub.ctntCount})</span>
                    )}
                  </span>
                  <span className="cate-tree-right">
                    {sub.updDttm && (
                      <span className="cate-tree-date">
                        {dayjs(sub.updDttm).format('YYYY. M. D.')}
                      </span>
                    )}
                  </span>
                </div>
              ))
            }
          </div>
        ))}
      </div>
    </div>
  );
}
