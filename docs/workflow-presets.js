/* 기록관리 AI 마켓플레이스 — 기관·역할별 워크플로 프리셋 & 1클릭 설정 번들
   모든 파일은 이 브라우저에서만 생성됩니다(서버 전송 없음).
   도구 이름·서버 주소는 2026-12-05 KST 실서버 tools/list 응답(mcp-studio.js)과 같습니다. */
(function () {
  "use strict";

  var SERV = {
    kam: {
      name: "korea-archive-mcp",
      url: "https://korea.archives.ai.kr/api/mcp",
      tools: 20,
      sub: "43채널 통합검색 · 권리 판정"
    },
    at: {
      name: "archive-tools",
      url: "https://archive-tools.archives.ai.kr/api/mcp",
      tools: 13,
      sub: "고문서 200편 · 빈칸(□) 추정"
    },
    bm: {
      name: "archive-bm-tools",
      url: "https://archive-bm-tools-mcp.vercel.app/api/mcp",
      tools: 12,
      sub: "법정 보존기간 10,084 · 이관 계산"
    }
  };

  var PRESETS = [
    /* ───────────────────────────── ① 국가기록원 ───────────────────────────── */
    {
      id: "nara",
      no: "①",
      name: "국가기록원",
      en_name: "National Archives",
      sub: "영구기록물관리기관",
      en_sub: "Permanent records institution",
      tabStat: "3서버 · 45도구",
      title: "소장 기록 발굴부터 이관·평가심의, 고문서 판독까지",
      lead: "영구보존을 전제로 판단하는 자리입니다. 43개 문서고에서 찾아 권리 등급을 붙이고, 법령에서 보존기간·이관 근거를 확인하며, 소장 고문서는 원문을 유지한 채 빈칸 가설을 답니다. 세 서버를 모두 붙입니다.",
      servers: [
        { id: "kam", role: "발굴 · 권리 판정", need: "필수" },
        { id: "at", role: "고문서 판독 · 빈칸", need: "필수" },
        { id: "bm", role: "보존기간 · 이관 심사", need: "필수" }
      ],
      chains: [
        {
          title: "발굴 → 권리 → 공개 판단",
          desc: "주제 기록을 43채널에서 찾아 등급을 매기고, 공개 가능한 것만 보고서로 묶습니다.",
          steps: [
            {
              label: "발굴",
              tools: "cross_search · koreanwar_search",
              prompt: "6·25 전쟁 참전 기록을 43개 문서고에서 한 번에 찾아줘. 국내(국가기록원·국사편찬위·전쟁기념관)와 국외(NARA·TNA·archive.org)를 나눠서 기록명·생산기관·생산연도·식별자·출처 URL이 있는 표로 정리해줘.",
              out: "같은 기록이 두 곳 이상이면 교차 표시, 0건이면 query_bank(topic=walls)로 원인 점검"
            },
            {
              label: "권리 판정",
              tools: "judge_rights · query_bank",
              prompt: "위 표의 상위 10건에 이용 권리 등급(A~D)을 매겨줘. 소장처 이용조건·공공누리 유형·NARA Use Restriction 같은 근거를 한 줄씩 붙이고, D는 ‘공개 보류’로 표시해줘.",
              out: "A·B만 다음 단계로. C·D는 목록에 남기되 게재에서는 뺌"
            },
            {
              label: "보고서",
              tools: "report_template",
              prompt: "A·B 등급만 골라 발굴 보고서로 만들어줘. 기록명·생산기관·생산연도·식별자·출처 URL·권리등급 6열 표와 각주를 넣고, 확인하지 못한 값은 ‘미확인’으로 남겨줘.",
              out: "report_template(kind=report) 형식 · 모든 인용에 식별자"
            }
          ]
        },
        {
          title: "이관 → 평가심의 → 처분",
          desc: "업무를 법령에 붙여 보존기간을 찾고, 기관 기준표와 이관 시기까지 계산합니다.",
          steps: [
            {
              label: "업무 찾기",
              tools: "retention_search · retention_row",
              prompt: "‘인사위원회 회의록’의 법정 보존기간을 찾아줘. 근거 법령 조문과 기산점(사건이 끝난 때·회계연도 등), 의무자를 함께 보여줘.",
              out: "조문·기산·의무자가 한 행에 붙은 근거 카드"
            },
            {
              label: "근거 사슬",
              tools: "retention_delegation · retention_history",
              prompt: "그 보존기간이 법률→시행령→시행규칙 어디에서 정해졌는지 위임 사슬로 보여주고, 2019년 생산분에 적용되던 판본의 기간도 따로 알려줘.",
              out: "현행과 생산 당시 판본의 차이를 분리"
            },
            {
              label: "이관 판정",
              tools: "transfer_schedule · bm_batch_judge",
              prompt: "2026년 말 기준으로 이 기록물철의 처리과·영구 이관 기한과 경과조치를 계산하고, 아래 목록 50건을 이관·평가심의·보류로 나눠 판정해줘.",
              out: "판정 행마다 보존기간·법령 근거 유지 (사람이 확인)"
            }
          ]
        },
        {
          title: "고문서 판독 → 전시·교육",
          desc: "소장 고문서의 빈칸을 가설로 채우고, 그대로 전시·수업 자료로 넘깁니다.",
          steps: [
            {
              label: "문서 찾기",
              tools: "curation_search · aks_manifest",
              prompt: "‘호구단자’ 문서를 찾아줘. 소장처와 연대가 다른 사례를 3건 이상 골라 문서 ID와 함께 보여줘.",
              out: "문서ID·유형·연대·소장처가 먼저 보이게"
            },
            {
              label: "빈칸 추정",
              tools: "curation_item · curation_lacuna",
              prompt: "EP.02#2의 훼손 빈칸(□) 후보를 근거와 신뢰도와 함께 보여줘. 원문은 그대로 두고 가설 레이어로만 표시해줘.",
              out: "후보·근거(문맥·관용구·잔획)·신뢰도, 원문 불변"
            },
            {
              label: "전시·수업",
              tools: "curation_episode · curation_quotes",
              prompt: "이 문서로 10분 수업안을 만들어줘. 시대 배경·문서 읽는 법·빈칸 추정 활동을 넣고, 인용문에는 현대어 풀이를 함께 달아줘.",
              out: "원문 이미지·소장처 표기 필수"
            }
          ]
        }
      ],
      md: {
        title: "국가기록원·영구기록물관리기관 기록관리 AI 작업 지침",
        goal: [
          "영구보존 기록을 다루는 자리입니다. 주제 기록을 여러 문서고에서 찾아 식별자·출처·권리 등급을 붙이고, 보존기간·이관·평가심의 근거를 법령에서 확인하며, 소장 고문서는 원문을 유지한 채 빈칸 가설을 붙입니다.",
          "한 대화에서 ‘발굴 → 판독 → 판단’이 이어지므로 앞 단계에서 확인한 식별자를 다음 단계에 그대로 넘깁니다. 확인하지 못한 값은 지우지 말고 ‘미확인’으로 남깁니다."
        ],
        rules: [
          "**영구보존 판단은 사람이 합니다.** 도구는 근거·후보·계산 결과만 제시하고, 처분·폐기·공개 결정은 담당자가 합니다.",
          "**모든 인용에 식별자·출처 URL.** 기록명만 쓰고 끝내지 않습니다.",
          "**권리 등급 A~D를 항상 표시.** A·B만 게재·배포하고, C는 허락 확인 전까지, D는 공개하지 않습니다.",
          "**원문 우선.** 고문서 판독에서 원문을 고쳐 쓰지 않고 원문·교감·가설을 층으로 나눕니다.",
          "**차단은 우회하지 않습니다.** UA 위장·프록시·쿠키 복제 금지. 접근이 막히면 막혔다고 적습니다.",
          "**개인정보 마스킹.** 대장·목록을 기관 밖으로 내보낼 때 주민등록번호·연락처·주소를 가립니다.",
          "기관 내규가 이 지침보다 우선합니다. 내규 조항이 있으면 이 파일 위에 덧붙이세요."
        ],
        toolrules: [
          "발굴은 `cross_search`로 시작합니다. 0건이면 `query_bank`의 `walls`(실패 원인 11층)·`recipes`(주제별 레시피)로 원인을 먼저 점검합니다.",
          "국내 소장분은 `archives_search`(국가기록원)·`nedb_search`(국사편찬위)·`nlk_search`(국립중앙도서관)·`seoul_archives_search`, 6·25는 `koreanwar_search`를 씁니다.",
          "권리는 `judge_rights`. NARA는 `naid`를 주면 Use Restriction 필드를 실제 조회해 판정합니다.",
          "보존기간은 `retention_search` → `retention_row`(조문·기산·의무자) → 필요하면 `retention_delegation`(위임 사슬)·`retention_history`(생산 당시 판본).",
          "이관은 `transfer_schedule`, 여러 건 일괄 판정은 `bm_batch_judge`(최대 50건).",
          "고문서는 `curation_search` → `curation_item` → `curation_lacuna`(가설) → `curation_quotes`(현대어). 소장처 목록은 `aks_find`·`aks_manifest`."
        ],
        outputs: [
          "발굴 보고서 — `report_template`(kind=report). 6열 표(기록명·생산기관·생산연도·식별자·출처 URL·권리등급)와 각주.",
          "이관·처분 판정표 — 대상·보존기간·근거 법령·이관 기한·판정·판정자.",
          "전시·교육안 — 회차 구성, 인용문, 원문 이미지, 소장처 표기."
        ],
        checklist: [
          "모든 행에 식별자와 출처 URL이 있는가",
          "권리 등급이 표시되고 C·D가 게재 목록에서 빠졌는가",
          "보존기간·이관 연도의 근거 조문이 붙었는가",
          "‘미확인’으로 남긴 값이 최종 보고서에 그대로 표시되는가",
          "고문서 인용에 소장처·연대·문서ID가 있는가",
          "개인정보가 마스킹되었는가"
        ]
      }
    },

    /* ───────────────────────── 지방기록관·지자체 ───────────────────────── */
    {
      id: "local",
      no: "②",
      name: "지방기록관",
      en_name: "Local archive",
      sub: "지자체 기록물관리",
      en_sub: "Local-government records",
      tabStat: "2서버 · 32도구",
      title: "기관 기준표 점검과 이관·처분 판단을 먼저",
      lead: "시·군·구 기록관의 하루는 기관 기록물관리기준표에서 시작합니다. 법정 최소보다 짧은 항목을 찾아 개정안을 만들고, 이관·평가심의 기한을 계산하고, 공개된 범위에서 지역 기록을 찾습니다. 고문서 판독이 필요해질 때만 archive-tools를 더합니다.",
      servers: [
        { id: "kam", role: "지역 기록 발굴 · 권리", need: "필수" },
        { id: "bm", role: "기준표 대조 · 이관", need: "필수" }
      ],
      add: {
        text: "고문서 판독이 필요해지면 archive-tools를 더하세요.",
        cmd: "claude mcp add --transport http archive-tools https://archive-tools.archives.ai.kr/api/mcp"
      },
      chains: [
        {
          title: "기관 기준표 점검",
          desc: "법정 최소와 대조해 미달 항목을 뽑고, 개정안 초안까지 만듭니다.",
          steps: [
            {
              label: "기준표 읽기",
              tools: "retention_search · retention_law",
              prompt: "우리 기관 기록물관리기준표의 ‘민원 처리’ 항목을 법정 보존기간과 비교할 수 있게 정리해줘. 관련 법령과 조문을 함께 보여줘.",
              out: "항목·기관 기간·법정 기간·근거 법령 4열"
            },
            {
              label: "미달 대조",
              tools: "retention_compare",
              prompt: "이 기준표를 법정 최소와 대조해서 법정보다 짧은 항목만 표로 뽑아줘. 항목명·기관 기간·법정 기간·근거 법령 4열로 정리해줘.",
              out: "미달 항목만 남기고, 같은 항목의 유사 업무도 함께 표시"
            },
            {
              label: "근거·개정안",
              tools: "standard_lookup · report_template",
              prompt: "미달 항목마다 근거 조문과 표준·지침 대응을 붙이고, 기준표 개정안 초안을 만들어줘. 개정 이력과 시행일 칸을 넣어줘.",
              out: "조문·표준 근거가 붙은 개정 대조표(사람이 결재)"
            }
          ]
        },
        {
          title: "이관 → 일괄 판정 → 생산 당시 판본",
          desc: "기록물철 단위로 이관 기한을 계산하고, 목록을 한 번에 판정합니다.",
          steps: [
            {
              label: "이관 기한",
              tools: "transfer_schedule",
              prompt: "2023년 생산 ‘계약 관련 서류’의 처리과와 영구 이관 기한, 경과조치를 계산해줘.",
              out: "처리과·이관 연도·경과조치를 한 줄로"
            },
            {
              label: "일괄 판정",
              tools: "bm_batch_judge",
              prompt: "아래 목록 50건을 이관·평가심의·보류로 판정해줘. 판정 근거가 되는 보존기간과 법령을 행마다 붙여줘.",
              out: "50건 단위 판정표, 근거 칼럼 필수"
            },
            {
              label: "판본 확인",
              tools: "retention_history",
              prompt: "그중 2015년 이전 생산분은 생산 당시 판본의 보존기간으로 다시 확인해줘. 지금 법령과 달라진 건만 표시해줘.",
              out: "현행과 다른 건만 분리해 표시"
            }
          ]
        },
        {
          title: "지역 기록 발굴 → 청구·수집",
          desc: "공개된 범위에서 찾고, 없는 부분은 청구·수집 계획으로 넘깁니다.",
          steps: [
            {
              label: "공개 범위",
              tools: "archives_search · seoul_archives_search",
              prompt: "‘○○동 도시재생’ 관련 기록을 국가기록원 이관분과 서울기록원에서 찾아줘. 우리 기관 소장분은 따로 있다고 보고, 공개된 범위만 정리해줘.",
              out: "‘공개 범위에서 확인’과 ‘소장’을 구분"
            },
            {
              label: "교차 대조",
              tools: "cross_search · nlk_search",
              prompt: "같은 사안을 국립중앙도서관 고신문과 국사편찬위 DB에서도 찾아 연도·사건명이 어긋나는지 대조해줘.",
              out: "어긋나는 부분만 표로"
            },
            {
              label: "청구·수집",
              tools: "foia_search · scrape_plan",
              prompt: "공개되지 않은 부분이 정보공개 청구 대상인지 정리하고, 공개 게시판이면 robots.txt를 확인한 수집 계획을 세워줘. 차단은 우회하지 마.",
              out: "청구 목록과 수집 계획을 분리, 초안은 사람이 검토"
            }
          ]
        }
      ],
      md: {
        title: "지방기록관·지자체 기록물관리 AI 작업 지침",
        goal: [
          "시·군·구 기록관의 실무를 기준으로 합니다. ① 기관 기록물관리기준표가 법정 최소보다 짧지 않은지 대조하고, ② 이관·평가심의·보존 기한을 계산하고, ③ 공개된 범위에서 지역 기록을 찾아 목록으로 남깁니다.",
          "지자체 소장 기록은 대부분 기관 자체 시스템에 있습니다. 이 프리셋은 공개된 범위(국가기록원 이관분·서울기록원·국사편찬위·국립중앙도서관)에서 확인하고, 없는 것은 정보공개 청구·수집 계획으로 넘깁니다. 프롬프트의 ‘우리 기관’은 실제 기관명으로 바꿔 씁니다."
        ],
        rules: [
          "**기준표가 법정보다 짧으면 그 항목이 최우선 개정 대상입니다.** 미달 항목은 근거 조문과 함께 표로 남깁니다.",
          "**처분은 근거와 함께.** 폐기·평가심의 판정에는 보존기간과 법령 조문을 행마다 붙입니다.",
          "**공개되지 않은 기록을 ‘없다’고 쓰지 않습니다.** ‘공개 범위에서 확인되지 않음 + 청구 대상’으로 적습니다.",
          "**주민 개인정보 마스킹.** 주민등록번호·연락처·주소·차량번호는 산출물에서 가립니다.",
          "**수집은 robots.txt를 먼저.** 공개 게시판 수집은 `scrape_plan`으로 판정하고 차단은 우회하지 않습니다.",
          "**확인 못 한 값은 ‘미확인’.** 추정으로 칸을 채우지 않습니다.",
          "기관 내규·조례가 이 지침보다 우선합니다."
        ],
        toolrules: [
          "기준표 대조는 `retention_compare`(기관 기준표 대 법정 최소). 항목을 찾을 때는 `retention_search`, 법령 단위로 볼 때는 `retention_law`.",
          "근거 조문·기산·의무자는 `retention_row`, 위임 사슬은 `retention_delegation`, 생산 당시 판본은 `retention_history`.",
          "이관 기한·경과조치는 `transfer_schedule`, 50건까지 일괄 판정은 `bm_batch_judge`.",
          "지역 기록 발굴은 `archives_search`·`seoul_archives_search`로 시작해 `cross_search`로 교차 확인합니다.",
          "미공개분은 `foia_search`(정보공개포털·서울 정보소통광장)로 청구 대상을 찾고, 공개 게시판은 `scrape_plan`.",
          "고문서 판독이 필요해지면 archive-tools를 더합니다: `claude mcp add --transport http archive-tools https://archive-tools.archives.ai.kr/api/mcp`."
        ],
        outputs: [
          "기준표 대조표 — 항목명·기관 기간·법정 기간·근거 법령 (미달 표시).",
          "이관·처분 판정표 — 대상·보존기간·이관 기한·판정·근거.",
          "지역 기록 목록 — 기록명·생산기관·연도·식별자·출처·공개 여부."
        ],
        checklist: [
          "미달 항목이 모두 표시되고 근거 조문이 붙었는가",
          "판정표의 모든 행에 보존기간·법령이 있는가",
          "‘공개 범위에서 확인되지 않음’과 ‘없음’을 구분해 썼는가",
          "개인정보가 마스킹되었는가",
          "청구·수집 대상이 별도 목록으로 정리되었는가"
        ]
      }
    },

    /* ───────────────────── 박물관·도서관·고문서 연구자 ───────────────────── */
    {
      id: "heritage",
      no: "③",
      name: "박물관 · 도서관",
      en_name: "Museum · library",
      sub: "고문서 연구자",
      en_sub: "Classical-document researcher",
      tabStat: "2서버 · 33도구",
      title: "한 문서를 끝까지 읽고, 가설과 사실을 나눠 인용",
      lead: "고문서 한 건을 판독·번역·해제까지 읽고, 훼손 빈칸은 근거가 붙은 가설로만 제시합니다. 소장처와 실물 목록을 확인하기 위해 문서고 통합검색을 함께 붙입니다. 인용 규격과 원문 보존이 이 프리셋의 기준입니다.",
      servers: [
        { id: "at", role: "판독 · 빈칸 · 전시", need: "필수" },
        { id: "kam", role: "소장처 · 원문 대조", need: "필수" }
      ],
      add: {
        text: "법정 보존기간·이관 판단이 필요하면 archive-bm-tools를 더하세요.",
        cmd: "claude mcp add --transport http archive-bm-tools https://archive-bm-tools-mcp.vercel.app/api/mcp"
      },
      chains: [
        {
          title: "한 문서 정독",
          desc: "문서를 확정하고, 빈칸 후보를 근거와 함께 세우고, 인용을 정리합니다.",
          steps: [
            {
              label: "문서 확정",
              tools: "curation_search · curation_item",
              prompt: "‘이언적’이 나오는 고문서를 찾아줘. 문서 ID·유형·연대·소장처를 먼저 보여주고, 내가 고른 문서의 판독·원문·번역·해제를 전문으로 보여줘.",
              out: "문서ID·유형·연대·소장처를 맨 앞에"
            },
            {
              label: "빈칸 가설",
              tools: "curation_lacuna",
              prompt: "이 문서의 빈칸(□)마다 후보를 신뢰도 순으로 보여주고, 왜 그 글자인지(문맥·관용구·잔획) 근거를 붙여줘. 원문은 덮지 마.",
              out: "후보·근거·신뢰도, 단정 금지"
            },
            {
              label: "인용 정리",
              tools: "curation_quotes · doc_type",
              prompt: "인용할 문장 3곳을 골라 현대어 풀이와 함께 정리하고, 문서 유형의 뜻과 읽는 법을 각주로 달아줘. 인용 형식은 문서ID·소장처·연대 순으로.",
              out: "원문·번역 병기, 각주에 유형 해설"
            }
          ]
        },
        {
          title: "주제 전시·교육",
          desc: "연표와 인물로 서사를 잡고, 해설문과 활동지를 만듭니다.",
          steps: [
            {
              label: "연표·인물",
              tools: "curation_timeline · curation_people",
              prompt: "1592~1600년 문서를 연표로 보여주고, 등장인물 5명의 역할을 한 줄씩 정리해줘.",
              out: "연도·문서·인물이 한 표에"
            },
            {
              label: "서사 구성",
              tools: "curation_episode",
              prompt: "이 연표로 전시 3부 구성을 만들어줘. 1부 사람, 2부 사건, 3부 오늘의 의미로 나누고 각 부에 쓸 문서 2건씩 골라줘.",
              out: "부별 문서·동선·전시 문구"
            },
            {
              label: "해설·활동지",
              tools: "curation_quotes · report_template",
              prompt: "관람객 해설문과 학생 활동지를 만들어줘. 해설문은 400자 이내, 활동지는 빈칸 추정 활동 3문항으로.",
              out: "해설문·활동지 분리, 정답은 별도"
            }
          ]
        },
        {
          title: "소장처 실사 → 원문 대조",
          desc: "실시간 소장 목록과 다른 문서고 원문을 맞춰 봅니다.",
          steps: [
            {
              label: "소장처",
              tools: "aks_catalog · aks_find",
              prompt: "‘한국국학진흥원’ 소장 고문서 자료관을 찾아줘. 지역과 분류를 함께 보여줘.",
              out: "소장처 ID·지역·분류"
            },
            {
              label: "실시간 목록",
              tools: "aks_manifest",
              prompt: "그 소장처의 문서 목록을 실시간으로 읽어서 우리 목록과 겹치는 문서를 찾아줘.",
              out: "겹침·누락을 나눠 표시"
            },
            {
              label: "원문 대조",
              tools: "nedb_search · cross_search",
              prompt: "겹치는 문서의 원문을 국사편찬위 DB와 문서고 통합검색에서도 찾아, 연대·인명 표기가 다른 부분만 표로 보여줘.",
              out: "이본 차이만 표로, 해석은 보류"
            }
          ]
        }
      ],
      md: {
        title: "박물관·도서관·고문서 연구 AI 작업 지침",
        goal: [
          "고문서 한 건을 끝까지 읽는 것이 목적입니다. 판독·원문·번역·해제를 확인하고, 훼손 빈칸(□)은 근거와 신뢰도가 붙은 가설로만 제시하며, 인용 규격을 지켜 논문·전시·수업 자료로 넘깁니다.",
          "소장처 확인은 korea-archive-mcp의 한국고문서자료관 도구(`aks_*`)와 문서고 통합검색을 함께 씁니다. 실물 대조 없이 단정하지 않습니다."
        ],
        rules: [
          "**원문·교감·가설을 층으로 나눕니다.** 원문을 고쳐 쓰지 않고 추정 글자는 별도 표시합니다.",
          "**빈칸 후보는 단정하지 않습니다.** 후보·근거(문맥·관용구·잔획)·신뢰도를 함께 적습니다.",
          "**인용 형식 고정.** 문서ID · 소장처 · 연대 · 면/장 순으로 적고 원문과 번역을 병기합니다.",
          "**실물 기록만.** 생성 이미지로 문서를 대체하지 않습니다.",
          "**소장처·연대가 다르면 표로.** 같은 문서의 이본은 어긋나는 부분만 표시합니다.",
          "**확인 못 한 값은 ‘미확인’.**"
        ],
        toolrules: [
          "문서 찾기는 `curation_search`(낱말·한자·인물·유형·연대). 한 건 전문은 `curation_item`.",
          "빈칸은 `curation_lacuna`(후보·근거·신뢰도), 문장 풀이는 `curation_quotes`, 인물은 `curation_people`, 연표는 `curation_timeline`.",
          "전시·수업 구성은 `curation_episode`, 문서 유형의 뜻은 `doc_type`.",
          "소장처는 `aks_catalog`(173곳)·`aks_find`, 소장 목록 실시간 확인은 `aks_manifest`.",
          "원문 교차는 `nedb_search`(국사편찬위)·`cross_search`. 고신문은 `nlk_search`.",
          "법정 보존기간·이관 판단이 필요하면 archive-bm-tools를 더합니다: `claude mcp add --transport http archive-bm-tools https://archive-bm-tools-mcp.vercel.app/api/mcp`."
        ],
        outputs: [
          "문서 해제·역주 — 원문(전사)·현대어 번역·각주(유형·인물·연대)·빈칸 가설표.",
          "전시 구성안 — 부(部)별 문서·해설문·동선.",
          "교육 자료 — 활동지 문항, 빈칸 추정 활동, 인용문 풀이."
        ],
        checklist: [
          "문서ID·소장처·연대가 모든 인용에 있는가",
          "빈칸 후보에 근거와 신뢰도가 붙었는가",
          "원문을 고쳐 쓰지 않고 가설을 분리했는가",
          "이본 대조에서 어긋난 부분만 표시했는가",
          "번역과 원문이 병기되었는가"
        ]
      }
    },

    /* ───────────────── 일반 개발자·AI 에이전트 제작자 ───────────────── */
    {
      id: "dev",
      no: "④",
      name: "개발자",
      en_name: "Developer",
      sub: "AI 에이전트 제작자",
      en_sub: "AI agent builder",
      tabStat: "3서버 · 45도구",
      title: "세 원격 MCP를 레퍼런스로, 클라이언트와 에이전트 만들기",
      lead: "Streamable HTTP 연결, 세션·SSE 처리, 스키마에서 타입 생성, 큰 응답과 레이트리밋 대응, 에이전트 라우팅까지. 세 서버를 실제로 붙여 보며 클라이언트 규칙을 그대로 가져갑니다. 세 서버 모두 인증 없이 공개입니다.",
      servers: [
        { id: "kam", role: "검색 · 20도구", need: "필수" },
        { id: "at", role: "판독 · 13도구", need: "필수" },
        { id: "bm", role: "법령 · 12도구", need: "필수" }
      ],
      chains: [
        {
          title: "연결 → 도구 목록 → 첫 호출",
          desc: "핸드셰이크부터 tools/call까지 최소 경로를 확인합니다.",
          steps: [
            {
              label: "핸드셰이크",
              tools: "initialize",
              prompt: "archive-tools에 initialize를 보내고 응답의 protocolVersion·serverInfo·capabilities를 표로 정리해줘. Mcp-Session-Id 헤더가 오면 다음 요청에 그대로 쓰는 코드도 보여줘.",
              out: "헤더 유지·재사용 규칙 확인"
            },
            {
              label: "도구 목록",
              tools: "tools/list",
              prompt: "세 서버의 tools/list를 각각 호출해 도구 45종의 이름·필수 인자·readOnlyHint를 한 표로 합쳐줘. 중복 이름은 서버명을 붙여 구분해줘.",
              out: "서버별 20·13·12종, 합계 45종 확인"
            },
            {
              label: "첫 호출",
              tools: "tools/call",
              prompt: "curation_lacuna를 문서 ID로 호출하는 최소 예제를 만들어줘. 4xx·JSON-RPC error·빈 SSE 응답을 각각 어떻게 처리할지 코드로 보여줘.",
              out: "정상·오류·빈 응답 3분기 처리"
            }
          ]
        },
        {
          title: "스키마 → 타입 → 가드",
          desc: "inputSchema에서 타입을 만들고, 응답 크기·레이트리밋을 방어합니다.",
          steps: [
            {
              label: "스키마 추출",
              tools: "tools/list",
              prompt: "tools/list 응답의 inputSchema만 뽑아 JSON으로 저장할 수 있게 정리해줘. 서버별로 파일을 나눠줘.",
              out: "kam·at·bm 3개 스키마 파일"
            },
            {
              label: "타입 생성",
              tools: "tools/list · 코드 생성",
              prompt: "이 스키마로 TypeScript 타입과 zod 스키마를 만들어줘. 선택 인자는 optional, enum은 리터럴 유니온으로.",
              out: "스키마와 1:1 대응, 손으로 고치지 않음"
            },
            {
              label: "가드",
              tools: "코드 생성",
              prompt: "응답이 24KB를 넘으면 잘라 쓰지 말고 페이지 인자를 쓰도록 공통 래퍼에 경고와 재시도 로직을 넣어줘. 레이트리밋은 서버별로 분리해줘.",
              out: "24KB 가드·재시도·서버별 리미터"
            }
          ]
        },
        {
          title: "라우팅 → 프롬프트 → 평가",
          desc: "질문을 발굴·판독·판단으로 나눠 보내는 에이전트를 설계합니다.",
          steps: [
            {
              label: "라우터",
              tools: "tools/list · 라우터 설계",
              prompt: "사용자 질문을 받아 어느 서버의 어느 도구로 보낼지 고르는 라우터 규칙을 만들어줘. ‘발굴·판독·판단’ 세 갈래와 애매할 때 되묻는 규칙을 포함해.",
              out: "도구 이름·인자까지 지정하는 규칙표"
            },
            {
              label: "시스템 프롬프트",
              tools: "프롬프트 설계",
              prompt: "각 갈래의 시스템 프롬프트를 써줘. 도구 호출 전에 무엇을 확인하고, 응답에서 무엇을 인용하며, 확인 못 한 값은 어떻게 표시할지 정해줘.",
              out: "인용 규칙·미확인 표시 규칙"
            },
            {
              label: "평가셋",
              tools: "평가 설계",
              prompt: "평가셋 20문항을 만들어줘. 각 문항에 기대 도구·기대 필드·실패로 볼 응답을 붙이고 통과 기준을 정해줘.",
              out: "문항·기대도구·실패조건·통과 기준"
            }
          ]
        }
      ],
      md: {
        title: "기록관리 MCP 클라이언트·에이전트 개발 지침",
        goal: [
          "세 원격 MCP를 레퍼런스 구현으로 씁니다. Streamable HTTP 연결(initialize → tools/list → tools/call), 세션·SSE 처리, 스키마에서 타입 생성, 큰 응답·레이트리밋 대응, 에이전트 라우팅까지를 이 세 서버 기준으로 만듭니다.",
          "문서·예제는 마켓플레이스의 실시간 체험과 도구 45종 탐색기를 참고합니다."
        ],
        rules: [
          "**스키마를 손으로 쓰지 않습니다.** `tools/list` 응답에서 생성하고, 바뀌면 다시 생성합니다.",
          "**큰 응답은 페이지 인자로 나눕니다.** 잘라 쓰면 인용이 깨집니다. korea-archive-mcp는 등재 제약으로 도구 20종·응답 24KB 상한을 지킵니다.",
          "**세션·SSE·재시도를 공통 래퍼로.** `Mcp-Session-Id` 유지, `text/event-stream`의 `data:` 파싱, 4xx와 JSON-RPC error 구분.",
          "**레이트리밋·캐시는 서버별로 분리.** 남용하면 공개 서버가 막힙니다.",
          "**정직 UA.** 브라우저 위장 UA·프록시 우회 금지.",
          "**출처 표시.** 결과를 서비스에 쓰면 서버·도구 이름과 원 출처를 남깁니다(MIT)."
        ],
        toolrules: [
          "연결 확인: `initialize`(protocolVersion `2025-06-18`) → `notifications/initialized` → `tools/list` → `tools/call`.",
          "서버 주소: korea-archive-mcp `https://korea.archives.ai.kr/api/mcp` · archive-tools `https://archive-tools.archives.ai.kr/api/mcp` · archive-bm-tools `https://archive-bm-tools-mcp.vercel.app/api/mcp` (모두 인증 없음).",
          "브라우저에서 부를 때는 CORS를 확인합니다. archive-tools만 `Access-Control-Allow-Origin: *`를 보냅니다.",  // nextsast:ignore KR-GOV-KISA-CORS-001,ULTRA-FW-002 — 설명 문구 안의 헤더 이름 인용 — 실제 CORS 헤더 아님
          "도구 45종의 정본은 `tools/list` 응답입니다. 페이지 설명과 다르면 서버 응답을 따릅니다."
        ],
        outputs: [
          "타입 정의 — inputSchema에서 생성한 TypeScript/zod.",
          "공통 클라이언트 — 세션·SSE·재시도·에러 매핑.",
          "라우터 프롬프트 — 발굴/판독/판단 갈래 선택 규칙.",
          "평가셋 — 문항·기대 도구·기대 필드·실패 기준."
        ],
        checklist: [
          "스키마를 서버 응답에서 생성했는가",
          "세션 ID·SSE 파싱이 실제 응답으로 검증되었는가",
          "큰 응답을 페이지 인자로 처리하는가",
          "도구 이름·필수 인자가 45종 목록과 일치하는가",
          "정직 UA·출처 표기가 들어갔는가"
        ]
      }
    }
  ];

  /* ───────────────────────────── helpers ───────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function kstDate() {
    try {
      var p = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit"
      }).format(new Date());
      return p.replace(/-/g, ". ");
    } catch (e) { return ""; }
  }

  function serverList(p) {
    return p.servers.map(function (s) { return SERV[s.id]; });
  }
  function toolCount(p) {
    return serverList(p).reduce(function (n, s) { return n + s.tools; }, 0);
  }
  function stepCount(p) {
    return p.chains.reduce(function (n, c) { return n + c.steps.length; }, 0);
  }

  function installCmd(p) {
    return serverList(p).map(function (s) {
      return "claude mcp add --transport http " + s.name + " " + s.url;
    }).join("\n");
  }

  /* .mcp.json — Claude Code 프로젝트 범위 설정 */
  function buildMcpJson(p) {
    var obj = { mcpServers: {} };
    serverList(p).forEach(function (s) {
      obj.mcpServers[s.name] = { type: "http", url: s.url };
    });
    return JSON.stringify(obj, null, 2) + "\n";
  }

  /* CLAUDE.md — 프리셋별 워크플로 지침 */
  function buildClaudeMd(p) {
    var md = p.md;
    var L = [];
    var budget = toolCount(p);

    L.push("# " + md.title);
    L.push("");
    L.push("> 기록관리 AI 마켓플레이스 · 기관별 프리셋 " + p.no + " " + p.name + " — " + kstDate() + " KST 생성");
    L.push("> 이 파일은 브라우저에서만 생성되었습니다. 같은 폴더의 `.mcp.json`과 함께 프로젝트 루트에 두면 Claude Code가 이 지침을 읽습니다.");
    L.push("> 원본: https://changgi.github.io/korea-archive-marketplace/#presets");
    L.push("");

    L.push("## 0. 이 프로젝트가 하는 일");
    L.push("");
    md.goal.forEach(function (g) { L.push(g); L.push(""); });

    L.push("## 1. 연결된 MCP 서버 (" + serverList(p).length + "개 · 도구 " + budget + "종)");
    L.push("");
    L.push("| 서버 | 주소 | 도구 | 이 프리셋에서의 역할 |");
    L.push("| --- | --- | --- | --- |");
    p.servers.forEach(function (s) {
      var sv = SERV[s.id];
      L.push("| `" + sv.name + "` | `" + sv.url + "` | " + sv.tools + "종 | " + s.role + " |");
    });
    L.push("");
    if (p.add) {
      L.push("더 필요할 때 — " + p.add.text);
      L.push("");
      L.push("```bash");
      L.push(p.add.cmd);
      L.push("```");
      L.push("");
    }

    L.push("## 2. 어떤 작업에도 적용하는 원칙");
    L.push("");
    md.rules.forEach(function (r, i) { L.push((i + 1) + ". " + r); });
    L.push("");

    L.push("## 3. 표준 워크플로 — 프롬프트 체인 " + p.chains.length + "종");
    L.push("");
    L.push("아래 순서를 그대로 따릅니다. 각 단계의 프롬프트는 한국어로 그대로 붙여 넣어도 되고, 기관명·주제만 바꿔 씁니다.");
    L.push("");
    p.chains.forEach(function (c, ci) {
      L.push("### 체인 " + (ci + 1) + " · " + c.title);
      L.push("");
      L.push(c.desc);
      L.push("");
      c.steps.forEach(function (st, si) {
        L.push("**" + (si + 1) + "단계 — " + st.label + "** (도구: `" + st.tools.split(/\s*[·→]\s*/).filter(Boolean).join("`, `") + "`)");
        L.push("");
        L.push("> " + st.prompt);
        L.push("");
        L.push("- 기대: " + st.out);
        L.push("");
      });
    });

    L.push("## 4. 도구 선택 규칙");
    L.push("");
    md.toolrules.forEach(function (t) { L.push("- " + t); });
    L.push("");

    L.push("## 5. 산출물 규격");
    L.push("");
    md.outputs.forEach(function (o) { L.push("- " + o); });
    L.push("");

    L.push("## 6. 내보내기 전 체크리스트");
    L.push("");
    md.checklist.forEach(function (c) { L.push("- [ ] " + c); });
    L.push("");

    L.push("## 7. 하지 않는 일");
    L.push("");
    L.push("- 확인하지 않은 수치·훈격·링크를 채워 넣지 않습니다. 모르면 ‘미확인’입니다.");
    L.push("- 접근이 막힌 곳을 UA 위장·프록시로 뚫지 않습니다.");
    L.push("- 원문을 덮어쓰거나, 추정값을 사실처럼 표시하지 않습니다.");
    L.push("- 사람이 결정할 처분·공개·평가심의를 대신 결정하지 않습니다.");
    L.push("");
    return L.join("\n");
  }

  /* ───────────────────────────── download ───────────────────────────── */
  function saveFile(name, text, mime) {
    var blob = new Blob([text], { type: mime + ";charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  /* ───────────────────────────── render ───────────────────────────── */
  var tabsEl = $("ptabs");
  var panelEl = $("ppanel");
  if (!tabsEl || !panelEl) { return; }

  var current = 0;
  var tabBtns = [];

  function renderTabs() {
    tabsEl.innerHTML = PRESETS.map(function (p, i) {  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
      return '<button class="ptab" type="button" role="tab" id="ptab-' + p.id + '" data-i="' + i + '" ' +
        'aria-selected="' + (i === current ? "true" : "false") + '" aria-controls="ppanel" tabindex="' + (i === current ? "0" : "-1") + '">' +
        '<span class="pn">프리셋 ' + p.no + '</span>' +
        "<b>" + esc(p.name) + "</b>" +
        '<span class="ps">' + esc(p.sub) + "</span>" +
        '<span class="pst">' + esc(p.tabStat) + "</span>" +
      "</button>";
    }).join("");
    tabBtns = Array.prototype.slice.call(tabsEl.querySelectorAll(".ptab"));
  }

  function chainHtml(c, ci) {
    var steps = c.steps.map(function (st, si) {
      return '<li class="pstep">' +
        '<div class="pshead"><span class="psnum">' + (si + 1) + "</span><b>" + esc(st.label) + "</b>" +
          '<span class="pstools">' + esc(st.tools) + "</span></div>" +
        '<p class="psprompt">“' + esc(st.prompt) + '”</p>' +
        '<div class="psacts"><button class="mini js-copy" type="button" data-copy="' + esc(st.prompt) + '" aria-label="' + esc(st.label) + ' 프롬프트 복사">프롬프트 복사</button>' +
          '<span class="psout">→ ' + esc(st.out) + "</span></div>" +
      "</li>";
    }).join("");
    var all = "[" + c.title + "]\n" + c.steps.map(function (st, si) {
      return (si + 1) + ". " + st.label + " (" + st.tools + ")\n" + st.prompt;
    }).join("\n\n");
    return '<article class="pchain">' +
      "<header><span class=\"cn\">체인 " + (ci + 1) + "</span><h4>" + esc(c.title) + "</h4>" +
        '<p class="cdesc">' + esc(c.desc) + "</p></header>" +
      '<ol class="psteps">' + steps + "</ol>" +
      '<button class="mini js-copy" type="button" data-copy="' + esc(all) + '">체인 전체 복사</button>' +
    "</article>";
  }

  function renderPanel() {
    var p = PRESETS[current];
    var mdText = buildClaudeMd(p);
    window.KAM_CURRENT_PRESET = p;
    var badges = p.servers.map(function (s) {
      var sv = SERV[s.id];
      return '<div class="psrv"><b>' + esc(sv.name) + "</b><span>" + esc(s.role) + "</span>" +
        '<em>' + esc(s.need) + " · " + sv.tools + "종</em></div>";
    }).join("");

    var addHtml = p.add
      ? '<p class="padd">' + esc(p.add.text) + ' <button class="mini js-copy" type="button" data-copy="' + esc(p.add.cmd) + '">명령 복사</button></p>'
      : "";

    panelEl.innerHTML =  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
      '<div class="phead">' +
        '<div class="ptitle">' +
          '<span class="pkick">프리셋 ' + p.no + " · " + esc(p.name) + " · " + esc(p.sub) + "</span>" +
          "<h3>" + esc(p.title) + "</h3>" +
          "<p>" + esc(p.lead) + "</p>" +
        "</div>" +
        '<div class="pmeta">' +
          "<span>서버 <b>" + p.servers.length + "</b></span>" +
          "<span>도구 <b>" + toolCount(p) + "종</b></span>" +
          "<span>프롬프트 <b>" + stepCount(p) + "단계</b></span>" +
        "</div>" +
      "</div>" +
      '<div class="pcombo">' + badges + "</div>" + addHtml +
      '<div class="pdl">' +
        '<button class="btn primary" type="button" data-dl="mcp">.mcp.json 내려받기</button>' +
        '<button class="btn ghost" type="button" data-dl="md">CLAUDE.md 워크플로 지침 내려받기</button>' +
        '<button class="mini js-copy" type="button" data-copy="' + esc(installCmd(p)) + '">설치 명령 복사</button>' +
        '<span class="pdlnote" id="pdlnote">내려받은 <code>.mcp.json</code>과 <code>CLAUDE.md</code>를 프로젝트 루트에 두고 Claude Code를 다시 열면 이 지침이 적용됩니다. 브라우저가 파일명 앞의 점을 떼고 <code>mcp.json</code>으로 저장하면 이름을 <code>.mcp.json</code>으로 바꿔 주세요. 파일이 필요 없으면 <b>설치 명령 복사</b>로 바로 붙여도 됩니다.</span>' +
      "</div>" +
      '<div class="pchains">' + p.chains.map(chainHtml).join("") + "</div>" +
      '<details class="pmd"><summary>CLAUDE.md 미리 보기 — 내려받는 파일과 같은 내용</summary><pre><code></code></pre></details>';

    var codeEl = panelEl.querySelector(".pmd code");
    if (codeEl) { codeEl.textContent = mdText; }

    Array.prototype.forEach.call(panelEl.querySelectorAll("[data-dl]"), function (btn) {
      btn.addEventListener("click", function () {
        if (btn.getAttribute("data-dl") === "mcp") {
          saveFile(".mcp.json", buildMcpJson(p), "application/json");
        } else {
          saveFile("CLAUDE.md", mdText, "text/markdown");
        }
        var note = $("pdlnote");
        if (note) {
          var isMcp = btn.getAttribute("data-dl") === "mcp";
          note.innerHTML = "저장했습니다 · <b>" + (isMcp ? ".mcp.json" : "CLAUDE.md") + "</b>" +  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — esc() 이스케이프한 값과 정적 상수 데이터(SERVERS·TOOLS·PRESETS 목록) 템플릿
            (isMcp ? " — 브라우저가 <code>mcp.json</code>으로 저장했다면 이름을 <code>.mcp.json</code>으로 바꿔 주세요." : " — 프로젝트 루트에 두면 Claude Code가 이 지침을 읽습니다.") +
            " 다시 누르면 같은 파일을 새로 만듭니다.";
        }
      });
    });

    /* 도입 검토서(.doc) 생성기(intro-report.js)에 현재 프리셋을 알린다. */
    document.dispatchEvent(new CustomEvent("kam:presetrender", { detail: { index: current, preset: p } }));
  }

  function select(i, focus) {
    current = (i + PRESETS.length) % PRESETS.length;
    tabBtns.forEach(function (t, k) {
      t.setAttribute("aria-selected", String(k === current));
      t.tabIndex = k === current ? 0 : -1;
    });
    renderPanel();
    var p = PRESETS[current];
    panelEl.setAttribute("aria-labelledby", "ptab-" + p.id);
    if (focus && tabBtns[current]) { tabBtns[current].focus(); }
  }

  tabsEl.addEventListener("click", function (ev) {
    var t = ev.target.closest ? ev.target.closest(".ptab") : null;
    if (!t) { return; }
    select(Number(t.getAttribute("data-i")), false);
  });
  tabsEl.addEventListener("keydown", function (ev) {
    var k = ev.key;
    if (k === "ArrowRight" || k === "ArrowDown") { ev.preventDefault(); select(current + 1, true); }
    else if (k === "ArrowLeft" || k === "ArrowUp") { ev.preventDefault(); select(current - 1, true); }
    else if (k === "Home") { ev.preventDefault(); select(0, true); }
    else if (k === "End") { ev.preventDefault(); select(PRESETS.length - 1, true); }
  });

  /* 도입 검토서 생성기(intro-report.js)가 같은 데이터로 문서를 만든다. */
  window.KAM_PRESETS = {
    SERV: SERV,
    PRESETS: PRESETS,
    stepCount: stepCount
  };

  renderTabs();
  select(0, false);
})();
