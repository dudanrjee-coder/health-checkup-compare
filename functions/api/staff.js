/**
 * 운영자 기기 표시. 이 주소를 한 번 연 기기(브라우저)는 방문 수에 넣지 않는다.
 *   /api/staff?on=1  → 표시 켬(약 400일 유지)
 *   /api/staff?off=1 → 표시 끔
 *   /api/staff       → 지금 상태만 보여 줌
 * 쿠키는 이 주소를 직접 연 운영자 기기에만 생긴다. 일반 방문자에게는 아무 쿠키도 안 준다.
 * 방문 수 쪽(functions/api/visit.js)은 이 쿠키가 있으면 숫자를 올리지 않고 읽기만 한다.
 */
export const STAFF_COOKIE = 'jym_staff';

export function isStaff(request) {
  const c = request.headers.get('Cookie') ?? '';
  return c.split(/;\s*/).includes(`${STAFF_COOKIE}=1`);
}

export function onRequestGet({ request }) {
  const url = new URL(request.url);
  const headers = { 'Cache-Control': 'no-store', 'Content-Type': 'text/html; charset=utf-8' };
  let on = isStaff(request);
  if (url.searchParams.has('on')) {
    headers['Set-Cookie'] = `${STAFF_COOKIE}=1; Path=/; Max-Age=34560000; SameSite=Lax; Secure; HttpOnly`;
    on = true;
  } else if (url.searchParams.has('off')) {
    headers['Set-Cookie'] = `${STAFF_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax; Secure; HttpOnly`;
    on = false;
  }
  const msg = on ? '이 기기는 운영자 기기로 표시되어 방문 수에 넣지 않습니다.' : '이 기기는 일반 방문자로 셉니다.';
  const html = `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>운영자 표시</title><p style="font:20px/1.6 sans-serif;padding:24px">${msg}<br><a href="/">첫 화면으로</a></p>`;
  return new Response(html, { headers });
}
