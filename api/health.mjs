import handler from "../netlify/functions/health.mjs";
import { runNetlifyHandler } from "./_shared/adapter.mjs";

export default function health(req, res) {
  return runNetlifyHandler(req, res, handler);
}

export const config = { maxDuration: 60 };
