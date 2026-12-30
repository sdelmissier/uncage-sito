// uncage.it (Aruba) -> uncage-sito.pages.dev -> www.uncage.it
export async function onRequest({ request, next }) {
  const u = new URL(request.url);
  if (u.hostname === 'uncage-sito.pages.dev') return Response.redirect('https://www.uncage.it/' + u.search, 302);
  return next();
}
