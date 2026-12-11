import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { BACKEND_URL, SITE_NAME, SITE_URL, parseKstDate } from '@/lib/site';
import type { ContentDetail } from '@/types/content';
import ContentsView from './ContentsView';

const DESCRIPTION_MAX_LENGTH = 150;
// 응답 자체를 받지 못한 경우의 문구. API 프록시의 연결 실패 문구와 같다.
const NO_RESPONSE_MESSAGE = '서버에 연결할 수 없습니다.';

type PageProps = { params: Promise<{ id: string }> };

type FetchResult =
  | { status: 'ok'; content: ContentDetail }
  | { status: 'notFound' }
  | { status: 'error'; message: string };

// 본문도 이 결과로 그리므로 캐시하지 않는다(수정·삭제가 바로 반영되도록).
// cache()로 감싸 한 요청 안의 generateMetadata와 페이지가 백엔드를 한 번만 호출한다.
const fetchContent = cache(async (id: string): Promise<FetchResult> => {
  if (!/^\d+$/.test(id)) return { status: 'notFound' };
  try {
    const res = await fetch(`${BACKEND_URL}/front/api/v1/contents/${id}`, { cache: 'no-store' });
    // 404: 없는 글·삭제된 글(소프트 삭제), 400: 잘못된 게시물 번호
    if (res.status === 404 || res.status === 400) return { status: 'notFound' };
    const json = await res.json().catch(() => null);
    if (!res.ok) return { status: 'error', message: json?.message || NO_RESPONSE_MESSAGE };
    return json?.data ? { status: 'ok', content: json.data } : { status: 'notFound' };
  } catch {
    return { status: 'error', message: NO_RESPONSE_MESSAGE };
  }
});

// 마크다운 본문에서 문법을 걷어내 검색 결과·링크 미리보기용 설명을 만든다.
const toDescription = (markdown = ''): string => {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/[*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > DESCRIPTION_MAX_LENGTH ? `${text.slice(0, DESCRIPTION_MAX_LENGTH)}…` : text;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await fetchContent(id);
  if (result.status !== 'ok') return {};
  const { content } = result;

  const url = `${SITE_URL}/contents/${id}`;
  const description = toDescription(content.body ?? '');
  return {
    title: `${content.title} | ${SITE_NAME}`,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      siteName: SITE_NAME,
      title: content.title,
      description,
      url,
      publishedTime: parseKstDate(content.inpDttm)?.toISOString(),
      modifiedTime: parseKstDate(content.updDttm ?? content.inpDttm)?.toISOString(),
      tags: content.tags?.map((tag) => tag.tagName),
    },
  };
}

export default async function ContentsPage({ params }: PageProps) {
  const { id } = await params;
  const result = await fetchContent(id);
  // 없는·삭제된 게시물은 404 상태로 응답해 검색엔진 색인에서 빠지게 한다.
  if (result.status === 'notFound') notFound();
  // 조회 실패(백엔드 장애)는 404로 처리하지 않고 백엔드 오류 문구로 안내한다.
  if (result.status === 'error') {
    return (
      <div className="col-md-10 col-lg-8 col-xl-7">
        <div className="article">
          <h1>게시물을 불러오지 못했습니다.</h1>
          <hr className="my-4" />
          <p>{result.message}</p>
          <Link href="/" className="tag-link">홈으로 돌아가기</Link>
        </div>
      </div>
    );
  }
  return <ContentsView post={result.content} />;
}
