import { jsonResponse, methodGuard, errorResponse } from "./_shared/http.mjs";
import { testGeminiConnection } from "./_shared/gemini.mjs";
export default async function testHandler(request) {
  try { methodGuard(request,"POST"); return jsonResponse(200,await testGeminiConnection()); }
  catch(error) { return errorResponse(error); }
}
export const config={path:"/api/test",method:"POST",rateLimit:{windowLimit:5,windowSize:60,aggregateBy:["ip","domain"]}};
