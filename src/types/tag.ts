// 태그 목록 응답 타입 (GET /tags)
export type Tag = {
  tagNo: number;
  tagName: string;
  // 이 태그가 붙은 게시물 수
  count: number;
};
