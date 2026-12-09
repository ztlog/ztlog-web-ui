'use client';

import dynamic from 'next/dynamic';
import type { ContentDetail } from '@/types/content';

// 본문은 테마(localStorage)에 따라 렌더링이 달라지므로 기존처럼 브라우저에서만 그린다.
const ContentsSection = dynamic(() => import('@/components/contents/ContentsSection'), { ssr: false });

export default function ContentsView({ post }: { post: ContentDetail }) {
  return <ContentsSection post={post} />;
}
