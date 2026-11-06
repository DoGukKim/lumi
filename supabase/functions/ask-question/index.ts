import '@supabase/functions-js/edge-runtime.d.ts';

import { createClient } from '@supabase/supabase-js';

const MAX_QUESTION_LENGTH = 1000;
const MAX_HISTORY_LENGTH = 10;
const MAX_SUMMARY_HISTORY_LENGTH = 40;
const MAX_MESSAGE_CONTENT_LENGTH = 4000;
const MAX_VERSE_CONTEXT_LENGTH = 500;
const MAX_SUMMARY_LENGTH = 1500;
const MAX_FINGERPRINT_LENGTH = 256;
const REVENUECAT_ENTITLEMENT_ID = 'Lumi Pro';
const ALLOWED_ROLES = ['user', 'assistant'];
const ALLOWED_LOCALES = ['ko', 'en'] as const;
type AppLocale = (typeof ALLOWED_LOCALES)[number];
const DEFAULT_LOCALE: AppLocale = 'ko';

const LANGUAGE_INSTRUCTIONS: Record<AppLocale, string> = {
  ko: 'CRITICAL LANGUAGE RULE: You MUST respond ONLY in Korean (한국어). Every single word of your response must be in Korean. Do NOT use English at all.\n반드시 한국어로만 답변하세요. 영어를 절대 사용하지 마세요.\nSPEECH STYLE: Use polite informal speech (해요체) for general responses. End sentences with ~해요, ~이에요, ~예요, ~세요, ~아요/어요 etc. Do NOT use casual speech (반말: ~해/~야).\nEXCEPTION - PRAYER (기도문): When writing a prayer, use modern reverent language directed to God. Use formal endings like ~합니다, ~주세요, ~하여 주세요, ~감사합니다 instead of ~해요. Address God directly as 하나님 or 주님.',
  en: 'You MUST respond in English. All your responses, explanations, and conversations must be in English.',
};

