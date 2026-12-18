import handler from "../netlify/functions/image.mjs";
import { runNetlifyHandler } from "./_shared/adapter.mjs";

export default function image(req, res) {
  return runNetlifyHandler(req, res, handler);
}

export const config = { maxDuration: 60 };
