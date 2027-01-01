export function onRequest({ request }) {
  const url = new URL(request.url);
  url.pathname = "/";
  url.searchParams.set("topic", "videos");
  return Response.redirect(url, 301);
}
