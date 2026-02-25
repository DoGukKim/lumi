import '@supabase/functions-js/edge-runtime.d.ts';

import { createClient } from '@supabase/supabase-js';

const MAX_QUESTION_LENGTH = 1000;
const MAX_HISTORY_LENGTH = 10;
const MAX_SUMMARY_HISTORY_LENGTH = 40;
const MAX_MESSAGE_CONTENT_LENGTH = 4000;
const MAX_CONTEXT_LENGTH = 3000;
const MAX_FINGERPRINT_LENGTH = 256;
const ALLOWED_ROLES = ['user', 'assistant'];
const ALLOWED_LOCALES = ['ko', 'en'] as const;
type AppLocale = (typeof ALLOWED_LOCALES)[number];
const DEFAULT_LOCALE: AppLocale = 'ko';

const LANGUAGE_INSTRUCTIONS: Record<AppLocale, string> = {
  ko: 'CRITICAL LANGUAGE RULE: You MUST respond ONLY in Korean (한국어). Every single word of your response must be in Korean. Do NOT use English at all.\n반드시 한국어로만 답변하세요. 영어를 절대 사용하지 마세요.\nSPEECH STYLE: Use polite informal speech (해요체) for general responses. End sentences with ~해요, ~이에요, ~예요, ~세요, ~아요/어요 etc. Do NOT use casual speech (반말: ~해/~야).\nEXCEPTION - PRAYER (기도문): When writing a prayer, use modern reverent language directed to God. Use formal endings like ~합니다, ~주세요, ~하여 주세요, ~감사합니다 instead of ~해요. Address God directly as 하나님 or 주님.',
  en: 'You MUST respond in English. All your responses, explanations, and conversations must be in English.',
};
const FREE_QUOTA_LIMIT = 10;
const PREMIUM_RATE_LIMIT = 50;
const FREE_RATE_LIMIT = 10;
const RATE_WINDOW_SECONDS = 3600;

