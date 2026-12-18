import handler from "../netlify/functions/chat.mjs";
import { runNetlifyHandler } from "./_shared/adapter.mjs";

export default function chat(req, res) {
  return runNetlifyHandler(req, res, handler);
}

export const config = { maxDuration: 60 };
