'use client';

import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTags, faFolder } from '@fortawesome/free-solid-svg-icons';
import { faCalendarDays } from '@fortawesome/free-regular-svg-icons';
import dynamic from 'next/dynamic';
const Pagination = dynamic(() => import('react-js-pagination'), { ssr: false });
import axios from 'axios';
import dayjs from 'dayjs';
import { getErrorMessage } from '@/lib/apiError';
import { PAGE_SIZE, parsePage } from '@/lib/params';
import type { ApiResponse } from '@/types/api';
import type { ContentList, ContentSummary, TagInfo } from '@/types/content';
import type { Tag } from '@/types/tag';

export default function TagList() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [tagsError, setTagsError] = useState<string | null>(null);
  const [ctnt, setCtnt] = useState<ContentSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  // 게시물 목록 조회 실패 시 백엔드가 내려준 오류 문구. '게시물이 없습니다.'와 구분해 안내한다.
  const [error, setError] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const router = useRouter();

  // 선택한 태그와 페이지는 URL로만 정한다. 게시물을 봤다가 뒤로 와도 보던 페이지가 유지되고,
  // 전체 태그 조회가 실패해도 선택한 태그의 게시물은 볼 수 있다. 파라미터가 없으면(/tags) 전체 태그 목록을 보여준다.
  const tagNo = searchParams.get('tagNo');
  const tagName = searchParams.get('tagName');
  const page = parsePage(searchParams.get('page'));
  const selectedTag = useMemo(
    () => (tagNo && tagName ? { tagNo: Number(tagNo), tagName } : null),
    [tagNo, tagName]
  );

  useEffect(() => {
    axios
      .get<ApiResponse<Tag[]>>(`${process.env.NEXT_PUBLIC_BE_API_URL}/tags`)
      .then((response) => {
        // 게시물이 없는 태그(게시물 삭제 후 남은 태그)는 목록에 표시하지 않는다. (RightSideBar와 동일)
        setTags((response.data.data || []).filter((tag) => tag.count > 0));
      })
      .catch((err) => {
        setTagsError(getErrorMessage(err));
      });
  }, []);

  useEffect(() => {
    if (!selectedTag) return;
    setLoading(true);
    setError(null);

    axios
      .get<ApiResponse<ContentList>>(`${process.env.NEXT_PUBLIC_BE_API_URL}/tags/${selectedTag.tagNo}?page=${page}`)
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
  }, [selectedTag, page]);

  const tagUrl = (tag: TagInfo) =>
    `/tags?tagNo=${tag.tagNo}&tagName=${encodeURIComponent(tag.tagName)}`;

  const handleTagClick = (tag: TagInfo) => {
    router.push(tagUrl(tag));
  };

  const handleBack = () => {
    router.push('/tags');
  };

  const handlePageChange = (p: number) => {
    if (selectedTag) router.push(`${tagUrl(selectedTag)}&page=${p}`);
  };

  if (selectedTag) {
    return (
      <div className="col-md-10 col-lg-8 col-xl-7 list-section list-section-padded">
        <div className="tag-breadcrumb">
          <button className="breadcrumb-link" onClick={handleBack}>
            Tags
          </button>
          <span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-current">{selectedTag.tagName}</span>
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
          Tags
        </button>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-current">All</span>
      </div>
      <hr className="my-4" />
      {tagsError && <p>{tagsError}</p>}
      <div className="post-meta">
        {tags &&
          tags.map((e) => (
            <span
              key={e.tagNo}
              className="tag"
              onClick={() => handleTagClick(e)}
                          >
              {e.tagName} <span>{e.count}</span>
            </span>
          ))}
      </div>
    </div>
  );
}
