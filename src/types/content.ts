// 게시물 응답 타입
import type { DateTimeString, PageList } from './api';

// 게시물에 붙은 분류
export type CategoryInfo = {
  cateNo: number;
  cateNm: string;
};

// 게시물에 붙은 태그
export type TagInfo = {
  tagNo: number;
  tagName: string;
};

// 목록의 게시물 한 건
export type ContentSummary = {
  ctntNo: number;
  title: string;
  subTitle: string;
  // 분류가 없는 게시물은 null
  category: CategoryInfo | null;
  // 태그가 없으면 빈 배열
  tags: TagInfo[];
  inpUser: string;
  inpDttm: DateTimeString;
  updDttm: DateTimeString;
};

// 게시물 목록
// GET /contents, /contents/search, /categories/{cateNo}, /tags/{tagNo}
export type ContentList = PageList<ContentSummary>;

// 게시물 상세 응답 (GET /contents/{ctntNo})
export type ContentDetail = {
  ctntNo: number;
  title: string;
  body: string;
  category: CategoryInfo | null;
  tags: TagInfo[];
  // 본문 파일 정보. 화면에서는 쓰지 않는다.
  path: string | null;
  name: string | null;
  ext: string | null;
  inpUser: string;
  inpDttm: DateTimeString;
  updDttm: DateTimeString;
};
