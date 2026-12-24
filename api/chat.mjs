import handler from "../netlify/functions/chat.mjs";
import { runVercelHandler } from "./_shared/adapter.mjs";

export default function chat(req, res) {
  return runVercelHandler(req, res, handler);
}

export const config = { maxDuration: 60 };
