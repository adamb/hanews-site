import { dashboardResponse } from "./_lib.js";

export async function onRequestGet(context) {
  return dashboardResponse(context.env, new URL(context.request.url).searchParams.get("newsletter"));
}
