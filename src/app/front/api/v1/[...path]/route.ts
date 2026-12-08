import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8086';

async function proxy(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const targetUrl = `${BACKEND_URL}/front/api/v1/${path.join('/')}${request.nextUrl.search}`;

  let response: Response;
  try {
    response = await fetch(targetUrl, {
      method: request.method,
      headers: { 'Content-Type': 'application/json' },
      body: request.method !== 'GET' && request.method !== 'HEAD' ? request.body : undefined,
    });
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

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const DELETE = proxy;
export const PATCH = proxy;
