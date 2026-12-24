import handler from "../netlify/functions/health.mjs";
import { runVercelHandler } from "./_shared/adapter.mjs";

export default function health(req, res) {
  return runVercelHandler(req, res, handler);
}

export const config = { maxDuration: 60 };
