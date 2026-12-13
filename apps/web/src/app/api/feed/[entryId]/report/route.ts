import { feedClosedResponse } from "@/app/api/feed/_closed";

export async function POST() {
  return feedClosedResponse();
}
