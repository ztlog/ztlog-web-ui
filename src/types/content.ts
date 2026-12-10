// 게시물 응답 타입. 백엔드 ztlog-api의 content/category/tag DTO를 그대로 옮겼다.
import type { DateTimeString, PageList } from './api';

// 게시물에 붙은 분류(CategoryInfoDto)
export type CategoryInfo = {
  cateNo: number;
  cateNm: string;
};

// 게시물에 붙은 태그(TagInfoDto)
export type TagInfo = {
  tagNo: number;
  tagName: string;
};

// 목록의 게시물 한 건(ContentListResDto.ContentMainDto)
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

// 게시물 목록(ContentListResDto)
// GET /contents, /contents/search, /categories/{cateNo}, /tags/{tagNo}
export type ContentList = PageList<ContentSummary>;

// 게시물 상세 응답(GET /front/api/v1/contents/{ctntNo})의 data (ContentResDto)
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
