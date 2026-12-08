import type { MetadataRoute } from 'next';

const SITE_URL = 'https://ztlog.io';
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8086';
// 백엔드 목록 페이지 크기(ztlog-core CommonConstants.PAGE_SIZE)
const ITEMS_PER_PAGE = 5;
// 사이트맵 재생성 주기(초)
const REVALIDATE_SECONDS = 3600;

// 빌드 시점(Docker 빌드)에는 백엔드에 접근할 수 없으므로, 요청 시점에 실행 환경의 BACKEND_URL로 생성한다.
export const dynamic = 'force-dynamic';

type ContentItem = {
  ctntNo: number;
  inpDttm?: string;
  updDttm?: string;
};

type ContentListResponse = {
  data?: { list?: ContentItem[]; totalCount?: number };
};

const fetchContentPage = async (page: number): Promise<ContentListResponse | null> => {
  const res = await fetch(`${BACKEND_URL}/front/api/v1/contents?page=${page}`, {
    next: { revalidate: REVALIDATE_SECONDS },
  });
  return res.ok ? res.json() : null;
};

const fetchAllContents = async (): Promise<ContentItem[]> => {
  try {
    const first = await fetchContentPage(1);
    const { list = [], totalCount = 0 } = first?.data || {};
    const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);
    if (totalPages <= 1) return list;

    const rest = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) => fetchContentPage(i + 2).catch(() => null))
    );
    return [...list, ...rest.flatMap((r) => r?.data?.list || [])];
  } catch {
    // 백엔드 장애 시 고정 페이지만 내보낸다.
    return [];
  }
};

// 백엔드 날짜는 시간대 없는 한국 시간(yyyy-MM-dd HH:mm:ss)이므로 +09:00으로 해석한다.
const parseKstDate = (value?: string): Date | undefined => {
  if (!value) return undefined;
  const date = new Date(`${value.replace(' ', 'T')}+09:00`);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: 'weekly', priority: 0.5 },
    { url: `${SITE_URL}/categories`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/tags`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/search`, lastModified: now, changeFrequency: 'weekly', priority: 0.4 },
  ];

  const contents = await fetchAllContents();
  const contentPages: MetadataRoute.Sitemap = contents.map((content) => ({
    url: `${SITE_URL}/contents/${content.ctntNo}`,
    // 수정일(updDttm)이 없으면 작성일로 대체한다.
    lastModified: parseKstDate(content.updDttm ?? content.inpDttm),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [...staticPages, ...contentPages];
}
