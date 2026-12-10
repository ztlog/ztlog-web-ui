import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8086';

// 경로 조각에 '.', '..', 구분자가 있으면 거부한다. 그대로 이어 붙이면 fetch가 URL을 정규화하면서
// /front/api/v1 밖의 백엔드 경로(예: %2E%2E%2F로 인코딩된 상위 경로)로 요청이 나갈 수 있다.
const isSafeSegment = (segment: string) =>
  segment !== '' && segment !== '.' && segment !== '..' && !/[\\/]/.test(segment);

// 공개 API는 조회 전용이므로 GET만 중계한다. (다른 메서드는 Next.js가 405로 응답)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  if (!path.every(isSafeSegment)) {
    // 백엔드의 없는 주소 응답(NOT_FOUND_API)과 같은 형식으로 응답한다.
    return NextResponse.json(
      { status: 404, code: 'FAIL', message: '요청한 주소를 찾을 수 없습니다.' },
      { status: 404 }
    );
  }
  const targetPath = path.map(encodeURIComponent).join('/');
  const targetUrl = `${BACKEND_URL}/front/api/v1/${targetPath}${request.nextUrl.search}`;

  let response: Response;
  try {
    response = await fetch(targetUrl);
  } catch {
    // 백엔드 연결 실패(다운·DNS 등)
    return NextResponse.json(
      { status: 502, code: 'FAIL', message: '서버에 연결할 수 없습니다.' },
      { status: 502 }
    );
  }

  // 게이트웨이 오류 페이지(HTML) 등 JSON이 아닌 응답도 원래 상태 코드로 전달한다.
  const text = await response.text();
  try {
    return NextResponse.json(JSON.parse(text), { status: response.status });
  } catch {
    return NextResponse.json(
      { status: response.status, code: 'FAIL', message: '잘못된 응답입니다.' },
      { status: response.ok ? 502 : response.status }
    );
  }
}
