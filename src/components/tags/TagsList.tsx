'use client';

import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTags, faFolder } from '@fortawesome/free-solid-svg-icons';
import { faCalendarDays } from '@fortawesome/free-regular-svg-icons';
import dynamic from 'next/dynamic';
const Pagination = dynamic(() => import('react-js-pagination'), { ssr: false });
import axios from 'axios';
import dayjs from 'dayjs';

export default function TagList() {
  const [tags, setTags] = useState<any[]>([]);
  const [selectedTag, setSelectedTag] = useState<any>(null);
  const [ctnt, setCtnt] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    axios
      .get(`${process.env.NEXT_PUBLIC_BE_API_URL}/tags`)
      .then((response) => {
        setTags(response.data.data);

        const tagNo = searchParams?.get('tagNo');
        const tagName = searchParams?.get('tagName');
        // 다른 태그로 이동하면 1페이지부터, 파라미터가 없으면(/tags) 전체 태그 목록으로 돌아간다.
        setPage(1);
        setSelectedTag(tagNo && tagName ? { tagNo: Number(tagNo), tagName } : null);
      })
      .catch(function (error) {
        console.log(error);
      });
  }, [searchParams?.toString()]);

  useEffect(() => {
    if (!selectedTag) return;
    setLoading(true);

    axios
      .get(`${process.env.NEXT_PUBLIC_BE_API_URL}/tags/${selectedTag.tagNo}?page=${page}`)
      .then((response) => {
        const dataObj = response.data?.data || {};
        setCtnt(dataObj?.list || []);
        setTotal(dataObj?.totalCount || 0);
        setLoading(false);
      })
      .catch(() => {
        setCtnt([]);
        setTotal(0);
        setLoading(false);
      });
  }, [selectedTag, page]);

  const handleTagClick = (tag: any) => {
    router.push(`/tags?tagNo=${tag.tagNo}&tagName=${encodeURIComponent(tag.tagName)}`);
  };

  const handleBack = () => {
    router.push('/tags');
  };

  const handlePageChange = (page: any) => {
    setPage(page);
  };

  if (selectedTag) {
    return (
      <div className="col-md-10 col-lg-8 col-xl-7 list-section list-section-padded">
        <div className="tag-breadcrumb">
          <span className="breadcrumb-link" onClick={handleBack}>
            Tags
          </span>
          <span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-current">{selectedTag.tagName}</span>
          <span className="breadcrumb-count">{total}</span>
        </div>
        <hr className="my-4" />
        <div className="list-content">
          {loading ? (
            <div className="spinner-wrap">
              <div className="spinner" />
            </div>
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
                        {e.tags.map(function (tag: any, idx: number) {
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
                    {dayjs(e.inpDttm).format('YYYY년 M월 D일 h시 m분')}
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
              itemsCountPerPage={5}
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
        <span className="breadcrumb-link" onClick={handleBack}>
          Tags
        </span>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-current">All</span>
      </div>
      <hr className="my-4" />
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
