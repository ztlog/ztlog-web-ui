import Link from 'next/link';

// 없는 주소와 없는·삭제된 게시물(contents/[id]의 notFound())이 모두 이 화면을 쓴다.
export default function NotFound() {
  return (
    <div className="col-md-10 col-lg-8 col-xl-7">
      <div className="article">
        <h1>페이지를 찾을 수 없습니다.</h1>
        <hr className="my-4" />
        <p>주소가 잘못되었거나 삭제된 페이지입니다.</p>
        <Link href="/" className="tag-link">홈으로 돌아가기</Link>
      </div>
    </div>
  );
}
