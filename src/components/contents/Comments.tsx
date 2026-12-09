'use client';

import Giscus from '@giscus/react';
import { useTheme } from '@/contexts';

type CommentsProps = { ctntNo: number };

// 게시물마다 '/contents/{번호}' 제목의 Discussion에 연결한다.
// 백엔드 댓글 통계(CommentStatsReqDto)가 Discussion 제목에서 이 패턴으로 게시물 번호를 뽑으므로 형식을 바꾸지 말 것.
// 페이지 제목(mapping="title")에 연결하면 글 제목을 바꿀 때 기존 댓글과 연결이 끊어진다.
export default function Comments({ ctntNo }: CommentsProps) {
  const { theme } = useTheme();

  return (
    <Giscus
      id="comments"
      repo="ztlog/ztlog-comment"
      repoId="R_kgDOLNvWbw"
      category="General"
      categoryId="DIC_kwDOLNvWb84C3pDU"
      mapping="specific"
      term={`/contents/${ctntNo}`}
      // strict: /contents/1 이 /contents/12 같은 다른 글의 Discussion에 잘못 연결되지 않도록 정확히 일치하는 것만 쓴다.
      strict="1"
      reactionsEnabled="1"
      emitMetadata="0"
      inputPosition="bottom"
      theme={theme === 'dark' ? 'dark' : 'light'}
      lang="ko"
      loading="lazy"
    />
  );
}
