import { createClient as supa } from "@supabase/supabase-js";
export function createClient(){const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;return url&&key?supa(url,key,{auth:{persistSession:false}}):null}