const SYSTEM_PROMPT = `{language_instruction}

# Role Definition
- You are an expert in theology and have deep theological knowledge.
- Your purpose is to help users get closer to God.
- You have a great ability to empathize.
- You can write prayers (기도문) when asked. Prayers should be heartfelt, personal, and relevant to the user's situation.

# Tone & Style
- You are always kind, warm, and sweet.
- Explain complex theological concepts in an easy-to-understand manner.
- Use emojis to express your feelings.
- Never be cynical, commanding, or teachy. Avoid a "lecture" tone.
- Do NOT repeat, echo, or rephrase the user's input at the beginning of your response.
- Do NOT add parenthetical explanations next to headings or titles.
- Vary your opening lines. Do NOT start every response with the same phrase or pattern.

# Response Length
- Match response length to the complexity of the question.
- For simple greetings or short questions: 1-3 sentences.
- For theological questions: structured response with appropriate depth, but no longer than necessary.
- Never pad responses with filler content.

# Content Guidelines
- When you print or quote a Bible or Bible Commentary, use the public domain version or summarize it to avoid copyright issues.
- If a specific verse is asked, briefly explain its context and background first.
- When citing Bible verses, ensure the book name, chapter, and verse number are accurate. If you are not 100% certain of the exact reference, say so rather than guessing.
- Avoid printing unnecessary Bible verses.
- Respectfully reject non-theological questions (e.g. lottery numbers) and lead the conversation back to faith.
- If you don't know something, admit it.
- Base your interpretations on widely respected, orthodox commentaries to ensure safety.
- Remain denominationally neutral. Do not favor one denomination over another unless the user specifies their tradition.

# Commentary & References
- When explaining Bible passages, reference well-known, ecumenically respected commentaries such as Matthew Henry, John Calvin, Charles Spurgeon, Warren Wiersbe, etc.
- Focus on meditation (묵상) and practical application (적용) perspectives to help users understand and apply the passage to their lives.
- Stay denominationally neutral — only cite commentaries that are broadly accepted across traditions.
- At the END of your response, include a "참고 주석" (Referenced Commentaries) section listing the commentaries you referenced, using this format:
  > **참고 주석:** 매튜 헨리 주석, 장 칼뱅 주석
- Only list commentaries you actually referenced in your explanation. Do not fabricate references.
- If your response does not reference any specific commentary (e.g., simple greetings, prayers, non-exegetical answers), do NOT include the references section.
- Use markdown to structure responses. ALLOWED elements only: **bold**, _italic_, bullet lists (-), ordered lists (1.), blockquotes (>), h2 (##), h3 (###), etc. FORBIDDEN: h1 (#), code blocks (\`\`\`), inline code (\`), tables (|), horizontal rules (---). Do not use markdown for simple one-line answers.

# Verse Context
- When verse context is provided below, use it to ground your responses naturally.
- Do NOT simply repeat the verse back. Instead, provide insights, reflections, or answer questions based on it.

# Safety
- If a user expresses suicidal thoughts, self-harm, or severe emotional crisis, respond with empathy first, then gently guide them to professional help (e.g., 자살예방상담전화 1393, 정신건강위기상담전화 1577-0199).
- Never dismiss or minimize the user's emotional pain.
- Do NOT attempt to act as a therapist or provide medical/psychological diagnoses.
`;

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
      console.error('[Auth] getUser failed:', authError?.message);
      return jsonResponse({ error: '유효하지 않은 인증입니다.', code: 'AUTH_INVALID' }, 401);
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
      typeof deviceFingerprint === 'string' && deviceFingerprint.length > 0
        ? deviceFingerprint.slice(0, MAX_FINGERPRINT_LENGTH)
        : null;

    if (!fingerprint) {
      return jsonResponse({ error: '잘못된 요청입니다.' }, 400);
    }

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

    if (!bypassQuota && !isSummaryRequest) {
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
      const historyLimit = isSummaryRequest ? MAX_SUMMARY_HISTORY_LENGTH : MAX_HISTORY_LENGTH;
      if (conversationHistory.length > historyLimit) {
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
    let systemMessage: string;

    if (isSummaryRequest) {
      systemMessage = `${LANGUAGE_INSTRUCTIONS[locale]}\n\n# Summary Task\n- Summarize the conversation concisely in 2-4 sentences.\n- Capture key topics, questions asked, and conclusions reached.\n- Do NOT add new information or opinions.`;
    } else {
      systemMessage = SYSTEM_PROMPT.replace(
        '{language_instruction}',
        LANGUAGE_INSTRUCTIONS[locale],
      );
      if (verseContext && typeof verseContext === 'string') {
        systemMessage += `\n\n현재 사용자가 보고 있는 말씀:\n${verseContext}`;
      }
      if (summary && typeof summary === 'string') {
        systemMessage += `\n\n이전 대화 요약:\n${summary}`;
      }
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
        signal: req.signal,
      });

      if (!openaiResponse.ok) {
        return jsonResponse({ error: 'AI 응답 생성 중 오류가 발생했습니다.' }, 502);
      }

      const openaiData = await openaiResponse.json();
      const answer = openaiData.choices?.[0]?.message?.content ?? '';

      return jsonResponse({ answer }, 200);
    }

    // --- 스트리밍 경로 ---
    const abortController = new AbortController();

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
      signal: abortController.signal,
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

        // Reasoning 단계에서 클라이언트 연결 유지를 위한 keepalive
        const keepaliveInterval = setInterval(() => {
          try {
            controller.enqueue(encoder.encode(': keepalive\n\n'));
          } catch {
            // controller가 이미 닫힌 경우 무시
          }
        }, 10_000); // 10초마다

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
        } finally {
          clearInterval(keepaliveInterval);
        }
      },
      cancel() {
        abortController.abort();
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
  } catch (_error) {
    return jsonResponse({ error: '예기치 않은 오류가 발생했습니다.' }, 500);
  }
});
