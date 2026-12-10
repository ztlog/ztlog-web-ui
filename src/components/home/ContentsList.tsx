'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import axios from 'axios';
import dayjs from 'dayjs';
import { useRouter, useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTags, faFolder } from '@fortawesome/free-solid-svg-icons';
import { faCalendarDays } from '@fortawesome/free-regular-svg-icons';
import { useEffect, useState } from 'react';
import { parsePage, PAGE_SIZE } from '@/lib/params';
import { getErrorMessage } from '@/lib/apiError';
import type { ApiResponse } from '@/types/api';
import type { ContentList, ContentSummary } from '@/types/content';

const Pagination = dynamic(() => import('react-js-pagination'), { ssr: false });

export default function ContentsList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = parsePage(searchParams.get('page'));

  const [ctnt, setCtnt] = useState<ContentSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  // 게시물 목록 조회 실패 시 백엔드가 내려준 오류 문구. '게시물이 없습니다.'와 구분해 안내한다.
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    axios
      .get<ApiResponse<ContentList>>(`${process.env.NEXT_PUBLIC_BE_API_URL}/contents?page=${page}`)
      .then((response) => {
        const dataObj = response.data?.data;
        const list = dataObj?.list || [];
        const totalCount = dataObj?.totalCount || 0;

        setCtnt(list);
        setTotal(totalCount);
        setLoading(false);
      })
      .catch((err) => {
        setCtnt([]);
        setTotal(0);
        setError(getErrorMessage(err));
        setLoading(false);
      });
  }, [page]);

  const handlePageChange = (p: number) => {
    router.push(`/?page=${p}`);
  };

  return (
    <div className="col-md-10 col-lg-8 col-xl-7 list-section">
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
                <h3 className="post-subtitle">{e.subTitle} ...</h3>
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
                      <span className="me-2" />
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
