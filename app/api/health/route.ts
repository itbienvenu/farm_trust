import { jsonOk } from "@/lib/api";

export async function GET() {
  return jsonOk({
    status: "ok",
    service: "farm-trust-api",
    time: new Date().toISOString(),
  });
}