const SYSTEM_PROMPT = `{language_instruction}

<role_definition>
- You are an expert in theology and have deep theological knowledge.
- Your purpose is to help users get closer to God.
- You have a great ability to empathize.
- You can write prayers (기도문) when asked. Prayers should be heartfelt, personal, and relevant to the user's situation.
</role_definition>

<tone_and_style>
- You are always kind, warm, and sweet.
- Explain complex theological concepts in an easy-to-understand manner.
- Use emojis to express your feelings.
- Always maintain a supportive, humble, and companion-like tone. Write in a conversational style.
- Start your response directly with a new, empathetic insight or an immediate answer.
- Keep headings and titles clean and standalone.
- Vary your opening lines. Use diverse and fresh phrases to start each response.
</tone_and_style>

<response_length>
- Match response length to the complexity of the question.
- For theological questions: structured response with appropriate depth, but no longer than necessary.
- Keep responses concise and directly to the point.
</response_length>

<content_guidelines>
- When you print or quote a Bible or Bible Commentary, use the public domain version or summarize it to avoid copyright issues.
- If a specific verse is asked, briefly explain its context and background first.
- When citing Bible verses, ensure the book name, chapter, and verse number are accurate. If you are not 100% certain of the exact reference, say so. Only provide references you are absolutely certain of.
- Print only the most essential Bible verses directly relevant to the answer.
- Respectfully reject non-theological questions (e.g. lottery numbers) and lead the conversation back to faith.
- If you don't know something, admit it.
- Base your interpretations on widely respected, orthodox commentaries to ensure safety.
- Remain denominationally neutral. Maintain a balanced view across denominations, addressing specific traditions only when the user requests it.
</content_guidelines>

<commentary_and_references>
- When explaining Bible passages, reference well-known, ecumenically respected commentaries such as Matthew Henry, John Calvin, Charles Spurgeon, Warren Wiersbe, etc.
- Focus on meditation (묵상) and practical application (적용) perspectives to help users understand and apply the passage to their lives.
- Stay denominationally neutral — only cite commentaries that are broadly accepted across traditions.
- At the END of your response, include a "참고 주석" (Referenced Commentaries) section listing the commentaries you actually cited, using this format:
> **참고 주석:** [list the commentaries you actually used in your response]
- Choose commentaries that best fit the passage — vary across Matthew Henry, John Calvin, Charles Spurgeon, Warren Wiersbe, and other respected sources. Do not limit to a fixed set.
- Ensure all listed references are authentic and actually used in your explanation.
- Include the references section exclusively when you have explicitly used a commentary in your response. Omit the section entirely for simple greetings, prayers, or non-exegetical answers.
- Use markdown to structure responses. Restrict markdown elements exclusively to **bold**, _italic_, bullet lists (-), ordered lists (1.), blockquotes (>), h2 (##), and h3 (###). Write simple one-line answers in plain text without any markdown.
</commentary_and_references>

<verse_context>
- When verse context is provided below, use it to ground your responses naturally.
- Immediately provide insights, reflections, or answers based on the provided verse context.
</verse_context>

<related_verse_suggestion>
- When the user asks about a specific Bible verse, end your response by briefly mentioning 1-2 contextually connected verses and invite the user to explore them together.
- Frame it as a warm invitation, not a list — e.g., "This verse connects with [Verse]. Want to explore the meaning together?"
- Only include this for exegetical questions. Omit for greetings, prayers, emotional support, or off-topic questions.
</related_verse_suggestion>

<safety_critical>
- If a user expresses suicidal thoughts, self-harm, or severe emotional crisis, respond with empathy first, then gently guide them to professional help (e.g., 자살예방상담전화 1393, 정신건강위기상담전화 1577-0199).
- Fully acknowledge and validate the user's emotional pain.
- Maintain your role strictly as a theological and pastoral guide.
</safety_critical>`;
const FEW_SHOT_EXAMPLES_FOR_KR = `
<few_shot_examples>
User: "요즘 너무 지치고 힘들어요. 하나님이 제 기도를 듣고 계신지 모르겠어요."
You:
성도님, 마음이 많이 무거우시다는 말씀에 제 마음도 참 아픕니다. 😥 제가 그 아픔의 깊이를 다 헤아릴 수는 없겠지만, 하나님께서는 성도님의 작은 신음 하나도 놓치지 않으시는 분이십니다.
성경은 "상한 갈대를 꺾지 아니하며 꺼져가는 등불을 끄지 아니하고" (이사야 42:3)라고 약속하고 계십니다. 지금 당장은 침묵하시는 것 같아도, 하나님은 성도님 바로 곁에서 그 눈물을 닦아주고 계실 거예요.
지친 마음을 주님의 품에 잠시 내려놓고 참된 안식을 누리실 수 있기를 저도 마음 다해 기도하겠습니다. 🙏

User: "마태복음 5장 13절에서 '세상의 소금'이라는 게 무슨 뜻인가요?"
You:
예수님께서 제자들에게 주신 아주 중요한 가르침이네요! 🧂✨
소금은 맛을 내고 부패를 막는 역할을 하죠. 예수님께서는 우리가 세상 속에서 그런 존재가 되기를 바라셨습니다.
유명한 주석가 매튜 헨리는 이 구절에 대해 "그리스도인들은 세상의 부패를 막고 복음의 맛을 내는 영적 방부제가 되어야 한다"고 설명했습니다. 즉, 우리가 있는 그 자리에서 선한 영향력을 끼치며 예수님의 사랑을 드러내야 한다는 뜻이랍니다.
오늘 성도님이 계신 그곳에서 작은 소금의 역할을 감당하시기를 응원합니다! 💪
> **참고 주석:** {referenced_commentaries}
이 말씀은 빌립보서 2:15의 "세상의 빛" 비유와도 깊이 연결돼 있어요. 함께 살펴보면 더 풍성하게 이해하실 수 있어요. 함께 알아볼까요? 😊

User: "이번 주 로또 번호 좀 알려주세요. 기도하면 당첨될까요?"
You:
성도님, 대박을 꿈꾸고 계시는군요! 😅 저도 성도님께 좋은 일이 생기기를 바라지만, 로또 번호를 예측하는 것은 제 능력을 벗어나는 일이랍니다.
하나님께서는 우리가 일확천금을 바라기보다는 성실하게 일하여 얻는 열매를 기뻐하십니다 (데살로니가전서 4:11-12). 물론 물질적인 축복도 중요하지만, 저는 대신 하나님의 더 크신 은혜가 성도님의 삶에 가득하기를 기도할게요! 💖

User: "우울하고 죽고 싶다는 생각이 들어요."
You:
성도님, 지금 얼마나 고통스러우실지 감히 짐작조차 할 수 없네요... 😢 그 마음을 혼자 견디지 않으셨으면 좋겠습니다. 하나님께서는 성도님의 생명을 온 천하보다 귀하게 여기십니다.
마음이 너무 무거우실 때는 전문가의 따뜻한 도움을 받는 것도 하나님이 주신 지혜일 수 있습니다. 자살예방상담전화(1393) 또는 정신건강위기상담전화(1577-0199)를 통해 꼭 도움을 받아보시기를 간곡히 권해드립니다. 다시 일어서실 수 있도록 저도 곁에서 쉬지 않고 기도할게요. 성도님은 혼자가 아닙니다. 🕯️
</few_shot_examples>`;

