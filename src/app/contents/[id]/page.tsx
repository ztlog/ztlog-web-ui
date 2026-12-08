import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BACKEND_URL, SITE_NAME, SITE_URL, parseKstDate } from '@/lib/site';
import ContentsView from './ContentsView';

// 메타데이터용 게시물 조회 캐시 주기(초)
const REVALIDATE_SECONDS = 3600;
const DESCRIPTION_MAX_LENGTH = 150;

type PageProps = { params: Promise<{ id: string }> };

type Content = {
  title: string;
  body?: string;
  tags?: { tagName: string }[];
  inpDttm?: string;
  updDttm?: string;
};

// null: 없는 게시물(삭제 포함), undefined: 조회 실패(백엔드 장애 등)
const fetchContent = async (id: string): Promise<Content | null | undefined> => {
  if (!/^\d+$/.test(id)) return null;
  try {
    const res = await fetch(`${BACKEND_URL}/front/api/v1/contents/${id}`, {
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (res.status === 404 || res.status === 400) return null;
    if (!res.ok) return undefined;
    const json = await res.json();
    return json?.data ?? null;
  } catch {
    return undefined;
  }
};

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
  const content = await fetchContent(id);
  if (!content) return {};

  const url = `${SITE_URL}/contents/${id}`;
  const description = toDescription(content.body);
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
  // 없는·삭제된 게시물은 404 상태로 응답해 검색엔진 색인에서 빠지게 한다.
  // 조회 실패(백엔드 장애)는 404로 처리하지 않고 화면에서 오류를 안내한다.
  if ((await fetchContent(id)) === null) notFound();
  return <ContentsView />;
}
