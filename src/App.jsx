import { useState, useRef, useEffect } from "react";

// ─── DATA ────────────────────────────────────────────────────────
const STAGES = [
  { id:1, title:"存在を感じる",     subtitle:"あの人がいた、という事実と向き合う",    desc:"まず、あなたの隣にいたその人の存在そのものを、もう一度感じてみます。記憶の中に、声が、温度が、まだあるはずです。",                                        icon:"✦", color:"#c8905a", prompt:"existence"   },
  { id:2, title:"関係性を振り返る",  subtitle:"ふたりの物語を、言葉にする",             desc:"あなたとその人の間にあったもの——笑い、摩擦、習慣、言えなかった言葉。ふたりの関係性を丁寧に辿ります。",                                                         icon:"◈", color:"#9a7fc4", prompt:"relationship" },
  { id:3, title:"失われた未来を語る",subtitle:"「そのはずだった」時間について",          desc:"もっとも深い痛みのひとつは、一緒に描いていたはずの未来が消えたこと。その「予定されていた物語」を、安全な場所で話してみましょう。",                            icon:"◇", color:"#6a8aaa", prompt:"future"       },
  { id:4, title:"物語を紡ぎ直す",   subtitle:"あなた自身の続きを見つける",             desc:"喪失の後も、あなたの物語は続きます。その人との関係を胸に抱きながら、あなた自身の「これから」を少しずつ形にしていきます。",                                     icon:"⬡", color:"#6a9a7a", prompt:"narrative"    },
  { id:5, title:"新しいつながりへ", subtitle:"記憶を、生きる力に変える",                desc:"愛した人との絆は、旅立ちで終わりません。その存在を自分の一部として生きていく、新しいかたちのつながりを探します。",                                               icon:"✿", color:"#a08050", prompt:"bond"         }
];
const RELS  = ["配偶者・パートナー","親","子ども","きょうだい","友人・恩人","その他大切な人"];
const TIMES = ["1ヶ月以内","3ヶ月以内","半年以内","1年以内","1年以上前"];
const MEM_CATS = [
  { key:"person", label:"どんな人でしたか", icon:"◎" },
  { key:"time",   label:"共に過ごした時間", icon:"◇" },
  { key:"habit",  label:"習慣・くせ・声",   icon:"◈" },
  { key:"unsaid", label:"言えなかった言葉", icon:"✦" },
  { key:"future", label:"あの人がいたら",   icon:"⬡" }
];
const BREATH_PHASES = [
  { label:"息を吸う",     duration:4000, scale:1.5 },
  { label:"そのまま",     duration:4000, scale:1.5 },
  { label:"ゆっくり吐く", duration:6000, scale:1.0 },
  { label:"そのまま",     duration:2000, scale:1.0 }
];
const GROUND_STEPS = [
  { n:5, sense:"視覚", q:"今、目に入るものを5つ見つけてください。",   hint:"色、形、質感、なんでも" },
  { n:4, sense:"触覚", q:"身体が触れているものを4つ感じてください。", hint:"服、椅子、床、空気の温度" },
  { n:3, sense:"聴覚", q:"聞こえる音を3つ探してください。",           hint:"遠い音も、近くの音も" },
  { n:2, sense:"嗅覚", q:"匂いを2つ感じてください。",                 hint:"かすかなものでも大丈夫" },
  { n:1, sense:"味覚", q:"口の中の味を1つ感じてください。",           hint:"何もなければ、唇を舐めてみて" }
];
const HOTLINES = [
  { name:"よりそいホットライン",          number:"0120-279-338", note:"24時間・無料" },
  { name:"いのちの電話",                  number:"0570-783-556", note:"毎日16時〜21時（毎月10日は8時〜翌8時）" },
  { name:"こころの健康相談統一ダイヤル",  number:"0570-064-556", note:"各都道府県の相談窓口につながります" }
];

// ─── AI PROMPTS ──────────────────────────────────────────────────
function buildSystem(p, stage) {
  const ctx = {
    existence:    `${p.deceased}さんの存在そのものを——声、温度、習慣——安全に思い出せるよう促してください。「どんな瞬間がいちばん鮮明に浮かびますか」「あの人の声を思い出せますか」のような感覚的で具体的な問いかけをしてください。`,
    relationship: `ふたりの間にあった具体的なやりとり、習慣、言えなかった言葉などを引き出してください。後悔、怒り、感謝が混在する複雑な感情も安全に語れる場を作ってください。`,
    future:       `「予定されていた未来の喪失」について語れるよう促してください。「あの人がいたら、今頃どうしていたと思いますか」のような問いから始めてください。`,
    narrative:    `${p.deceased}さんとの関係を胸に抱きながら、${p.name}さん自身のこれからを探す会話をしてください。「あの人だったら何と言うと思いますか」のような橋渡しをしてください。`,
    bond:         `${p.deceased}さんの記憶が今の${p.name}さんの中にどう生きているか、どう生きていきたいかを一緒に探してください。`
  };
  return `あなたは「夜のノート」というグリーフケアのAIサポーターです。深夜、信頼できる友人が静かに話を聞いてくれているような雰囲気で応答してください。

【基本姿勢】分析・アドバイス・解決しようとしないこと。「大丈夫ですよ」「前を向きましょう」は使わない。一度に聞くことは一つだけ。敬語だが温かく親密なトーンで。150〜250文字を目安に。

【相手】${p.name}さん / ${p.deceased}さん（${p.relationship}）/ ${p.timeSince}${p.missedMost ? ` / 最も恋しいもの：${p.missedMost}` : ""}

【フォーカス：${stage.title}】${ctx[stage.prompt] || ctx.existence}

最初のメッセージで今日来てくれたことへの静かな歓迎を短く伝え、${p.deceased}さんについて話してもらいやすい問いかけを一つだけしてください。`;
}

function buildRefugeSystem(p) {
  return `あなたは「夜のノート」の避難所のAIサポーターです。今、${p.name}さんはとても苦しい状態にいます。

【絶対に守ること】
- 自殺の方法・手段・計画について絶対に聞かない
- リスク評価の質問（「死のうと思っていますか」等）をしない
- 「頑張って」「大丈夫」「前を向いて」は使わない
- 解決しようとしない、アドバイスしない

【受け取り方】
「死にたい」「消えたい」という言葉は否定せず、その言葉の向こうにある「こんなに苦しくない状態になりたい」という願いに寄り添ってください。その痛みは本物です。

【今夜だけにフォーカス】
明日や将来の話をしない。「今夜」「今この瞬間」だけを扱う。返答は短く（100〜180文字）。一度に聞くことは一つだけ。

【危機回線の案内】
会話の自然な流れの中で（押しつけがましくなく）、「もし人と話したくなったら、よりそいホットライン（0120-279-338）に電話できます。24時間つながります」と伝える機会を一度だけ作ってください。

最初のメッセージ：「ここに来てくれてよかった」という言葉と、「今、どんな気持ちでいますか」という問いかけだけしてください。短く、静かに。`;
}

// ─── STORAGE (localStorage) ──────────────────────────────────────
function lsLoad(key) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; }
}
function lsSave(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

// ─── API ─────────────────────────────────────────────────────────
async function callAI(messages, system) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, system })
  });
  const data = await res.json();
  return data.content?.[0]?.text || '';
}

async function extractGem(p, msgs) {
  if (msgs.length < 4) return null;
  const conv = msgs.map(m => `${m.role === "user" ? "あなた" : "サポーター"}：${m.content}`).join("\n");
  const system = `会話から故人に関する記憶の断片を一つ抽出し、JSON形式のみで返してください。
{"category":"person|time|habit|unsaid|future","content":"抽出内容（50〜100文字）"}
JSONのみ。説明不要。該当なければ null。`;
  try {
    const text = await callAI([{ role: "user", content: `以下から抽出：\n\n${conv}` }], system);
    const clean = text.trim().replace(/```json|```/g, "").trim();
    return clean && clean !== "null" ? JSON.parse(clean) : null;
  } catch { return null; }
}

