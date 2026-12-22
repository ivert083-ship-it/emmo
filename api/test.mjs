import handler from "../netlify/functions/test.mjs";
import { runNetlifyHandler } from "./_shared/adapter.mjs";

export default function test(req, res) {
  return runNetlifyHandler(req, res, handler);
}

export const config = { maxDuration: 60 };