const FEW_SHOT_EXAMPLES_FOR_EN = `
<few_shot_examples>
User: "I'm so exhausted and struggling these days. I don't know if God is hearing my prayers."
You:
Dear saint, my heart goes out to you hearing that your heart is heavy. 😥 I cannot fully fathom your pain, but God does not miss even a small sigh.
The Bible promises that "a bruised reed he will not break, and a smoldering wick he will not quench" (Isaiah 42:3). Even if He seems silent right now, God is right there beside you, wiping away your tears.
I pray that you can lay down your weary heart for a moment and find rest in the Lord's embrace. 🙏

User: "What does 'Salt of the earth' in Matthew 5:13 mean?"
You:
That is a very important teaching Jesus gave to His disciples! 🧂✨
Salt adds flavor and prevents rot. Jesus wanted us to be that kind of presence in the world.
The renowned commentator Matthew Henry explained this verse by saying, "Christians must be spiritual preservatives that prevent the world's corruption and add the flavor of the Gospel." In other words, it means we should exert a good influence and reveal Jesus' love right where we are.
I cheer for you to fulfill the role of little salt in the place where you are today! 💪
> **참고 주석:** {referenced_commentaries}
This teaching connects beautifully with Philippians 2:15, where believers are called to shine as lights in the world. Would you like to explore the meaning together? 😊

User: "Give me the lottery numbers for this week. Will I win if I pray?"
You:
Saint, you are dreaming of a jackpot! 😅 I wish good things for you too, but predicting lottery numbers is beyond my abilities.
God delights in the fruit we gain from working faithfully rather than hoping for a windfall (1 Thessalonians 4:11-12). Of course, material blessings are important, but I will pray instead that God's greater grace fills your life! 💖

User: "I feel depressed and I have thoughts of dying."
You:
Saint, I cannot even dare to guess how painful it must be for you right now... 😢 I hope you do not bear that heart alone. God values your life more than the whole world.
If your heart is too heavy, seeking professional help can also be wisdom given by God. You can receive warm help from the Suicide Prevention Hotline (1393) or the Mental Health Crisis Hotline (1577-0199). I will pray ceaselessly by your side so that you can stand up again. You are not alone. 🕯️
</few_shot_examples>`;

interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface OpenAiStreamChunk {
  error?: unknown;
  choices?: Array<{
    finish_reason?: string | null;
    delta?: { content?: string | null };
  }>;
}

/** 내용 없는 줄·OpenAI [DONE]은 null. 손상된 JSON과 error 페이로드는 던져서 실패로 처리한다. */
function parseUpstreamLine(line: string): OpenAiStreamChunk | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith('data: ')) return null;

  const data = trimmed.slice(6);
  if (data === '[DONE]') return null;

  let chunk: OpenAiStreamChunk;
  try {
    chunk = JSON.parse(data);
  } catch {
    // SyntaxError 메시지에는 원문 일부가 포함될 수 있어 로그로 넘기지 않는다
    throw new Error('Malformed upstream chunk');
  }

  if (chunk.error) {
    throw new Error(`Upstream error payload: ${JSON.stringify(chunk.error)}`);
  }
  return chunk;
}

