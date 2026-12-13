import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const ALLOWED_ORIGINS = [
  'https://nminfotech.in',
  'https://app.nminfotech.in',
  'https://digikhojindia.online',
  'https://www.digikhojindia.online',
  'http://localhost:5173',
  'http://localhost:4173',
];

function buildCorsHeaders(origin: string | null) {
  const allowOrigin = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}

Deno.serve(async (req: Request) => {
  const corsHeaders = buildCorsHeaders(req.headers.get('origin'));
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return new Response(JSON.stringify({ error: 'Missing Authorization token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const nvidiaApiKey = Deno.env.get('NVIDIA_API_KEY') || '';
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY') || '';
    if (!nvidiaApiKey && !geminiApiKey) {
      return new Response(
        JSON.stringify({ error: 'Neither NVIDIA_API_KEY nor GEMINI_API_KEY is configured in Supabase Secrets' }),
        {
          status: 503,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
    );
    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(token);
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: 'Invalid session token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { organizationId, prompt, taskType = 'assistant', context = {} } = await req.json();
    if (!organizationId || !prompt) {
      return new Response(JSON.stringify({ error: 'organizationId and prompt are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const systemContext = `You are RIAVRA Automation Cloud's AI Assistant. Brand: ${
      context.brandName || 'Enterprise Client'
    }. Tone: ${context.toneOfVoice || 'Professional & Natural'}. Write human-like, original responses without robotic templates.`;

    let reply = '';
    let model = '';

    if (nvidiaApiKey) {
      model = 'nvidia/nemotron-3.5-super-vl-120b-a12b';
      const nvRes = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${nvidiaApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemContext },
            { role: 'user', content: String(prompt) },
          ],
          temperature: 0.7,
          max_tokens: 512,
        }),
      });
      const nvJson = await nvRes.json();
      reply = nvJson?.choices?.[0]?.message?.content?.trim() || 'No response generated.';
    } else {
      model = 'gemini-2.5-flash';
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          geminiApiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${systemContext}\n\n${String(prompt)}` }] }],
          }),
        }
      );
      const geminiJson = await geminiRes.json();
      reply =
        geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text ||
        geminiJson?.error?.message ||
        'No response generated.';
    }
      geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text ||
      geminiJson?.error?.message ||
      'No response generated.';

    if (!geminiRes.ok) {
      return new Response(JSON.stringify({ error: reply }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const creditsUsed = 10;
    await supabaseAdmin.from('ai_usage_ledger').insert({
      organization_id: organizationId,
      user_id: userData.user.id,
      model,
      task_type: taskType,
      credits_used: creditsUsed,
    });

    return new Response(JSON.stringify({ success: true, reply, creditsUsed, model }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
