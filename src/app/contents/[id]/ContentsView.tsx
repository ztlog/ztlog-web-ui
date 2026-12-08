'use client';

import dynamic from 'next/dynamic';

// 본문은 테마(localStorage)에 따라 렌더링이 달라지므로 기존처럼 브라우저에서만 그린다.
const ContentsSection = dynamic(() => import('@/components/contents/ContentsSection'), { ssr: false });

export default function ContentsView() {
  return <ContentsSection />;
}