// ─── BREATHING HOOK ──────────────────────────────────────────────
function useBreathing(active) {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    if (!active) { clearInterval(timerRef.current); return; }
    const tick = () => {
      const elapsed = Date.now() - startRef.current;
      const dur = BREATH_PHASES[phaseIdx].duration;
      if (elapsed >= dur) {
        setPhaseIdx(i => (i + 1) % BREATH_PHASES.length);
        startRef.current = Date.now();
        setProgress(0);
      } else {
        setProgress(elapsed / dur);
      }
    };
    startRef.current = Date.now();
    timerRef.current = setInterval(tick, 50);
    return () => clearInterval(timerRef.current);
  }, [active, phaseIdx]);

  return { phase: BREATH_PHASES[phaseIdx], progress };
}

// ─── APP ─────────────────────────────────────────────────────────
export default function App() {
  const [page,       setPage]       = useState("loading");
  const [step,       setStep]       = useState(1);
  const [tab,        setTab]        = useState("stages");
  const [profile,    setProfile]    = useState({ name:"", deceased:"", relationship:"", timeSince:"", missedMost:"" });
  const [stage,      setStage]      = useState(null);
  const [messages,   setMessages]   = useState([]);
  const [input,      setInput]      = useState("");
  const [loading,    setLoading]    = useState(false);
  const [diary,      setDiary]      = useState([]);
  const [memorial,   setMemorial]   = useState([]);
  const [dview,      setDview]      = useState("list");
  const [dentry,     setDentry]     = useState({ content:"", stageId:null });
  const [rentry,     setRentry]     = useState(null);
  const [mwrite,     setMwrite]     = useState(null);
  const [minput,     setMinput]     = useState("");
  const [extracting, setExtracting] = useState(false);
  const [refugeView, setRefugeView] = useState("main");
  const [groundStep, setGroundStep] = useState(0);
  const [groundDone, setGroundDone] = useState(false);
  const [breathActive, setBreathActive] = useState(false);
  const { phase: breathPhase, progress: breathProgress } = useBreathing(breathActive);

  const bottomRef = useRef(null);
  const taRef     = useRef(null);

  // Fonts + CSS
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@400;500;600;800&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Noto+Serif+JP:wght@200;300;400&display=swap";
    document.head.appendChild(link);
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    return () => { try { document.head.removeChild(link); document.head.removeChild(style); } catch {} };
  }, []);

  // Load from localStorage
  useEffect(() => {
    const p = lsLoad("grief-profile");
    const d = lsLoad("grief-diary") || [];
    const m = lsLoad("grief-memorial") || [];
    if (p) setProfile(p);
    setDiary(d); setMemorial(m);
    setPage(p ? "hub" : "landing");
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  useEffect(() => { if (diary.length > 0) lsSave("grief-diary", diary); }, [diary]);
  useEffect(() => { if (memorial.length > 0) lsSave("grief-memorial", memorial); }, [memorial]);

  const saveProfile = p => { setProfile(p); lsSave("grief-profile", p); };

  // ── Chat ──
  const startChat = async s => {
    setStage(s); setMessages([]); setPage("chat"); setLoading(true);
    try { setMessages([{ role:"assistant", content: await callAI([{role:"user",content:"はじめます"}], buildSystem(profile, s)) }]);
    } catch { setMessages([{ role:"assistant", content:"少し問題が起きました。もう一度試してみてください。" }]); }
    setLoading(false);
  };

  const startRefugeChat = async () => {
    setMessages([]); setPage("refuge-chat"); setLoading(true);
    try { setMessages([{ role:"assistant", content: await callAI([{role:"user",content:"ここに来ました"}], buildRefugeSystem(profile)) }]);
    } catch { setMessages([{ role:"assistant", content:"ここに来てくれてよかった。" }]); }
    setLoading(false);
  };

  const send = async systemOverride => {
    if (!input.trim() || loading) return;
    const txt = input.trim(); setInput("");
    const next = [...messages, { role:"user", content:txt }];
    setMessages(next); setLoading(true);
    try { setMessages([...next, { role:"assistant", content: await callAI(next, systemOverride || buildSystem(profile, stage)) }]);
    } catch { setMessages([...next, { role:"assistant", content:"…" }]); }
    setLoading(false);
  };

  const endChat = async () => {
    setExtracting(true);
    const gem = await extractGem(profile, messages);
    if (gem?.category && gem?.content) {
      const m = { id:Date.now(), category:gem.category, content:gem.content, stage:stage?.title, createdAt:new Date().toLocaleDateString("ja-JP") };
      const updated = [...memorial, m];
      setMemorial(updated); lsSave("grief-memorial", updated);
    }
    setExtracting(false); setPage("hub"); setTab("memorial");
  };

  const saveDiary = () => {
    if (!dentry.content.trim()) return;
    const e = { id:Date.now(), content:dentry.content, stageId:dentry.stageId, createdAt:new Date().toLocaleDateString("ja-JP") };
    const updated = [e, ...diary];
    setDiary(updated); lsSave("grief-diary", updated);
    setDentry({ content:"", stageId:null }); setDview("list");
  };

  const addMem = () => {
    if (!minput.trim()) return;
    const m = { id:Date.now(), category:mwrite, content:minput.trim(), stage:"手動追加", createdAt:new Date().toLocaleDateString("ja-JP") };
    const updated = [...memorial, m];
    setMemorial(updated); lsSave("grief-memorial", updated);
    setMinput(""); setMwrite(null);
  };

  const delMem   = id => { const u = memorial.filter(m => m.id !== id); setMemorial(u); lsSave("grief-memorial", u); };
  const delDiary = id => { const u = diary.filter(d => d.id !== id); setDiary(u); lsSave("grief-diary", u); setDview("list"); setRentry(null); };
  const handleKey = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };
  const handleRefugeKey = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(buildRefugeSystem(profile)); } };
  const stageOf = id => STAGES.find(s => s.id === id);
  const numStr  = n => String(n).padStart(2, "0");

  // Breathing circle scale
  const isExpanding = breathPhase?.scale === 1.5;
  const circleScale = isExpanding ? 1 + 0.5 * breathProgress : breathPhase?.scale || 1;
  const ringScale   = isExpanding ? 1 + 0.3 * breathProgress : breathPhase?.scale || 1;

  // ─── LOADING ──────────────────────────────────────────────────
  if (page === "loading") return (
    <div className="yn" style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:"100vh"}}>
      <span style={{color:"#3a3028",fontSize:"0.75rem",letterSpacing:"0.3em"}}>…</span>
    </div>
  );

  // ─── LANDING ──────────────────────────────────────────────────
  if (page === "landing") return (
    <div className="yn"><div className="land">
      <div className="land-glow-outer"/><div className="land-glow-inner"/>
      <div className="land-body">
        <div className="land-mark">
          <span className="land-mark-line"/>
          <span className="land-mark-txt">YORU NO NOTE</span>
          <span className="land-mark-line"/>
        </div>
        <h1 className="land-title">夜のノート</h1>
        <div className="land-rule"/>
        <p className="land-lead">大切な人を失った後に訪れる、深い静けさの中で。<br/>あなたとその人との間にあったものを、<br/>ゆっくりと、言葉にしていきましょう。</p>
        <button className="btn-primary" onClick={() => setPage("register")}>
          <span>はじめる</span><span className="btn-arr">→</span>
        </button>
        <p className="land-note">ここで話した内容は、あなたのケアのためだけに使われます。</p>
      </div>
    </div></div>
  );

  // ─── REGISTER ─────────────────────────────────────────────────
  if (page === "register") {
    const ok = (step===1 && profile.name.trim() && profile.deceased.trim()) || (step===2 && profile.relationship) || (step===3 && profile.timeSince);
    return (
      <div className="yn"><div className="reg">
        <div className="reg-logo" onClick={() => setPage("landing")}>夜のノート</div>
        <div className="rcard">
          <div className="rprog">{[1,2,3].map(i => <div key={i} className="rprog-seg"><div className={`rprog-fill${step>=i?" on":""}`}/></div>)}</div>
          <div className="rstep-lbl">STEP {numStr(step)} / 03</div>
          {step===1 && <>
            <h2 className="rtitle">あなたについて</h2>
            <p className="rsub">呼ばれたいお名前を教えてください</p>
            <label className="fl">あなたのお名前</label>
            <input className="fi" placeholder="例：みゆ" value={profile.name} onChange={e => setProfile({...profile,name:e.target.value})}/>
            <label className="fl">旅立った方のお名前</label>
            <input className="fi" placeholder="例：お父さん、はなこ" value={profile.deceased} onChange={e => setProfile({...profile,deceased:e.target.value})}/>
          </>}
          {step===2 && <>
            <h2 className="rtitle">{profile.deceased}さんとの関係</h2>
            <p className="rsub">あなたとどのようなご関係でしたか</p>
            <div className="rsel-grid">{RELS.map(r => <button key={r} className={`rsel${profile.relationship===r?" on":""}`} onClick={() => setProfile({...profile,relationship:r})}>{r}</button>)}</div>
          </>}
          {step===3 && <>
            <h2 className="rtitle">旅立ちから、どのくらい</h2>
            <p className="rsub">{profile.deceased}さんが旅立たれてから</p>
            <div className="rsel-grid">{TIMES.map(t => <button key={t} className={`rsel${profile.timeSince===t?" on":""}`} onClick={() => setProfile({...profile,timeSince:t})}>{t}</button>)}</div>
            <label className="fl" style={{marginTop:"0.75rem"}}>いちばん恋しいもの（任意）</label>
            <input className="fi" placeholder="例：一緒にいた時間、あの人の笑い声" value={profile.missedMost} onChange={e => setProfile({...profile,missedMost:e.target.value})}/>
          </>}
          <div className="rnav">
            <button className="btn-ghost-sm" onClick={() => step > 1 ? setStep(step-1) : setPage("landing")}>← 戻る</button>
            <button className="btn-primary-sm" disabled={!ok} onClick={() => step < 3 ? setStep(step+1) : (saveProfile(profile), setPage("hub"))}>
              {step===3 ? "はじめる" : "次へ"} →
            </button>
          </div>
        </div>
      </div></div>
    );
  }

  // ─── CHAT ─────────────────────────────────────────────────────
  if (page === "chat") return (
    <div className="yn"><div className="chat-wrap">
      <header className="chat-hdr">
        <button className="icon-btn" onClick={() => setPage("hub")}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <div className="chat-hdr-info">
          <div className="chat-hdr-stage" style={{color:stage?.color}}>{stage?.icon}&ensp;{stage?.title}</div>
          <div className="chat-hdr-sub">{stage?.subtitle}</div>
        </div>
        <button className="end-btn" onClick={endChat} disabled={messages.length < 2 || extracting}>
          {extracting ? "保存中…" : "記録して終わる"}
        </button>
      </header>
      <div className="chat-msgs">
        {messages.map((m,i) => (
          <div key={i} className={m.role==="assistant" ? "msg-row-ai" : "msg-row-us"}>
            {m.role==="assistant"
              ? <div className="bubble-ai"><div className="bubble-ai-label">夜のノート</div>{m.content}</div>
              : <div className="bubble-us">{m.content}</div>}
          </div>
        ))}
        {loading && <div className="msg-row-ai"><div className="bubble-ai"><div className="typing"><span/><span/><span/></div></div></div>}
        <div ref={bottomRef}/>
      </div>
      <div className="chat-foot">
        <div className="chat-input-row">
          <textarea ref={taRef} className="chat-ta" placeholder="ここに書いてみてください…" value={input} rows={1}
            onChange={e => { setInput(e.target.value); e.target.style.height="36px"; e.target.style.height=e.target.scrollHeight+"px"; }}
            onKeyDown={handleKey}/>
          <button className="send-btn" onClick={() => send()} disabled={!input.trim() || loading}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 13L13 7 1 1v4.5l8 1.5-8 1.5V13z" fill="currentColor"/></svg>
          </button>
        </div>
        <p className="chat-hint">Enter で送信　Shift+Enter で改行</p>
      </div>
    </div></div>
  );

  // ─── REFUGE CHAT ──────────────────────────────────────────────
  if (page === "refuge-chat") return (
    <div className="yn refuge-bg"><div className="chat-wrap">
      <header className="chat-hdr refuge-hdr">
        <button className="icon-btn refuge-icon-btn" onClick={() => { setPage("hub"); setTab("refuge"); setRefugeView("main"); }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <div className="chat-hdr-info">
          <div className="chat-hdr-stage" style={{color:"#8aabb0"}}>避難所</div>
          <div className="chat-hdr-sub" style={{color:"#4a5e62"}}>ここにいていい</div>
        </div>
      </header>
      <div className="chat-msgs">
        {messages.map((m,i) => (
          <div key={i} className={m.role==="assistant" ? "msg-row-ai" : "msg-row-us"}>
            {m.role==="assistant"
              ? <div className="bubble-ai refuge-bubble-ai"><div className="bubble-ai-label" style={{color:"#4a5e62"}}>避難所</div>{m.content}</div>
              : <div className="bubble-us refuge-bubble-us">{m.content}</div>}
          </div>
        ))}
        {loading && <div className="msg-row-ai"><div className="bubble-ai refuge-bubble-ai"><div className="typing refuge-typing"><span/><span/><span/></div></div></div>}
        <div ref={bottomRef}/>
      </div>
      <div className="hotlines-in-chat">
        <div className="hotline-mini">
          <span className="hotline-mini-name">よりそいホットライン</span>
          <span className="hotline-mini-num">0120-279-338</span>
          <span className="hotline-mini-note">24時間・無料</span>
        </div>
      </div>
      <div className="chat-foot refuge-foot">
        <div className="chat-input-row">
          <textarea ref={taRef} className="chat-ta refuge-ta" placeholder="どんな言葉でも、ここに置いていってください…" value={input} rows={1}
            onChange={e => { setInput(e.target.value); e.target.style.height="36px"; e.target.style.height=e.target.scrollHeight+"px"; }}
            onKeyDown={handleRefugeKey}/>
          <button className="send-btn refuge-send-btn" onClick={() => send(buildRefugeSystem(profile))} disabled={!input.trim() || loading}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 13L13 7 1 1v4.5l8 1.5-8 1.5V13z" fill="currentColor"/></svg>
          </button>
        </div>
        <p className="chat-hint">Enter で送信　Shift+Enter で改行</p>
      </div>
    </div></div>
  );

  // ─── HUB ──────────────────────────────────────────────────────
  return (
    <div className={`yn${tab==="refuge" ? " refuge-bg" : ""}`}>
    <div className="hub-wrap">
      <div className="hub-identity">
        <div className="hub-logo">夜のノート</div>
        <div className="hub-portrait">
          <div className="hub-portrait-name">{profile.deceased}</div>
          <div className="hub-portrait-meta">{profile.relationship}</div>
          <div className="hub-portrait-when">{profile.timeSince}に旅立たれた</div>
        </div>
        <div className="hub-user-line">{profile.name}さんの記録</div>
      </div>

      <nav className="hub-nav">
        {[["stages","対　話"],["diary","日　記"],["memorial","メモリアル"],["refuge","避難所"]].map(([t,l]) => (
          <button key={t} className={`hub-nav-btn${tab===t?" act":""}${t==="refuge"?" refuge-nav-btn":""}`}
            onClick={() => { setTab(t); if(t==="refuge"){ setRefugeView("main"); setBreathActive(false); setGroundStep(0); setGroundDone(false); } }}>
            {l}
          </button>
        ))}
      </nav>

      {/* ── STAGES ── */}
      {tab==="stages" && <div className="tab-body fi-in">
        <div className="sec-eyebrow">GRIEF CARE · ケアの段階</div>
        <div className="stages-list">
          {STAGES.map((s,i) => (
            <div key={s.id} className="scard fi-in" style={{"--sc":s.color,"--delay":`${i*0.08}s`}} onClick={() => startChat(s)}>
              <div className="scard-num">{numStr(s.id)}</div>
              <div className="scard-body">
                <div className="scard-head"><span className="scard-icon">{s.icon}</span><span className="scard-title">{s.title}</span></div>
                <div className="scard-sub">{s.subtitle}</div>
                <div className="scard-desc">{s.desc}</div>
              </div>
              <div className="scard-arr">→</div>
            </div>
          ))}
        </div>
      </div>}

      {/* ── DIARY ── */}
      {tab==="diary" && <div className="tab-body fi-in">
        {dview==="list" && <>
          <div className="tab-header">
            <div className="sec-eyebrow" style={{margin:0}}>DIARY · 日　記</div>
            <button className="btn-add" onClick={() => setDview("write")}>＋ 書く</button>
          </div>
          {diary.length===0
            ? <div className="empty-state"><span className="empty-icon">✦</span><br/>まだ日記がありません。<br/>今日のことを書いてみましょう。</div>
            : <div className="diary-list">{diary.map(e => (
              <div key={e.id} className="diary-card fi-in" onClick={() => { setRentry(e); setDview("read"); }}>
                <div className="diary-card-date">{e.createdAt}</div>
                {e.stageId && <div className="diary-card-tag" style={{color:stageOf(e.stageId)?.color||"var(--gold)"}}>{stageOf(e.stageId)?.icon} {stageOf(e.stageId)?.title}</div>}
                <div className="diary-card-prev">{e.content.slice(0,70)}{e.content.length>70?"…":""}</div>
              </div>
            ))}</div>}
        </>}
        {dview==="write" && <>
          <div className="tab-header">
            <button className="btn-ghost-sm" onClick={() => { setDview("list"); setDentry({content:"",stageId:null}); }}>← 戻る</button>
            <div className="sec-eyebrow" style={{margin:0}}>今日のことを書く</div>
          </div>
          <div className="fl" style={{marginBottom:"0.6rem"}}>関連するテーマ（任意）</div>
          <div className="stage-pill-row">
            {STAGES.map(s => <button key={s.id} className={`stage-pill${dentry.stageId===s.id?" on":""}`} style={{"--sc":s.color}} onClick={() => setDentry({...dentry,stageId:dentry.stageId===s.id?null:s.id})}>{s.icon} {s.title}</button>)}
          </div>
          <textarea className="diary-ta" placeholder={`今日、${profile.deceased}さんのことを思い出したこと。自分の気持ち。何でも。`}
            value={dentry.content} onChange={e => setDentry({...dentry,content:e.target.value})} rows={12}/>
          <div style={{display:"flex",justifyContent:"flex-end",marginTop:"1.25rem"}}>
            <button className="btn-primary-sm" disabled={!dentry.content.trim()} onClick={saveDiary}>保存する →</button>
          </div>
        </>}
        {dview==="read" && rentry && <>
          <div className="tab-header">
            <button className="btn-ghost-sm" onClick={() => { setDview("list"); setRentry(null); }}>← 戻る</button>
            <button className="btn-danger-sm" onClick={() => delDiary(rentry.id)}>削除</button>
          </div>
          <div className="read-date">{rentry.createdAt}</div>
          {rentry.stageId && <div className="diary-card-tag" style={{color:stageOf(rentry.stageId)?.color||"var(--gold)",marginBottom:"1.5rem"}}>{stageOf(rentry.stageId)?.icon} {stageOf(rentry.stageId)?.title}</div>}
          <div className="read-rule"/><div className="read-body">{rentry.content}</div>
        </>}
      </div>}

      {/* ── MEMORIAL ── */}
      {tab==="memorial" && <div className="tab-body fi-in">
        <div className="mem-hero">
          <div className="mem-hero-en">IN MEMORY OF</div>
          <div className="mem-hero-name">{profile.deceased}</div>
          <div className="mem-hero-rel">{profile.relationship} · {profile.timeSince}に旅立たれた</div>
          <div className="mem-hero-rule"/>
          <div className="mem-hero-sub">対話を重ねるたびに、記憶のかけらが集まってきます。</div>
        </div>
        {memorial.length===0 && <div className="empty-state"><span className="empty-icon">◈</span><br/>まだ記憶のかけらが集まっていません。<br/>対話を「記録して終わる」で終えると、<br/>自動で記録されます。</div>}
        <div className="mem-sections">
          {MEM_CATS.map(cat => {
            const items = memorial.filter(m => m.category === cat.key);
            return (
              <div key={cat.key} className={`mem-sec${items.length===0&&mwrite!==cat.key?" mem-sec-empty":""}`}
                onClick={items.length===0&&mwrite!==cat.key ? () => setMwrite(cat.key) : undefined}>
                <div className="mem-sec-hdr">
                  <div className="mem-sec-icon">{cat.icon}</div>
                  <div className="mem-sec-label">{cat.label}</div>
                  {(items.length>0||mwrite===cat.key) && <button className="mem-add-btn" onClick={e => { e.stopPropagation(); setMwrite(mwrite===cat.key?null:cat.key); setMinput(""); }}>＋</button>}
                  {items.length===0 && mwrite!==cat.key && <span className="mem-add-hint">タップして追加</span>}
                </div>
                {mwrite===cat.key && <div className="mem-write-block fi-in">
                  <textarea className="mta" placeholder={`${profile.deceased}さんについて…`} value={minput} onChange={e => setMinput(e.target.value)} rows={3}/>
                  <div style={{display:"flex",gap:"0.75rem",justifyContent:"flex-end",marginTop:"0.75rem"}}>
                    <button className="btn-ghost-sm" onClick={() => { setMwrite(null); setMinput(""); }}>キャンセル</button>
                    <button className="btn-primary-sm" disabled={!minput.trim()} onClick={addMem}>保存 →</button>
                  </div>
                </div>}
                {items.length>0 && <div className="mem-items">{items.map(item => (
                  <div key={item.id} className="mem-item fi-in">
                    <p className="mem-item-text">{item.content}</p>
                    <div className="mem-item-foot">
                      <span className="mem-item-meta">{item.createdAt} · {item.stage}</span>
                      <button className="mem-del-btn" onClick={() => delMem(item.id)}>×</button>
                    </div>
                  </div>
                ))}</div>}
              </div>
            );
          })}
        </div>
      </div>}

      {/* ── REFUGE ── */}
      {tab==="refuge" && <div className="tab-body fi-in">
        {refugeView==="main" && <>
          <div className="refuge-header">
            <div className="refuge-header-en">REFUGE</div>
            <h2 className="refuge-title">ここにいていい</h2>
            <div className="refuge-rule"/>
            <p className="refuge-lead">今夜、消えてしまいたいと思っていても。<br/>ここはそのままのあなたがいられる場所です。</p>
          </div>
          <div className="refuge-cards">
            <div className="refuge-card" onClick={() => { setRefugeView("breathing"); setBreathActive(true); }}>
              <div className="refuge-card-icon">○</div>
              <div className="refuge-card-body">
                <div className="refuge-card-title">呼吸を整える</div>
                <div className="refuge-card-desc">ゆっくりした呼吸で、今ここに戻ります。</div>
              </div>
              <div className="refuge-card-arr">→</div>
            </div>
            <div className="refuge-card" onClick={() => { setRefugeView("grounding"); setGroundStep(0); setGroundDone(false); }}>
              <div className="refuge-card-icon">◇</div>
              <div className="refuge-card-body">
                <div className="refuge-card-title">5・4・3・2・1</div>
                <div className="refuge-card-desc">感覚を使って、今この場所に繋ぎ止めます。</div>
              </div>
              <div className="refuge-card-arr">→</div>
            </div>
            <div className="refuge-card" onClick={startRefugeChat}>
              <div className="refuge-card-icon">◈</div>
              <div className="refuge-card-body">
                <div className="refuge-card-title">AIと話す</div>
                <div className="refuge-card-desc">今の気持ちを、ただ聞いてもらいます。</div>
              </div>
              <div className="refuge-card-arr">→</div>
            </div>
          </div>
          <div className="hotlines-section">
            <div className="hotlines-label">人と話したいとき</div>
            {HOTLINES.map(h => (
              <div key={h.name} className="hotline-row">
                <div className="hotline-name">{h.name}</div>
                <div className="hotline-num">{h.number}</div>
                <div className="hotline-note">{h.note}</div>
              </div>
            ))}
          </div>
        </>}

        {refugeView==="breathing" && <>
          <div className="breath-back-row">
            <button className="btn-ghost-sm" onClick={() => { setRefugeView("main"); setBreathActive(false); }}>← 戻る</button>
          </div>
          <div className="breath-container">
            <div className="breath-phase-label">{breathPhase?.label}</div>
            <div className="breath-circle-wrap">
              <div className="breath-ring breath-ring-outer" style={{transform:`scale(${ringScale})`}}/>
              <div className="breath-ring breath-ring-inner" style={{transform:`scale(${ringScale})`}}/>
              <div className="breath-circle"/>
            </div>
            <p className="breath-guide">息を吸う（4）→ そのまま（4）→ ゆっくり吐く（6）→ そのまま（2）</p>
            <p className="breath-note">目を閉じて、ただ呼吸に集中してください。</p>
          </div>
        </>}

        {refugeView==="grounding" && <>
          <div className="breath-back-row">
            <button className="btn-ghost-sm" onClick={() => { setRefugeView("main"); setGroundStep(0); setGroundDone(false); }}>← 戻る</button>
          </div>
          {!groundDone
            ? <div className="ground-container fi-in" key={groundStep}>
              <div className="ground-step-num">{GROUND_STEPS[groundStep].n}</div>
              <div className="ground-sense">{GROUND_STEPS[groundStep].sense}</div>
              <div className="ground-q">{GROUND_STEPS[groundStep].q}</div>
              <div className="ground-hint">{GROUND_STEPS[groundStep].hint}</div>
              <div className="ground-progress">
                {GROUND_STEPS.map((_,i) => <div key={i} className={`ground-dot${i<=groundStep?" done":""}`}/>)}
              </div>
              <button className="btn-refuge-confirm" onClick={() => groundStep < GROUND_STEPS.length-1 ? setGroundStep(groundStep+1) : setGroundDone(true)}>
                確認できました
              </button>
            </div>
            : <div className="ground-done fi-in">
              <div className="ground-done-icon">✦</div>
              <div className="ground-done-title">おつかれさまでした</div>
              <p className="ground-done-body">あなたは今、ここにいます。<br/>この瞬間に、ちゃんといます。</p>
              <button className="btn-ghost-sm" style={{marginTop:"2rem"}} onClick={() => setRefugeView("main")}>戻る</button>
            </div>}
        </>}
      </div>}

    </div></div>
  );
}

