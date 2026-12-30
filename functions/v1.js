export function onRequest({ request }) {
  const url = new URL(request.url);
  url.pathname = "/";
  return Response.redirect(url, 301);
}
