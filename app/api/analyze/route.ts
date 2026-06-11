import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const {
      targetName,
      courses,
      metrics,
      classificationData,
      instructionMethodData,
      creditRatioData,
      dayOfWeekData,
      timeSlotData
    } = await request.json();

    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Gemini API key is not configured.' }, { status: 500 });
    }

    // Format the prompt for Gemini
    const prompt = `
당신은 대학교 교육과정 분석 전문가입니다. 제공된 학과 강의 통계 데이터를 분석하여 다음 양식에 맞춰 마크다운 보고서를 작성해 주세요.

## 분석 대상
- 대학/학과: ${targetName}

## 강의 현황 데이터 요약
- 총 개설 강좌 수: ${metrics.totalCourses}개
- 총 수강 인원: ${metrics.totalEnrolled}명
- 평균 수강률: ${metrics.averageEnrollmentRate.toFixed(1)}%
- 원어 강의 비율: ${metrics.foreignLangRatio.toFixed(1)}%

## 상세 통계 데이터
1. 이수구분별 분포:
${classificationData.map((d: any) => `- ${d.label}: 강좌수 ${d.count}개, 평균 수강인원 ${d.avgEnrolled}명`).join('\n')}

2. 수업방법 분포:
${instructionMethodData.map((d: any) => `- ${d.label}: 강좌수 ${d.value}개 (${d.percentage.toFixed(1)}%)`).join('\n')}

3. 학점 구성 비율:
${creditRatioData.map((d: any) => `- ${d.label}: 강좌수 ${d.value}개 (${d.percentage.toFixed(1)}%)`).join('\n')}

4. 요일별 분포:
${dayOfWeekData.map((d: any) => `- ${d.label}: 강좌수 ${d.value}개`).join('\n')}

5. 시간대별 분포:
${timeSlotData.map((d: any) => `- ${d.label}: 강좌수 ${d.value}개 (${d.percentage.toFixed(1)}%)`).join('\n')}

6. 주요 강좌 정보 (상위 50개):
${courses.slice(0, 50).map((c: any) => {
  const enrolled = parseInt(c["수강"] || "0", 10);
  const capacity = parseInt(c["정원"] || "0", 10);
  const rate = capacity > 0 ? ((enrolled / capacity) * 100).toFixed(1) : "0.0";
  return `- ${c["교과목명"]} (${c["담당교수"] || "교수 미지정"}): ${c["이수구분"]}, ${c["학점"]}학점, 수강/정원: ${enrolled}/${capacity} (${rate}%)`;
}).join('\n')}

## 분석 요청 항목 (반드시 아래 구조와 동일한 제목 및 형식으로 작성해 주세요):
# AI 강의 데이터 종합 분석 보고서

**대상 대학(원):** ${targetName && typeof targetName === 'string' ? targetName.split(" - ")[0] : (targetName || '알 수 없음')}  
${targetName && typeof targetName === 'string' && targetName.includes(" - ") ? `**대상 학과(부):** ${targetName.split(" - ")[1]}  ` : ""}
**데이터 요약:** 총 ${metrics.totalCourses}개 강좌 개설, 평균 수강률 ${metrics.averageEnrollmentRate.toFixed(1)}%, 원어 강의 비율 ${metrics.foreignLangRatio.toFixed(1)}%  

---

## 1. 전체 개요 및 특징
[여기에 해당 학과/대학의 개설 강좌 수 및 수강인원 분포, 수강 열기의 원인과 전반적인 개요를 서술해 주세요.]

---

## 2. 이수구분별 분석
[이수구분(전공필수, 전공선택, 교양 등)에 따른 강좌수 비중 및 각 이수구분별 평균 수강률의 차이와 원인을 분석해 주세요.]

---

## 3. 수강률 분석
- **인기 강좌 (수강률 90% 이상):** [구체적인 인기 강좌명과 교수명 언급 및 인기를 끄는 요인 기재]
- **미달 우려 강좌 (수강률 50% 미만):** [구체적인 미달 우려 강좌명과 수강 기피 요인 분석]

---

## 4. 수업 방법 및 시간대 분석
[대면/비대면/혼합 등 수업 진행 방식에 따른 특징과, 학생들이 선호하거나 기피하는 시간대/요일의 개설 현황을 분석해 주세요.]

---

## 5. 개선 제안 및 인사이트
1. [핵심 교과목 수강권 확보를 위한 대안]
2. [비인기/미달 강좌 개선 방향]
3. [교육 서비스 질 향상 및 인프라적 지원 방안]

작성 언어: 한국어. 전문적이고 분석적인 어조로 보고서답게 작성해 주세요.
`;

    // Try a chain of model versions for robustness against high demand (503) or rate limits
    const modelsToTry = [
      'gemini-3.1-flash-lite',
      'gemini-3.5-flash',
      'gemini-2.5-flash',
      'gemini-2.0-flash-lite'
    ];

    let response: Response | null = null;
    let lastError: any = null;

    for (const model of modelsToTry) {
      try {
        response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: prompt,
                    },
                  ],
                },
              ],
            }),
          }
        );

        if (response.ok) {
          break; // Request succeeded!
        } else {
          const errText = await response.text();
          console.warn(`Model ${model} failed with status ${response.status}:`, errText);
          lastError = { status: response.status, statusText: response.statusText, details: errText };
        }
      } catch (err: any) {
        console.warn(`Fetch error for model ${model}:`, err.message);
        lastError = err;
      }
    }

    if (!response || !response.ok) {
      return NextResponse.json(
        { error: `Gemini API failed after trying all models. Last error: ${lastError?.statusText || lastError?.message || 'Unknown error'}`, details: lastError?.details || '' },
        { status: 500 }
      );
    }

    const resData = await response.json();
    const markdownContent = resData.candidates?.[0]?.content?.parts?.[0]?.text || '';

    return NextResponse.json({ report: markdownContent });
  } catch (err: any) {
    console.error('API analyze error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
