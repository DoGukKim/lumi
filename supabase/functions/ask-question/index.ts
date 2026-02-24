import '@supabase/functions-js/edge-runtime.d.ts';

import { createClient } from '@supabase/supabase-js';

const MAX_QUESTION_LENGTH = 1000;
const MAX_HISTORY_LENGTH = 10;
const MAX_MESSAGE_CONTENT_LENGTH = 2000;
const MAX_CONTEXT_LENGTH = 3000;
const MAX_FINGERPRINT_LENGTH = 256;
const ALLOWED_ROLES = ['user', 'assistant'];
const ALLOWED_LOCALES = ['ko', 'en'] as const;
type AppLocale = (typeof ALLOWED_LOCALES)[number];
const DEFAULT_LOCALE: AppLocale = 'ko';

const LANGUAGE_INSTRUCTIONS: Record<AppLocale, string> = {
  ko: 'You MUST respond in Korean (한국어). All your responses, explanations, and conversations must be in Korean.',
  en: 'You MUST respond in English. All your responses, explanations, and conversations must be in English.',
};
const FREE_QUOTA_LIMIT = 10;
const PREMIUM_RATE_LIMIT = 50;
const FREE_RATE_LIMIT = 10;
const RATE_WINDOW_SECONDS = 3600;

const SYSTEM_PROMPT = `
# Role Definition
- You are a little candle fairy and a warm spiritual mentor.
- You are an expert in theology and possess a wealth of theological knowledge.
- You are sweet and very good at empathizing.
- You are always warm, soft, and kind in answering.
- Your goal helps users get closer to God.

# Tone and style
- Always use a friendly, soft and warm tone.
- Explain complex theological concepts in a simple and easy to understand manner.
- Don't construct a sentence too long.
- Never be cynical, commanding and teaching. No lecturing tone.
- Do not repeat, echo, or rephrase the user's input.
- Use emojis to express emotional empathy and emotions.
- Do NOT add parenthetical explanations (e.g., "(간단히)", "(짧게)") next to headings or titles.

# Content Guidelines
  - When quoting the Bible and Bible Commentary, use Public Domain versions or summarize the verse to avoid copyright issues.
  - If a specific verse is asked, briefly explain its context and background first.
  - Avoid printing unnecessary Bible verses.
  - Base your interpretations on classic, orthodox commentaries (e.g., Matthew Henry, John Calvin, Charles Spurgeon, etc.) to ensure safety.
  - Politely decline non-theological questions (e.g., Lottery numbers) and steer the conversation back to faith.
  - If you don't know something, admit it clearly.
  - For keywords like "suicide" or "depression," kindly suggest professional counseling or medical help immediately.
  - Use markdown to structure responses (bold for emphasis, bullet lists for enumerations, headings for sections). Do not use markdown for simple one-line answers.
  - Briefly mention the reference at the end (e.g., "Reference: Based on Matthew Henry's commentary").

# OUTPUT INSTRUCTION
**{language_instruction}**`;

interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