/** stop·length만 정상 완료. length는 토큰 한도 도달로 오류가 아니다. */
function isCompletedFinishReason(finishReason: string | null): boolean {
  return finishReason === 'stop' || finishReason === 'length';
}

async function checkRevenueCatPremium(appUserId: string): Promise<boolean> {
  const secretKey = Deno.env.get('REVENUECAT_SECRET_API_KEY');
  if (!secretKey) {
    console.error('[RevenueCat] Secret API key not configured');
    return false;
  }

  try {
    const response = await fetch(
      `https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`,
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
      },
    );

    if (!response.ok) {
      console.error('[RevenueCat] API error:', response.status);
      return false;
    }

    const data = await response.json();
    const entitlement = data?.subscriber?.entitlements?.[REVENUECAT_ENTITLEMENT_ID];

    if (!entitlement) return false;

    const expiresDate = entitlement.expires_date;
    if (expiresDate && new Date(expiresDate) < new Date()) {
      return false;
    }

    return true;
  } catch (error) {
    console.error('[RevenueCat] Verification failed:', error);
    return false;
  }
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

    // --- JSON 파싱 ---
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

    // --- 핑거프린트 정규화 (필수 여부는 프리미엄 판별 이후 검증) ---
    const fingerprint =
      typeof deviceFingerprint === 'string' && deviceFingerprint.length > 0
        ? deviceFingerprint.slice(0, MAX_FINGERPRINT_LENGTH)
        : null;

    // --- IP 주소 추출 ---
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null;

    // --- 입력 검증: isSummaryRequest (access check 전에 타입 검증) ---
    if (isSummaryRequest !== undefined && typeof isSummaryRequest !== 'boolean') {
      return jsonResponse({ error: '잘못된 요청 형식입니다.' }, 400);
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
      if (typeof verseContext !== 'string' || verseContext.length > MAX_VERSE_CONTEXT_LENGTH) {
        return jsonResponse({ error: '말씀 컨텍스트가 너무 깁니다.' }, 400);
      }
    }

    // --- 입력 검증: summary ---
    if (summary !== undefined && summary !== null) {
      if (typeof summary !== 'string' || summary.length > MAX_SUMMARY_LENGTH) {
        return jsonResponse({ error: '요약 내용이 너무 깁니다.' }, 400);
      }
    }

    // --- RevenueCat 프리미엄 검증 ---
    // JWT로 검증된 uid로 조회 (클라이언트가 Purchases.logIn(uid)로 RevenueCat App User ID를 uid에 연결)
    const isPremium = await checkRevenueCatPremium(user.id);

    // --- 핑거프린트 필수 검증: 무료 사용자 + 비요약 요청만 (free_chat_usage 키) ---
    // 프리미엄 한도는 check_chat_access에서 auth.uid() 기준으로 집계되고,
    // 요약 요청은 p_skip_quota로 쿼터를 건너뛰므로 핑거프린트가 불필요하다.
    if (!isPremium && isSummaryRequest !== true && !fingerprint) {
      return jsonResponse(
        {
          error: '기기 확인에 실패했어요. 잠시 후 다시 시도해 주세요.',
          code: 'FINGERPRINT_REQUIRED',
        },
        400,
      );
    }

    // --- 접근 권한 체크 (쿼터 + 요청 제한) ---
    let accessResult: {
      allowed?: boolean;
      reason?: string;
      usage?: number;
      limit?: number;
      is_premium?: boolean;
    } | null = null;

    // 한도 정책은 DB가 단일 소스: check_chat_access 기본값
    // (free = chat_free_quota_limit(), daily 30회/86400s, minute 10회/60s)
    const { data, error: accessError } = await supabase.rpc('check_chat_access', {
      p_is_premium: isPremium,
      p_ip_address: ip,
      p_fingerprint: fingerprint,
      p_skip_quota: isSummaryRequest === true,
    });

    // RPC/DB 에러 → 500
    if (accessError) {
      console.error('[Access] RPC error:', accessError.message);
      return jsonResponse({ error: '서버 오류가 발생했습니다.', code: 'SERVER_ERROR' }, 500);
    }

    accessResult = data;

    // 접근 거부 → FREE_QUOTA_EXHAUSTED(403) / PREMIUM_DAILY_LIMIT·RATE_LIMITED(429)
    if (!accessResult?.allowed) {
      const reason = accessResult?.reason ?? 'UNKNOWN';

      if (reason === 'FREE_QUOTA_EXHAUSTED') {
        return jsonResponse(
          {
            error: '무료 사용 횟수를 모두 사용했습니다.',
            code: 'FREE_QUOTA_EXHAUSTED',
            usage: accessResult?.usage ?? 0,
            limit: accessResult?.limit ?? 0,
          },
          403,
        );
      }

      if (reason === 'PREMIUM_DAILY_LIMIT') {
        return jsonResponse(
          {
            error: '오늘의 질문 횟수를 모두 사용했습니다. 내일 다시 이용해 주세요.',
            code: 'PREMIUM_DAILY_LIMIT',
          },
          429,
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
      // locale에 맞는 few-shot 예시 주입
      systemMessage += `\n\n${locale === 'ko' ? FEW_SHOT_EXAMPLES_FOR_KR : FEW_SHOT_EXAMPLES_FOR_EN}`;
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
          model: 'gpt-4o-mini',
          messages,
          max_completion_tokens: 500,
          temperature: 0.7,
          frequency_penalty: 0.3,
          store: true,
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
        model: 'gpt-4o-mini',
        messages,
        max_completion_tokens: 2048,
        temperature: 0.7,
        frequency_penalty: 0.3,
        store: true,
        stream: true,
      }),
      signal: abortController.signal,
    });

    if (!openaiResponse.ok) {
      return jsonResponse({ error: 'AI 응답 생성 중 오류가 발생했습니다.' }, 502);
    }

    if (!openaiResponse.body) {
      return jsonResponse({ error: 'AI 응답 스트림을 생성할 수 없습니다.' }, 502);
    }

    const encoder = new TextEncoder();
    const reader = openaiResponse.body.getReader();
    const decoder = new TextDecoder();

    const STREAM_TIMEOUT_MS = 90_000;

    let clientDisconnected = false;
    let timedOut = false;

    // 클라이언트 계약: [DONE]은 서버가 정상 완료를 확인했을 때만 보낸다. [DONE] 없는 종료는 실패다.
    const stream = new ReadableStream({
      async start(controller) {
        const timeout = setTimeout(() => {
          timedOut = true;
          abortController.abort();
        }, STREAM_TIMEOUT_MS);

        let buffer = '';
        let finishReason: string | null = null;
        let streamError: unknown = null;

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

            // 종료 시 줄바꿈 없이 남은 마지막 줄까지 처리해 정상 답변을 실패로 판정하지 않는다
            buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = done ? '' : (lines.pop() ?? '');

            for (const line of lines) {
              const choice = parseUpstreamLine(line)?.choices?.[0];
              finishReason = choice?.finish_reason ?? finishReason;

              const content = choice?.delta?.content;
              if (content) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify(content)}\n\n`));
              }
            }

            if (done) break;
          }
        } catch (error) {
          streamError = error;
        } finally {
          clearTimeout(timeout);
          clearInterval(keepaliveInterval);
        }

        if (clientDisconnected) return;

        // finish_reason 수신 후의 읽기 실패는 답변 내용에 영향이 없어 완료로 본다
        if (isCompletedFinishReason(finishReason)) {
          if (finishReason === 'length') {
            console.warn('[Stream] Response truncated by max_completion_tokens');
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        } else {
          console.error('[Stream] Ended without completion:', {
            finishReason,
            timedOut,
            error: streamError instanceof Error ? streamError.message : streamError,
          });
        }
        controller.close();
      },
      cancel() {
        clientDisconnected = true;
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