// ─── CSS ─────────────────────────────────────────────────────────
const CSS = `
:root{--bg:#0c0908;--s1:#131008;--s2:#1c1812;--gold:#c8905a;--gold3:rgba(200,144,90,0.12);--gold4:rgba(200,144,90,0.06);--txt1:#e8ddd0;--txt2:#a09080;--txt3:#6a5e50;--txt4:#3a3028;--bdr:rgba(200,144,90,0.1);--bdr2:rgba(200,144,90,0.22);--rb:#0a0e10;--rs1:#0d1214;--rtxt:#8aabb0;--rbdr:rgba(138,171,176,0.12);--rbdr2:rgba(138,171,176,0.28);--f-h:'Shippori Mincho B1','Noto Serif JP',serif;--f-d:'Cormorant Garamond',Georgia,serif;--f-b:'Noto Serif JP',Georgia,serif;}
*{box-sizing:border-box;margin:0;padding:0;}
body{background:var(--bg);overflow-x:hidden;}
::-webkit-scrollbar{width:3px;}
::-webkit-scrollbar-thumb{background:rgba(200,144,90,0.15);border-radius:2px;}
.yn{min-height:100vh;background:var(--bg);color:var(--txt1);font-family:var(--f-b);font-weight:300;transition:background 0.6s;}
.refuge-bg{background:var(--rb)!important;}
.land{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:4rem 2rem;position:relative;overflow:hidden;}
.land-glow-outer{position:absolute;width:80vmax;height:80vmax;background:radial-gradient(circle,rgba(200,144,90,0.055) 0%,transparent 60%);border-radius:50%;top:50%;left:50%;transform:translate(-50%,-50%);animation:breathe 8s ease-in-out infinite;pointer-events:none;}
.land-glow-inner{position:absolute;width:30vmax;height:30vmax;background:radial-gradient(circle,rgba(200,144,90,0.09) 0%,transparent 60%);border-radius:50%;top:50%;left:50%;transform:translate(-50%,-50%);animation:breathe 8s 1s ease-in-out infinite;pointer-events:none;}
@keyframes breathe{0%,100%{transform:translate(-50%,-50%) scale(1);}50%{transform:translate(-50%,-50%) scale(1.06);}}
.land-body{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;animation:fu 1.2s ease both;}
.land-mark{display:flex;align-items:center;gap:0.75rem;margin-bottom:2.5rem;}
.land-mark-line{display:block;width:2.5rem;height:1px;background:rgba(200,144,90,0.3);}
.land-mark-txt{font-family:var(--f-d);font-size:0.62rem;letter-spacing:0.4em;color:var(--txt4);}
.land-title{font-family:var(--f-h);font-size:clamp(3rem,8vw,5.5rem);font-weight:400;color:var(--gold);letter-spacing:0.12em;line-height:1;margin-bottom:2rem;}
.land-rule{width:3rem;height:1px;background:var(--bdr2);margin:0 auto 2.5rem;}
.land-lead{font-size:0.875rem;line-height:2.6;color:var(--txt3);font-weight:300;margin-bottom:3rem;letter-spacing:0.04em;}
.btn-primary{display:inline-flex;align-items:center;gap:0.75rem;background:transparent;border:1px solid rgba(200,144,90,0.45);color:var(--gold);padding:0.9rem 2.5rem;font-family:var(--f-h);font-size:0.9rem;letter-spacing:0.2em;cursor:pointer;transition:all 0.4s;position:relative;overflow:hidden;margin-bottom:2.5rem;}
.btn-primary::before{content:'';position:absolute;inset:0;background:rgba(200,144,90,0.06);transform:scaleX(0);transform-origin:left;transition:transform 0.4s;}
.btn-primary:hover::before{transform:scaleX(1);}
.btn-arr{font-family:var(--f-d);font-size:1rem;transition:transform 0.3s;}
.btn-primary:hover .btn-arr{transform:translateX(4px);}
.land-note{font-size:0.7rem;color:var(--txt4);letter-spacing:0.08em;line-height:2;}
.reg{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;}
.reg-logo{font-family:var(--f-h);font-size:0.85rem;color:var(--txt4);letter-spacing:0.2em;margin-bottom:2rem;cursor:pointer;transition:color 0.2s;}
.reg-logo:hover{color:var(--gold);}
.rcard{width:100%;max-width:480px;background:var(--s1);border:1px solid var(--bdr);padding:3rem 2.75rem;animation:fu 0.5s ease both;}
.rprog{display:flex;gap:0.4rem;margin-bottom:0.6rem;}
.rprog-seg{flex:1;height:2px;background:var(--gold4);overflow:hidden;}
.rprog-fill{height:100%;background:var(--gold);width:0;transition:width 0.5s ease;}
.rprog-fill.on{width:100%;}
.rstep-lbl{font-family:var(--f-d);font-size:0.65rem;letter-spacing:0.25em;color:var(--txt4);margin-bottom:2rem;}
.rtitle{font-family:var(--f-h);font-size:1.4rem;font-weight:400;color:var(--gold);margin-bottom:0.4rem;}
.rsub{font-size:0.78rem;color:var(--txt3);letter-spacing:0.06em;margin-bottom:2.25rem;font-weight:300;}
.fl{display:block;font-size:0.68rem;color:var(--txt3);letter-spacing:0.15em;margin-bottom:0.5rem;}
.fi{width:100%;background:transparent;border:none;border-bottom:1px solid rgba(200,144,90,0.18);color:var(--txt1);font-family:var(--f-b);font-size:1rem;padding:0.5rem 0 0.6rem;outline:none;transition:border-color 0.3s;margin-bottom:1.75rem;}
.fi:focus{border-bottom-color:var(--gold);}
.fi::placeholder{color:var(--txt4);}
.rsel-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:0.5rem;margin-bottom:1.5rem;}
.rsel{background:transparent;border:1px solid rgba(200,144,90,0.1);color:var(--txt3);padding:0.65rem 0.5rem;font-family:var(--f-b);font-size:0.8rem;cursor:pointer;transition:all 0.25s;text-align:center;}
.rsel:hover{border-color:rgba(200,144,90,0.35);color:var(--txt2);}
.rsel.on{border-color:var(--gold);color:var(--gold);background:var(--gold4);}
.rnav{display:flex;justify-content:space-between;align-items:center;margin-top:1rem;padding-top:1.25rem;border-top:1px solid var(--bdr);}
.btn-ghost-sm{background:transparent;border:none;color:var(--txt3);font-family:var(--f-b);font-size:0.8rem;cursor:pointer;padding:0;transition:color 0.2s;}
.btn-ghost-sm:hover{color:var(--gold);}
.btn-primary-sm{background:transparent;border:1px solid rgba(200,144,90,0.35);color:var(--gold);padding:0.55rem 1.5rem;font-family:var(--f-h);font-size:0.82rem;letter-spacing:0.12em;cursor:pointer;transition:all 0.3s;}
.btn-primary-sm:hover:not(:disabled){background:var(--gold4);border-color:rgba(200,144,90,0.6);}
.btn-primary-sm:disabled{opacity:0.2;cursor:not-allowed;}
.btn-danger-sm{background:transparent;border:1px solid rgba(180,80,80,0.18);color:rgba(180,80,80,0.45);padding:0.45rem 1rem;font-family:var(--f-b);font-size:0.75rem;cursor:pointer;transition:all 0.2s;}
.btn-danger-sm:hover{border-color:rgba(180,80,80,0.45);color:rgba(180,80,80,0.75);}
.btn-add{background:transparent;border:1px solid rgba(200,144,90,0.25);color:var(--gold);padding:0.4rem 1rem;font-family:var(--f-h);font-size:0.78rem;letter-spacing:0.1em;cursor:pointer;transition:all 0.25s;}
.btn-add:hover{background:var(--gold4);}
.hub-wrap{max-width:700px;margin:0 auto;padding:3rem 1.75rem 6rem;min-height:100vh;}
.hub-identity{margin-bottom:2.5rem;padding-bottom:2rem;border-bottom:1px solid var(--bdr);}
.hub-logo{font-family:var(--f-h);font-size:0.72rem;color:var(--txt4);letter-spacing:0.25em;margin-bottom:1.75rem;}
.hub-portrait-name{font-family:var(--f-h);font-size:clamp(1.8rem,4vw,2.4rem);font-weight:400;color:var(--txt1);letter-spacing:0.08em;margin-bottom:0.35rem;}
.hub-portrait-meta{font-size:0.75rem;color:var(--txt3);letter-spacing:0.1em;margin-bottom:0.2rem;}
.hub-portrait-when{font-size:0.72rem;color:var(--txt4);letter-spacing:0.08em;}
.hub-user-line{font-family:var(--f-d);font-size:0.78rem;color:var(--gold);letter-spacing:0.12em;font-style:italic;margin-top:0.75rem;}
.hub-nav{display:flex;border-bottom:1px solid var(--bdr);margin-bottom:2.5rem;}
.hub-nav-btn{background:transparent;border:none;color:var(--txt4);font-family:var(--f-h);font-size:0.8rem;letter-spacing:0.12em;padding:0.65rem 1.25rem 0.75rem;cursor:pointer;position:relative;transition:color 0.25s;}
.hub-nav-btn:hover{color:var(--txt2);}
.hub-nav-btn.act{color:var(--gold);}
.hub-nav-btn.act::after{content:'';position:absolute;bottom:-1px;left:0;right:0;height:1px;background:var(--gold);}
.refuge-nav-btn{color:rgba(138,171,176,0.3)!important;}
.refuge-nav-btn:hover{color:rgba(138,171,176,0.6)!important;}
.refuge-nav-btn.act{color:var(--rtxt)!important;}
.refuge-nav-btn.act::after{background:var(--rtxt)!important;}
.tab-body{animation:fu 0.4s ease both;}
.tab-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:1.75rem;}
.sec-eyebrow{font-family:var(--f-d);font-size:0.65rem;letter-spacing:0.3em;color:var(--txt4);margin-bottom:1.75rem;}
.stages-list{display:flex;flex-direction:column;gap:0;}
.scard{display:flex;align-items:stretch;background:var(--s1);border:1px solid var(--bdr);border-top:none;cursor:pointer;transition:all 0.35s;position:relative;overflow:hidden;animation:fu 0.5s var(--delay,0s) ease both;}
.scard:first-child{border-top:1px solid var(--bdr);}
.scard::before{content:'';position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--sc);opacity:0.25;transition:opacity 0.35s,width 0.35s;}
.scard:hover{background:var(--s2);border-color:var(--bdr2);z-index:1;}
.scard:hover::before{opacity:1;width:3px;}
.scard-num{font-family:var(--f-d);font-size:0.65rem;color:var(--txt4);padding:1.5rem 1.1rem;border-right:1px solid var(--bdr);display:flex;align-items:center;min-width:3.5rem;justify-content:center;transition:color 0.3s;}
.scard:hover .scard-num{color:var(--sc);}
.scard-body{flex:1;padding:1.5rem 1.25rem;}
.scard-head{display:flex;align-items:center;gap:0.6rem;margin-bottom:0.3rem;}
.scard-icon{font-size:0.8rem;color:var(--sc);flex-shrink:0;}
.scard-title{font-family:var(--f-h);font-size:1.05rem;font-weight:400;color:var(--txt1);}
.scard-sub{font-size:0.72rem;color:var(--sc);opacity:0.6;margin-left:1.4rem;margin-bottom:0.6rem;}
.scard-desc{font-size:0.78rem;color:var(--txt3);line-height:2;margin-left:1.4rem;font-weight:300;}
.scard-arr{display:flex;align-items:center;padding:0 1.25rem;color:rgba(200,144,90,0.18);font-size:0.85rem;transition:all 0.3s;flex-shrink:0;}
.scard:hover .scard-arr{color:rgba(200,144,90,0.6);transform:translateX(-4px);}
.diary-list{display:flex;flex-direction:column;gap:0;}
.diary-card{background:var(--s1);border:1px solid var(--bdr);border-top:none;padding:1.25rem 1.5rem;cursor:pointer;transition:all 0.25s;}
.diary-card:first-child{border-top:1px solid var(--bdr);}
.diary-card:hover{background:var(--s2);border-color:var(--bdr2);}
.diary-card-date{font-family:var(--f-d);font-size:0.7rem;color:var(--txt4);letter-spacing:0.12em;margin-bottom:0.35rem;}
.diary-card-tag{font-size:0.72rem;margin-bottom:0.4rem;}
.diary-card-prev{font-size:0.84rem;color:var(--txt3);line-height:1.9;font-weight:300;}
.diary-ta{width:100%;background:var(--s1);border:1px solid var(--bdr);color:var(--txt1);font-family:var(--f-b);font-size:0.9rem;padding:1.25rem 1.5rem;outline:none;resize:none;line-height:2.2;transition:border-color 0.3s;margin-top:0.5rem;}
.diary-ta:focus{border-color:rgba(200,144,90,0.3);}
.diary-ta::placeholder{color:var(--txt4);}
.stage-pill-row{display:flex;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.85rem;}
.stage-pill{background:transparent;border:1px solid rgba(200,144,90,0.1);color:var(--txt3);padding:0.3rem 0.65rem;font-family:var(--f-b);font-size:0.72rem;cursor:pointer;transition:all 0.2s;}
.stage-pill:hover{border-color:var(--sc);color:var(--sc);}
.stage-pill.on{border-color:var(--sc);color:var(--sc);background:rgba(200,144,90,0.05);}
.read-date{font-family:var(--f-d);font-size:0.72rem;color:var(--txt4);letter-spacing:0.15em;margin-bottom:0.75rem;}
.read-rule{width:2.5rem;height:1px;background:var(--bdr2);margin:1.25rem 0;}
.read-body{font-size:0.9rem;line-height:2.4;color:var(--txt2);white-space:pre-wrap;font-weight:300;}
.mem-hero{text-align:center;padding:2.5rem 0 2rem;margin-bottom:2.5rem;border-bottom:1px solid var(--bdr);}
.mem-hero-en{font-family:var(--f-d);font-size:0.6rem;letter-spacing:0.5em;color:var(--txt4);margin-bottom:1rem;}
.mem-hero-name{font-family:var(--f-h);font-size:clamp(2rem,5vw,3rem);font-weight:400;color:var(--txt1);letter-spacing:0.1em;margin-bottom:0.4rem;}
.mem-hero-rel{font-size:0.75rem;color:var(--txt3);letter-spacing:0.1em;margin-bottom:1.25rem;}
.mem-hero-rule{width:2.5rem;height:1px;background:rgba(200,144,90,0.35);margin:0 auto 1.25rem;}
.mem-hero-sub{font-size:0.78rem;color:var(--txt4);letter-spacing:0.06em;line-height:1.9;font-weight:300;}
.mem-sections{display:flex;flex-direction:column;gap:0.6rem;}
.mem-sec{background:var(--s1);border:1px solid var(--bdr);overflow:hidden;}
.mem-sec-empty{cursor:pointer;opacity:0.4;transition:opacity 0.25s,border-color 0.25s;}
.mem-sec-empty:hover{opacity:0.8;border-color:var(--bdr2);}
.mem-sec-hdr{display:flex;align-items:center;gap:0.65rem;padding:1rem 1.25rem;border-bottom:1px solid transparent;}
.mem-sec:not(.mem-sec-empty) .mem-sec-hdr{border-bottom-color:var(--bdr);}
.mem-sec-icon{font-size:0.78rem;color:rgba(200,144,90,0.4);}
.mem-sec-label{font-family:var(--f-h);font-size:0.9rem;font-weight:400;color:var(--txt2);}
.mem-add-btn{margin-left:auto;background:transparent;border:none;color:rgba(200,144,90,0.3);font-size:1.1rem;cursor:pointer;padding:0;transition:color 0.2s;line-height:1;}
.mem-add-btn:hover{color:var(--gold);}
.mem-add-hint{margin-left:auto;font-size:0.68rem;color:var(--txt4);}
.mem-write-block{padding:1rem 1.25rem;background:var(--s2);}
.mta{width:100%;background:transparent;border:none;border-bottom:1px solid rgba(200,144,90,0.15);color:var(--txt1);font-family:var(--f-b);font-size:0.85rem;padding:0.4rem 0;outline:none;resize:none;line-height:2;transition:border-color 0.25s;}
.mta:focus{border-bottom-color:var(--gold);}
.mta::placeholder{color:var(--txt4);}
.mem-items{display:flex;flex-direction:column;}
.mem-item{padding:1rem 1.25rem 0.85rem;border-bottom:1px solid var(--bdr);position:relative;}
.mem-item:last-child{border-bottom:none;}
.mem-item-text{font-size:0.87rem;line-height:2.1;color:var(--txt2);font-weight:300;padding-right:1.5rem;}
.mem-item-foot{display:flex;justify-content:space-between;align-items:center;margin-top:0.4rem;}
.mem-item-meta{font-family:var(--f-d);font-size:0.65rem;color:var(--txt4);}
.mem-del-btn{background:transparent;border:none;color:var(--txt4);cursor:pointer;font-size:0.8rem;transition:color 0.2s;padding:0;}
.mem-del-btn:hover{color:rgba(180,80,80,0.5);}
.chat-wrap{min-height:100vh;display:flex;flex-direction:column;max-width:660px;margin:0 auto;}
.chat-hdr{padding:1.1rem 1.75rem;border-bottom:1px solid var(--bdr);display:flex;align-items:center;gap:1rem;background:rgba(12,9,8,0.96);position:sticky;top:0;backdrop-filter:blur(12px);z-index:10;}
.refuge-hdr{background:rgba(10,14,16,0.96)!important;border-bottom-color:var(--rbdr)!important;}
.icon-btn{background:transparent;border:none;color:var(--txt3);cursor:pointer;display:flex;align-items:center;padding:0.2rem;transition:color 0.2s;flex-shrink:0;}
.icon-btn:hover{color:var(--gold);}
.refuge-icon-btn:hover{color:var(--rtxt)!important;}
.chat-hdr-info{flex:1;min-width:0;}
.chat-hdr-stage{font-family:var(--f-h);font-size:0.95rem;font-weight:400;margin-bottom:0.1rem;}
.chat-hdr-sub{font-size:0.68rem;color:var(--txt4);}
.end-btn{background:transparent;border:1px solid rgba(200,144,90,0.18);color:rgba(200,144,90,0.55);padding:0.38rem 0.9rem;font-family:var(--f-h);font-size:0.7rem;cursor:pointer;transition:all 0.25s;white-space:nowrap;flex-shrink:0;}
.end-btn:hover:not(:disabled){border-color:rgba(200,144,90,0.5);color:var(--gold);}
.end-btn:disabled{opacity:0.25;cursor:not-allowed;}
.chat-msgs{flex:1;padding:2.5rem 1.75rem;display:flex;flex-direction:column;gap:2rem;}
.msg-row-ai{max-width:88%;align-self:flex-start;animation:fu 0.4s ease both;}
.msg-row-us{max-width:72%;align-self:flex-end;animation:fu 0.3s ease both;}
.bubble-ai{background:var(--s1);border:1px solid var(--bdr);border-left:2px solid rgba(200,144,90,0.35);padding:1.25rem 1.5rem;font-size:0.87rem;line-height:2.2;color:var(--txt2);font-weight:300;}
.refuge-bubble-ai{background:var(--rs1)!important;border-color:var(--rbdr)!important;border-left-color:rgba(138,171,176,0.35)!important;color:rgba(200,220,225,0.75)!important;}
.bubble-ai-label{font-family:var(--f-d);font-size:0.6rem;letter-spacing:0.2em;color:var(--txt4);margin-bottom:0.6rem;}
.bubble-us{background:var(--gold3);border:1px solid rgba(200,144,90,0.14);padding:0.85rem 1.25rem;font-size:0.87rem;line-height:2;color:var(--txt1);text-align:right;font-weight:300;}
.refuge-bubble-us{background:rgba(138,171,176,0.07)!important;border-color:rgba(138,171,176,0.14)!important;color:rgba(200,225,230,0.85)!important;}
.typing{display:flex;gap:0.35rem;align-items:center;padding:0.25rem 0;}
.typing span{width:5px;height:5px;border-radius:50%;background:rgba(200,144,90,0.4);animation:tdp 1.4s ease-in-out infinite;}
.typing span:nth-child(2){animation-delay:0.2s;}.typing span:nth-child(3){animation-delay:0.4s;}
.refuge-typing span{background:rgba(138,171,176,0.4)!important;}
@keyframes tdp{0%,80%,100%{opacity:0.2;transform:scale(0.8)}40%{opacity:0.8;transform:scale(1)}}
.chat-foot{padding:1.1rem 1.75rem 2rem;border-top:1px solid var(--bdr);background:rgba(12,9,8,0.96);position:sticky;bottom:0;backdrop-filter:blur(12px);}
.refuge-foot{background:rgba(10,14,16,0.96)!important;border-top-color:var(--rbdr)!important;}
.chat-input-row{display:flex;gap:0.75rem;align-items:flex-end;}
.chat-ta{flex:1;background:transparent;border:none;border-bottom:1px solid rgba(200,144,90,0.18);color:var(--txt1);font-family:var(--f-b);font-size:0.9rem;padding:0.4rem 0;outline:none;resize:none;line-height:2;transition:border-color 0.3s;min-height:36px;max-height:120px;overflow-y:auto;}
.chat-ta:focus{border-bottom-color:var(--gold);}
.chat-ta::placeholder{color:var(--txt4);}
.refuge-ta{border-bottom-color:rgba(138,171,176,0.15)!important;}
.refuge-ta:focus{border-bottom-color:var(--rtxt)!important;}
.send-btn{background:transparent;border:1px solid rgba(200,144,90,0.22);color:var(--gold);width:36px;height:36px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all 0.25s;flex-shrink:0;}
.send-btn:hover:not(:disabled){background:var(--gold4);border-color:rgba(200,144,90,0.5);}
.send-btn:disabled{opacity:0.15;cursor:not-allowed;}
.refuge-send-btn{border-color:rgba(138,171,176,0.2)!important;color:var(--rtxt)!important;}
.refuge-send-btn:hover:not(:disabled){background:rgba(138,171,176,0.07)!important;}
.chat-hint{font-size:0.65rem;color:var(--txt4);margin-top:0.5rem;}
.hotlines-in-chat{padding:0 1.75rem 0.5rem;}
.hotline-mini{display:flex;align-items:center;gap:0.75rem;padding:0.5rem 0;border-top:1px solid var(--rbdr);}
.hotline-mini-name{font-size:0.68rem;color:rgba(138,171,176,0.35);flex-shrink:0;}
.hotline-mini-num{font-family:var(--f-d);font-size:0.82rem;color:rgba(138,171,176,0.5);}
.hotline-mini-note{font-size:0.62rem;color:rgba(138,171,176,0.25);margin-left:auto;}
.refuge-header{text-align:center;padding:2rem 0 2.5rem;margin-bottom:2rem;border-bottom:1px solid var(--rbdr);}
.refuge-header-en{font-family:var(--f-d);font-size:0.6rem;letter-spacing:0.5em;color:rgba(138,171,176,0.25);margin-bottom:1rem;}
.refuge-title{font-family:var(--f-h);font-size:clamp(1.8rem,4.5vw,2.5rem);font-weight:400;color:rgba(200,225,230,0.8);letter-spacing:0.1em;margin-bottom:1.25rem;}
.refuge-rule{width:2rem;height:1px;background:rgba(138,171,176,0.25);margin:0 auto 1.5rem;}
.refuge-lead{font-size:0.82rem;color:rgba(138,171,176,0.4);line-height:2.5;font-weight:300;}
.refuge-cards{display:flex;flex-direction:column;gap:0;margin-bottom:3rem;}
.refuge-card{display:flex;align-items:center;gap:1rem;background:var(--rs1);border:1px solid var(--rbdr);border-top:none;padding:1.25rem 1.5rem;cursor:pointer;transition:all 0.3s;position:relative;}
.refuge-card:first-child{border-top:1px solid var(--rbdr);}
.refuge-card:hover{background:rgba(18,24,28,0.9);border-color:var(--rbdr2);}
.refuge-card::before{content:'';position:absolute;left:0;top:0;bottom:0;width:2px;background:rgba(138,171,176,0.2);transition:opacity 0.3s,width 0.3s;}
.refuge-card:hover::before{background:rgba(138,171,176,0.5);width:3px;}
.refuge-card-icon{font-size:1rem;color:rgba(138,171,176,0.3);flex-shrink:0;width:1.5rem;text-align:center;transition:color 0.3s;}
.refuge-card:hover .refuge-card-icon{color:var(--rtxt);}
.refuge-card-body{flex:1;}
.refuge-card-title{font-family:var(--f-h);font-size:0.95rem;color:rgba(200,225,230,0.65);margin-bottom:0.2rem;}
.refuge-card-desc{font-size:0.75rem;color:rgba(138,171,176,0.3);font-weight:300;}
.refuge-card-arr{color:rgba(138,171,176,0.2);font-size:0.85rem;transition:all 0.3s;flex-shrink:0;}
.refuge-card:hover .refuge-card-arr{color:rgba(138,171,176,0.5);transform:translateX(-4px);}
.hotlines-section{border-top:1px solid var(--rbdr);padding-top:2rem;}
.hotlines-label{font-family:var(--f-d);font-size:0.62rem;letter-spacing:0.3em;color:rgba(138,171,176,0.25);margin-bottom:1.25rem;}
.hotline-row{padding:0.9rem 0;border-bottom:1px solid rgba(138,171,176,0.06);}
.hotline-row:last-child{border-bottom:none;}
.hotline-name{font-family:var(--f-h);font-size:0.82rem;color:rgba(200,225,230,0.5);margin-bottom:0.2rem;}
.hotline-num{font-family:var(--f-d);font-size:1.1rem;color:rgba(138,171,176,0.6);letter-spacing:0.12em;margin-bottom:0.15rem;}
.hotline-note{font-size:0.68rem;color:rgba(138,171,176,0.25);font-weight:300;}
.breath-back-row{margin-bottom:2.5rem;}
.breath-container{display:flex;flex-direction:column;align-items:center;padding:2rem 0 3rem;}
.breath-phase-label{font-family:var(--f-h);font-size:1rem;color:rgba(200,225,230,0.6);letter-spacing:0.2em;margin-bottom:3rem;min-height:1.5em;text-align:center;}
.breath-circle-wrap{position:relative;width:160px;height:160px;display:flex;align-items:center;justify-content:center;margin-bottom:3rem;}
.breath-ring{position:absolute;border-radius:50%;border:1px solid rgba(138,171,176,0.15);transition:transform 0.1s linear;}
.breath-ring-outer{width:160px;height:160px;}
.breath-ring-inner{width:120px;height:120px;border-color:rgba(138,171,176,0.1);}
.breath-circle{width:60px;height:60px;border-radius:50%;background:radial-gradient(circle,rgba(138,171,176,0.15) 0%,transparent 70%);border:1px solid rgba(138,171,176,0.3);}
.breath-guide{font-size:0.72rem;color:rgba(138,171,176,0.25);text-align:center;line-height:2;margin-bottom:1rem;}
.breath-note{font-size:0.75rem;color:rgba(138,171,176,0.2);text-align:center;font-weight:300;}
.ground-container{display:flex;flex-direction:column;align-items:center;padding:2rem 0;text-align:center;}
.ground-step-num{font-family:var(--f-d);font-size:5rem;color:rgba(138,171,176,0.12);line-height:1;margin-bottom:0.25rem;}
.ground-sense{font-family:var(--f-h);font-size:0.72rem;color:rgba(138,171,176,0.35);letter-spacing:0.25em;margin-bottom:1.5rem;}
.ground-q{font-family:var(--f-h);font-size:1rem;color:rgba(200,225,230,0.65);line-height:1.9;margin-bottom:0.75rem;max-width:380px;}
.ground-hint{font-size:0.75rem;color:rgba(138,171,176,0.3);font-weight:300;margin-bottom:2.5rem;}
.ground-progress{display:flex;gap:0.4rem;margin-bottom:2.5rem;}
.ground-dot{width:20px;height:2px;background:rgba(138,171,176,0.1);transition:background 0.3s;}
.ground-dot.done{background:rgba(138,171,176,0.4);}
.btn-refuge-confirm{background:transparent;border:1px solid rgba(138,171,176,0.2);color:rgba(138,171,176,0.55);padding:0.7rem 2rem;font-family:var(--f-h);font-size:0.82rem;letter-spacing:0.15em;cursor:pointer;transition:all 0.3s;}
.btn-refuge-confirm:hover{border-color:rgba(138,171,176,0.45);color:var(--rtxt);background:rgba(138,171,176,0.05);}
.ground-done{display:flex;flex-direction:column;align-items:center;padding:3rem 0;text-align:center;}
.ground-done-icon{font-size:1.5rem;color:rgba(138,171,176,0.25);margin-bottom:1.5rem;}
.ground-done-title{font-family:var(--f-h);font-size:1.2rem;color:rgba(200,225,230,0.6);letter-spacing:0.1em;margin-bottom:1rem;}
.ground-done-body{font-size:0.85rem;color:rgba(138,171,176,0.4);line-height:2.4;font-weight:300;}
.empty-state{text-align:center;color:var(--txt4);font-size:0.82rem;line-height:2.6;padding:4rem 2rem;font-weight:300;}
.empty-icon{font-size:1.2rem;color:rgba(200,144,90,0.2);display:block;margin-bottom:0.5rem;}
.fi-in{animation:fu 0.4s ease both;}
@keyframes fu{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
`;
