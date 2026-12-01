// ★ 기존에 입력해 둔 본인의 Google Apps Script 웹 앱 URL을 그대로 유지하세요.
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycby46aJ4-h7JGeEmMVcV6alLw6VMtCpc0lXewp6qRN6Csp8Je2wwz4gnKvyXfe_Hmr8w-Q/exec";

function isScriptConfigured() {
  return SCRIPT_URL && SCRIPT_URL.startsWith("https://script.google.com/");
}

// 구글 시트에 데이터 저장
async function saveToSheet(records, statusEl) {
  if (!isScriptConfigured()) {
    if (statusEl) {
      statusEl.style.color = "#dc2626";
      statusEl.textContent = "⚠️ app.js에 Google Apps Script 웹 앱 URL을 먼저 입력해 주세요.";
    }
    return false;
  }

  if (statusEl) {
    statusEl.style.color = "#1d4ed8";
    statusEl.textContent = "⏳ 구글 시트(DB)에 저장 중...";
  }

  try {
    const res = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(records)
    });
    const json = await res.json();
    if (json.status === "success") {
      if (statusEl) {
        statusEl.style.color = "#16a34a";
        statusEl.textContent = `✅ 구글 시트 저장 완료! (${json.count}건 기록됨)`;
      }
      return true;
    } else {
      throw new Error(json.message || "저장 실패");
    }
  } catch (err) {
    if (statusEl) {
      statusEl.style.color = "#dc2626";
      statusEl.textContent = "❌ 저장 오류: " + err.message;
    }
    return false;
  }
}

// 구글 시트에서 데이터 불러오기 (filterTool 지정 시 해당 도구 데이터만 필터링 및 건수 표시)
async function loadFromSheet(statusEl, filterTool = null) {
  if (!isScriptConfigured()) {
    if (statusEl) {
      statusEl.style.color = "#dc2626";
      statusEl.textContent = "⚠️ app.js에 Google Apps Script 웹 앱 URL을 먼저 입력해 주세요.";
    }
    return [];
  }

  if (statusEl) {
    statusEl.style.color = "#1d4ed8";
    statusEl.textContent = "⏳ 구글 시트에서 데이터를 불러오는 중...";
  }

  try {
    const res = await fetch(SCRIPT_URL);
    const json = await res.json();
    if (json.status === "success") {
      const resultData = filterTool
        ? json.data.filter(r => r["도구구분"] === filterTool)
        : json.data;

      if (statusEl) {
        statusEl.style.color = "#16a34a";
        const label = filterTool ? `${filterTool} 기록` : "전체 시트 데이터";
        statusEl.textContent = `✅ ${label} ${resultData.length}건을 불러왔습니다.`;
      }
      return resultData;
    } else {
      throw new Error("조회 실패");
    }
  } catch (err) {
    if (statusEl) {
      statusEl.style.color = "#dc2626";
      statusEl.textContent = "❌ 불러오기 오류: " + err.message;
    }
    return [];
  }
}

// 공통 아코디언 토글 함수
function toggleAccordion(btn) {
  const content = btn.nextElementSibling;
  const isOpen = content.classList.toggle("open");
  const arrow = btn.querySelector(".arrow");
  if (arrow) arrow.textContent = isOpen ? "▲" : "▼";
}
