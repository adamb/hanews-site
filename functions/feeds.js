import catalog from "../data/feeds.json";
import { finish, loadFeeds, methodNotAllowed } from "./_feeds.js";
import { fallbackFeedsLayout, renderFeedsLayout } from "./_feeds-layout.js";

export async function onRequest(context) {
  const request = context.request;
  try {
    const method = request.method.toUpperCase();
    if (method !== "GET" && method !== "HEAD") return methodNotAllowed();
    const loaded = await loadFeeds(context.env, catalog);
    return finish(
      request,
      renderFeedsLayout(catalog, loaded.aggregate, loaded.html),
      "text/html; charset=utf-8",
      loaded.cacheControl,
      loaded.cache
    );
  } catch (err) {
    console.log("feeds handler failed");
    return fallbackFeedsLayout(request, catalog);
  }
}