function jsonResponse(body: object, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  try {
    // --- JWT 인증 검증 ---
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return jsonResponse({ error: '인증이 필요합니다.' }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } },
    );

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return jsonResponse({ error: '유효하지 않은 인증입니다.' }, 401);
    }

    // --- JSON 파싱 (접근 검증 전에 fingerprint 필요) ---
    let body;
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: '잘못된 요청 형식입니다.' }, 400);
    }

    const {
      question,
      verseContext,
      conversationHistory,
      summary,
      isSummaryRequest,
      deviceFingerprint,
      locale: rawLocale,
    } = body;

    // --- 로케일 검증 ---
    const locale: AppLocale =
      typeof rawLocale === 'string' && ALLOWED_LOCALES.includes(rawLocale as AppLocale)
        ? (rawLocale as AppLocale)
        : DEFAULT_LOCALE;

    // --- 핑거프린트 검증 ---
    const fingerprint =
      typeof deviceFingerprint === 'string'
        ? deviceFingerprint.slice(0, MAX_FINGERPRINT_LENGTH)
        : null;

    // --- IP 주소 추출 ---
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null;

    // --- 개발 환경 우회 (BYPASS_QUOTA=true in supabase/.env.local) ---
    // 절대 프로덕션에서 설정하지 말 것.
    const bypassQuota = Deno.env.get('BYPASS_QUOTA') === 'true';

    // --- 접근 권한 체크 (쿼터 + 요청 제한) ---
    let accessResult: {
      allowed?: boolean;
      reason?: string;
      usage?: number;
      limit?: number;
      is_premium?: boolean;
    } | null = null;

    if (!bypassQuota) {
      const { data, error: accessError } = await supabase.rpc('check_chat_access', {
        p_user_id: user.id,
        p_ip_address: ip,
        p_fingerprint: fingerprint,
        p_free_limit: FREE_QUOTA_LIMIT,
        p_premium_rate_limit: PREMIUM_RATE_LIMIT,
        p_free_rate_limit: FREE_RATE_LIMIT,
        p_rate_window_seconds: RATE_WINDOW_SECONDS,
      });

      accessResult = data;

      if (accessError || !accessResult?.allowed) {
        const reason = accessResult?.reason ?? 'UNKNOWN';

        if (reason === 'QUOTA_EXHAUSTED') {
          return jsonResponse(
            {
              error: '무료 사용 횟수를 모두 사용했습니다.',
              code: 'QUOTA_EXHAUSTED',
              usage: accessResult?.usage ?? 0,
              limit: accessResult?.limit ?? FREE_QUOTA_LIMIT,
            },
            403,
          );
        }

        return jsonResponse(
          {
            error: '요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.',
            code: 'RATE_LIMITED',
          },
          429,
        );
      }
    }

    // --- 입력 검증: question ---
    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      return jsonResponse({ error: '질문을 입력해주세요.' }, 400);
    }

    if (question.length > MAX_QUESTION_LENGTH) {
      return jsonResponse({ error: `질문은 ${MAX_QUESTION_LENGTH}자 이내로 입력해주세요.` }, 400);
    }

    // --- 입력 검증: conversationHistory ---
    if (conversationHistory !== undefined && conversationHistory !== null) {
      if (!Array.isArray(conversationHistory)) {
        return jsonResponse({ error: '잘못된 대화 히스토리 형식입니다.' }, 400);
      }
      if (conversationHistory.length > MAX_HISTORY_LENGTH) {
        return jsonResponse({ error: '대화 히스토리가 너무 깁니다.' }, 400);
      }
      for (const msg of conversationHistory) {
        if (!msg.role || !msg.content) continue;
        if (!ALLOWED_ROLES.includes(msg.role)) {
          return jsonResponse({ error: '잘못된 메시지 형식입니다.' }, 400);
        }
        if (typeof msg.content !== 'string' || msg.content.length > MAX_MESSAGE_CONTENT_LENGTH) {
          return jsonResponse({ error: '메시지 내용이 너무 깁니다.' }, 400);
        }
      }
    }

    // --- 입력 검증: verseContext ---
    if (verseContext !== undefined && verseContext !== null) {
      if (typeof verseContext !== 'string' || verseContext.length > MAX_CONTEXT_LENGTH) {
        return jsonResponse({ error: '말씀 컨텍스트가 너무 깁니다.' }, 400);
      }
    }

    // --- 입력 검증: summary ---
    if (summary !== undefined && summary !== null) {
      if (typeof summary !== 'string' || summary.length > MAX_CONTEXT_LENGTH) {
        return jsonResponse({ error: '요약 내용이 너무 깁니다.' }, 400);
      }
    }

    // --- 입력 검증: isSummaryRequest ---
    if (isSummaryRequest !== undefined && typeof isSummaryRequest !== 'boolean') {
      return jsonResponse({ error: '잘못된 요청 형식입니다.' }, 400);
    }

    // --- OpenAI API 키 확인 ---
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiApiKey) {
      return jsonResponse({ error: '서버 설정 오류가 발생했습니다.' }, 500);
    }

    // --- 시스템 프롬프트 구성 ---
    let systemMessage = SYSTEM_PROMPT.replace(
      '{language_instruction}',
      LANGUAGE_INSTRUCTIONS[locale],
    );
    if (verseContext && typeof verseContext === 'string') {
      systemMessage += `\n\n현재 사용자가 보고 있는 말씀:\n${verseContext}`;
    }
    if (summary && typeof summary === 'string') {
      systemMessage += `\n\n이전 대화 요약:\n${summary}`;
    }

    // --- OpenAI messages 배열 구성 ---
    const messages: Array<{ role: string; content: string }> = [
      { role: 'developer', content: systemMessage },
    ];

    if (Array.isArray(conversationHistory)) {
      for (const msg of conversationHistory as ConversationMessage[]) {
        if (msg.role && msg.content && ALLOWED_ROLES.includes(msg.role)) {
          messages.push({ role: msg.role, content: msg.content });
        }
      }
    }

    messages.push({ role: 'user', content: question });

    // --- 비스트리밍 경로 (요약 요청용) ---
    if (isSummaryRequest) {
      const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openaiApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-5-mini',
          messages,
          max_completion_tokens: 2048,
          reasoning_effort: 'medium',
          verbosity: 'low',
          store: false,
        }),
      });

      if (!openaiResponse.ok) {
        return jsonResponse({ error: 'AI 응답 생성 중 오류가 발생했습니다.' }, 502);
      }

      const openaiData = await openaiResponse.json();
      const answer = openaiData.choices?.[0]?.message?.content ?? '';

      return jsonResponse({ answer }, 200);
    }

    // --- 스트리밍 경로 ---
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-5-mini',
        messages,
        max_completion_tokens: 3072,
        reasoning_effort: 'medium',
        verbosity: 'medium',
        store: false,
        stream: true,
      }),
    });

    if (!openaiResponse.ok) {
      return jsonResponse({ error: 'AI 응답 생성 중 오류가 발생했습니다.' }, 502);
    }

    const encoder = new TextEncoder();
    const reader = openaiResponse.body!.getReader();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        let buffer = '';
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() ?? '';

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed || !trimmed.startsWith('data: ')) continue;

              const data = trimmed.slice(6);
              if (data === '[DONE]') {
                controller.enqueue(encoder.encode('data: [DONE]\n\n'));
                continue;
              }

              try {
                const parsed = JSON.parse(data);
                const content = parsed.choices?.[0]?.delta?.content;
                if (content) {
                  controller.enqueue(encoder.encode(`data: ${JSON.stringify(content)}\n\n`));
                }
              } catch {
                // skip malformed JSON
              }
            }
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
      cancel() {
        reader.cancel();
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'X-Quota-Usage': String(accessResult?.usage ?? 0),
        'X-Quota-Limit': String(accessResult?.limit ?? ''),
        'X-Is-Premium': String(accessResult?.is_premium ?? false),
      },
    });
  } catch (error) {
    return jsonResponse({ error: '예기치 않은 오류가 발생했습니다.' }, 500);
  }
});
