import handler from "../netlify/functions/test.mjs";
import { runVercelHandler } from "./_shared/adapter.mjs";

export default function test(req, res) {
  return runVercelHandler(req, res, handler);
}

export const config = { maxDuration: 60 };
