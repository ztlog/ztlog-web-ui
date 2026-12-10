'use client';

import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTags, faFolder, faLink, faCheck } from '@fortawesome/free-solid-svg-icons';
import { faCalendarDays } from '@fortawesome/free-regular-svg-icons';
import { useState } from 'react';
import MarkdownPreview from '@uiw/react-markdown-preview';
import Comments from './Comments';
import dayjs from 'dayjs';
import { useTheme } from '@/contexts';
import { appendSanitize } from '@/lib/markdownSanitize';
import type { ContentDetail } from '@/types/content';

// 게시물은 서버(app/contents/[id]/page.tsx)에서 조회해 넘겨받는다. 없는 글·조회 실패는 서버에서 처리한다.
export default function ContentsSection({ post }: { post: ContentDetail }) {
  const { theme } = useTheme();

  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      alert('링크 복사에 실패했습니다.');
    });
  };

  return (
    <div className="col-md-10 col-lg-8 col-xl-7">
      <div className="article">
        <div className="post-header">
          <h1>{post.title}</h1>
          <hr className="my-4" />
        </div>

        <div className="content-box">
          <br />
          <MarkdownPreview
            source={post.body}
            pluginsFilter={appendSanitize}
            wrapperElement={{ 'data-color-mode': theme }}
          />
          <br />
        </div>
        <div className="post-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            {post.category?.cateNm && (
              <p className="meta">
                <FontAwesomeIcon icon={faFolder} />{' '}
                <Link
                  href={`/categories?cateNo=${post.category.cateNo}&cateName=${encodeURIComponent(post.category.cateNm)}`}
                  className="tag-link"
                >
                  {post.category.cateNm}
                </Link>
              </p>
            )}
            {post.tags && post.tags.length > 0 && (
              <p className="meta">
                <FontAwesomeIcon icon={faTags} />{' '}
                {post.tags.map(function (el, idx) {
                  return (
                    <span key={el.tagNo}>
                      <Link
                        href={`/tags?tagNo=${el.tagNo}&tagName=${encodeURIComponent(el.tagName)}`}
                        className="tag-link"
                      >
                        {el.tagName}
                      </Link>
                      {idx < post.tags!.length - 1 && ', '}
                    </span>
                  );
                })}
              </p>
            )}
            <p className="meta">
              <FontAwesomeIcon icon={faCalendarDays} />{' '}
              {dayjs(post.inpDttm).format('YYYY년 M월 D일 H시 m분')}
            </p>
          </div>
          <button
            onClick={handleCopyLink}
            className={`share-btn${copied ? ' share-btn--copied' : ''}`}
            title={copied ? '복사됨!' : '링크 공유'}
          >
            <FontAwesomeIcon icon={copied ? faCheck : faLink} />
          </button>
        </div>
        <hr className="my-4" />
        <div className="giscus">
          <Comments ctntNo={post.ctntNo} />
        </div>
      </div>
    </div>
  );
}
