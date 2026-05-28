import React, { useState, useEffect } from "react";
import {
  Minus,
  Play,
  History,
  ArrowLeft,
  Target,
  Settings,
  ChevronRight,
} from "lucide-react";

function calculateStats(counts, mode) {
  const totalThrows = 24;

  if (mode === "bull") {
    const hatCount = counts.btn1;
    const tonCount = counts.btn2;
    const bullCount = counts.btn3;
    const totalBulls = hatCount * 3 + tonCount * 2 + bullCount;
    const totalTouches = hatCount + tonCount + bullCount;
    const safeBulls = Math.min(totalBulls, totalThrows);
    const estimatedScore = safeBulls * 50 + (totalThrows - safeBulls) * 10;
    const bullRate = ((safeBulls / totalThrows) * 100).toFixed(1);
    const liveRt = Math.max(1, Math.min(18, (estimatedScore - 350) / 40 + 3)).toFixed(1);
    const phoenixRt = Math.max(1, Math.min(26, (estimatedScore - 350) / 35 + 4)).toFixed(1);

    return {
      totalBulls,
      totalTouches,
      estimatedScore,
      bullRate,
      liveRt,
      phoenixRt,
      hatCount,
      tonCount,
      bullCount,
    };
  }

  const total20T = counts.btn1;
  const total20D = counts.btn2;
  const total20S = counts.btn3;
  const totalHits = total20T + total20D + total20S;
  const hitRate = (((totalHits) / totalThrows) * 100).toFixed(1);
  const avgT = (total20T / 8).toFixed(1);
  const avg20TRate = (((total20T) / totalThrows) * 100).toFixed(1);
  const estimatedScore = total20T * 60 + total20D * 40 + total20S * 20;
  const liveRt = Math.max(1, Math.min(18, (estimatedScore - 350) / 40 + 3)).toFixed(1);
  const phoenixRt = Math.max(1, Math.min(26, (estimatedScore - 350) / 35 + 4)).toFixed(1);

  return {
    total20T,
    total20D,
    total20S,
    totalHits,
    estimatedScore,
    hitRate,
    avgT,
    avg20TRate,
    liveRt,
    phoenixRt,
  };
}

const formatMonthStr = (yyyyMm) => {
  if (!yyyyMm) return "";
  const [y, m] = yyyyMm.split("-");
  return `${y}年${m}月`;
};

const formatDateStr = (yyyyMmDd) => {
  if (!yyyyMmDd) return "";
  const [, m, d] = yyyyMmDd.split("-");
  return `${m}月${d}日`;
};

export default function App() {
  const [view, setView] = useState("top");
  const [playMode, setPlayMode] = useState("bull");
  const [counts, setCounts] = useState({ btn1: 0, btn2: 0, btn3: 0 });
  const [currentRound, setCurrentRound] = useState(1);
  const [roundInputs, setRoundInputs] = useState({});
  const [historyList, setHistoryList] = useState({ bull: [], twenty: [] });
  const [historyMode, setHistoryMode] = useState("bull");
  const [errorMsg, setErrorMsg] = useState("");
  const [isManualMode, setIsManualMode] = useState(false);
  const [manualData, setManualData] = useState({
    score: "",
    bulls: "",
    ton: "",
    hat: "",
  });
  const [options, setOptions] = useState({ roundManagement: false });

  useEffect(() => {
    const savedHistory = localStorage.getItem("bullHistory");
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        if (Array.isArray(parsed)) {
          setHistoryList({ bull: parsed, twenty: [] });
        } else {
          setHistoryList(parsed);
        }
      } catch (e) {
        console.error(e);
      }
    }

    const savedOptions = localStorage.getItem("bullOptions");
    if (savedOptions) {
      try {
        setOptions(JSON.parse(savedOptions));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("bullHistory", JSON.stringify(historyList));
  }, [historyList]);

  useEffect(() => {
    localStorage.setItem("bullOptions", JSON.stringify(options));
  }, [options]);

  let stats;
  if (playMode === "bull" && isManualMode) {
    const mScore = parseInt(manualData.score) || 0;
    const mBulls = parseInt(manualData.bulls) || 0;
    const mTon = parseInt(manualData.ton) || 0;
    const mHat = parseInt(manualData.hat) || 0;
    const bullRate = ((mBulls / 24) * 100).toFixed(1);
    const liveRt = Math.max(1, Math.min(18, (mScore - 350) / 40 + 3)).toFixed(1);
    const phoenixRt = Math.max(1, Math.min(26, (mScore - 350) / 35 + 4)).toFixed(1);

    stats = {
      totalBulls: mBulls,
      roundCount: 8,
      estimatedScore: mScore,
      bullRate,
      liveRt,
      phoenixRt,
      hatCount: mHat,
      tonCount: mTon,
      bullCount: mBulls,
    };
  } else {
    stats = calculateStats(counts, playMode);
  }

  const resetGame = () => {
    setCounts({ btn1: 0, btn2: 0, btn3: 0 });
    setCurrentRound(1);
    setRoundInputs({});
    setIsManualMode(false);
    setManualData({ score: "", bulls: "", ton: "", hat: "" });
    setErrorMsg("");
  };

  const handleNextRound = () => {
    if (currentRound >= 8) {
      setErrorMsg("すでに最終ラウンド（8ラウンド）です");
    } else {
      setCurrentRound((prev) => prev + 1);
      setErrorMsg("");
    }
  };

  const handlePrevRound = () => {
    if (currentRound > 1) {
      setCurrentRound((prev) => prev - 1);
      setErrorMsg("");
    }
  };

  const finishGame = () => {
    if (!isManualMode && options.roundManagement && currentRound < 8) {
      return setErrorMsg("8ラウンド目までプレイしてください");
    }

    if (playMode === "bull" && !isManualMode) {
      if (stats.totalBulls > 24) return setErrorMsg("ブル本数が24本を超えています");
      if (stats.totalTouches > 24 && !options.roundManagement) return setErrorMsg("合計ラウンドが8回を超えています");
    } else if (playMode === "twenty") {
      if (stats.totalHits > 24) return setErrorMsg("合計本数が24本を超えています");
    }

    setErrorMsg("");

    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const hh = String(now.getHours()).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");

    const record = {
      id: Date.now(),
      date: `${yyyy}-${mm}-${dd}`,
      month: `${yyyy}-${mm}`,
      time: `${hh}:${min}`,
      score: stats.estimatedScore,
      liveRt: stats.liveRt,
      phoenixRt: stats.phoenixRt,
    };

    if (playMode === "bull") {
      record.hatCount = counts.btn1;
      record.tonCount = counts.btn2;
      record.bullCount = counts.btn3;
      record.totalBulls = stats.totalBulls;
      record.bullRate = stats.bullRate;
    } else {
      record.twentyTCount = counts.btn1;
      record.total20T = stats.total20T;
      record.hitRate = stats.hitRate;
      record.avgT = stats.avgT;
      record.avg20TRate = stats.avg20TRate;
    }

    setHistoryList((prev) => {
      const newHistory = { ...prev };
      newHistory[playMode] = [record, ...newHistory[playMode]];
      return newHistory;
    });

    setView("result");
  };

  const add = (key) => {
    if (playMode === "bull" && options.roundManagement) {
      if (roundInputs[currentRound]?.[key]) return;
      setRoundInputs((prev) => ({
        ...prev,
        [currentRound]: { ...(prev[currentRound] || {}), [key]: true },
      }));
    }
    setCounts((c) => ({ ...c, [key]: c[key] + 1 }));
    setErrorMsg("");
  };

  const sub = (key) => {
    if (playMode === "bull" && options.roundManagement) {
      if (!roundInputs[currentRound]?.[key]) return;
      setRoundInputs((prev) => {
        const next = { ...prev };
        const round = { ...(next[currentRound] || {}) };
        delete round[key];
        next[currentRound] = round;
        return next;
      });
    }
    setCounts((c) => ({ ...c, [key]: Math.max(0, c[key] - 1) }));
    setErrorMsg("");
  };

  const toggleManualMode = () => {
    if (!isManualMode) {
      setManualData({
        score: stats.estimatedScore,
        bulls: stats.totalBulls,
        ton: stats.tonCount,
        hat: stats.hatCount,
      });
    }
    setIsManualMode((v) => !v);
    setErrorMsg("");
  };

  const handleManualChange = (e, key) => {
    const value = e.target.value;
    setManualData((prev) => ({ ...prev, [key]: value }));
  };

  const labels =
    playMode === "bull"
      ? [
          { k: "btn1", name: "HAT", point: 3, col: "red" },
          { k: "btn2", name: "TON", point: 2, col: "blue" },
          { k: "btn3", name: "BULL", point: 1, col: "emerald" },
        ]
      : [
          { k: "btn1", name: "20T", point: null, col: "red" },
          { k: "btn2", name: "20D", point: null, col: "blue" },
          { k: "btn3", name: "20S", point: null, col: "emerald" },
        ];

  const isFinishDisabled = !isManualMode && options.roundManagement && currentRound < 8;
  const hasBullInputThisRound = playMode === "bull" && options.roundManagement && !!roundInputs[currentRound];

  return (
    <div className="min-h-screen bg-neutral-900 text-white font-sans flex flex-col select-none">
      <header className="sticky top-0 bg-neutral-800/90 backdrop-blur-md p-4 text-center font-bold text-lg border-b border-neutral-700 z-10 shadow-sm flex items-center justify-center relative">
        {view !== "top" && (
          <button onClick={() => setView("top")} className="absolute left-4 p-1 text-neutral-400 active:text-white">
            <ArrowLeft size={24} />
          </button>
        )}
        {view === "top" && "BULL COUNT"}
        {view === "main" && (playMode === "bull" ? "BULL COUNT" : "20 COUNT")}
        {view === "result" && "RESULT"}
        {view === "history" && "HISTORY"}
        {view === "option" && "OPTION"}
      </header>

      {view === "top" && (
        <TopView
          onStartBull={() => {
            setPlayMode("bull");
            resetGame();
            setView("main");
          }}
          onStartTwenty={() => {
            setPlayMode("twenty");
            resetGame();
            setView("main");
          }}
          onHistory={() => setView("history")}
          onOption={() => setView("option")}
        />
      )}

      {view === "main" && (
        <MainView
          mode={playMode}
          stats={stats}
          counts={counts}
          onFinish={finishGame}
          errorMsg={errorMsg}
          options={options}
          currentRound={currentRound}
          onNextRound={handleNextRound}
          onPrevRound={handlePrevRound}
          isManualMode={isManualMode}
          manualData={manualData}
          add={add}
          sub={sub}
          toggleManualMode={toggleManualMode}
          handleManualChange={handleManualChange}
          labels={labels}
          isFinishDisabled={isFinishDisabled}
          hasBullInputThisRound={hasBullInputThisRound}
          roundInputs={roundInputs} 
        />
      )}

      {view === "result" && (
        <ResultView
          mode={playMode}
          stats={stats}
          onReplay={() => {
            resetGame();
            setView("main");
          }}
          onHistory={() => {
            setHistoryMode(playMode);
            setView("history");
          }}
          onTop={() => setView("top")}
        />
      )}

      {view === "history" && (
        <HistoryView
          historyList={historyList}
          historyMode={historyMode}
          setHistoryMode={setHistoryMode}
          onBack={() => setView("top")}
        />
      )}

      {view === "option" && (
        <OptionView
          options={options}
          setOptions={setOptions}
          onResetData={() => setHistoryList({ bull: [], twenty: [] })}
          onBack={() => setView("top")}
        />
      )}
    </div>
  );
}

function TopView({ onStartBull, onStartTwenty, onHistory, onOption }) {
  const [subMenu, setSubMenu] = useState("main");

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-md">
        <div className="mb-14 text-center">
          <div className="w-24 h-24 bg-amber-500 rounded-full mx-auto mb-6 flex items-center justify-center shadow-[0_0_30px_rgba(245,158,11,0.3)]">
            <span className="text-4xl font-black text-neutral-900">BULL</span>
          </div>
          <h1 className="text-4xl font-black tracking-wider text-white mb-2">BULL COUNT</h1>
          <p className="text-neutral-400 font-medium tracking-widest text-sm">ダーツ専用カウンター</p>
        </div>

        <div className="w-full space-y-4">
          {subMenu === "main" && (
            <div className="animate-in fade-in duration-200 space-y-4">
              <button
                onClick={() => setSubMenu("countup")}
                className="w-full py-4 rounded-2xl bg-amber-500 text-neutral-900 font-bold text-lg active:bg-amber-600 transition-transform transform active:scale-95 shadow-lg flex items-center justify-center gap-2 relative"
              >
                <Target size={22} />
                COUNTER
                <ChevronRight size={20} className="absolute right-4 opacity-50" />
              </button>
              <button
                onClick={onHistory}
                className="w-full py-4 rounded-2xl bg-neutral-800 text-white font-bold text-lg active:bg-neutral-700 transition-transform transform active:scale-95 border border-neutral-700 shadow-lg flex items-center justify-center gap-2"
              >
                <History size={20} />
                HISTORY
              </button>
              <button
                onClick={onOption}
                className="w-full py-4 rounded-2xl bg-neutral-800 text-white font-bold text-lg active:bg-neutral-700 transition-transform transform active:scale-95 border border-neutral-700 shadow-lg flex items-center justify-center gap-2"
              >
                <Settings size={20} />
                OPTION
              </button>
            </div>
          )}

          {subMenu === "countup" && (
            <div className="animate-in slide-in-from-right-4 fade-in duration-200 space-y-4">
              <button
                onClick={onStartBull}
                className="w-full py-4 rounded-2xl bg-amber-500 text-neutral-900 font-bold text-lg active:bg-amber-600 transition-transform transform active:scale-95 shadow-lg flex items-center justify-center gap-2"
              >
                <Play fill="currentColor" size={20} />
                BULL
              </button>
              <button
                onClick={onStartTwenty}
                className="w-full py-4 rounded-2xl bg-indigo-500 text-white font-bold text-lg active:bg-indigo-600 transition-transform transform active:scale-95 shadow-lg flex items-center justify-center gap-2"
              >
                <Target size={22} />
                20
              </button>
              <button
                onClick={() => setSubMenu("main")}
                className="w-full py-4 rounded-2xl bg-neutral-800 text-white font-bold text-lg active:bg-neutral-700 transition-transform transform active:scale-95 border border-neutral-700 shadow-lg flex items-center justify-center gap-2 mt-4"
              >
                <ArrowLeft size={20} />
                BACK
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function MainView({
  mode,
  stats,
  counts,
  onFinish,
  errorMsg,
  options,
  currentRound,
  onNextRound,
  onPrevRound,
  isManualMode,
  manualData,
  add,
  sub,
  toggleManualMode,
  handleManualChange,
  labels,
  isFinishDisabled,
  hasBullInputThisRound,
  roundInputs,
}) {
  return (
    <main className="flex-1 flex flex-col animate-in fade-in duration-300">
      <div className="flex justify-end px-5 mt-4 w-full max-w-md mx-auto relative z-10">
        <label className="flex items-center gap-3 cursor-pointer">
          <span className="text-sm font-bold text-neutral-400">手動入力</span>
          <div className="relative">
            <input
              type="checkbox"
              className="sr-only"
              checked={isManualMode}
              onChange={toggleManualMode}
            />
            <div
              className={`block w-12 h-7 rounded-full transition-colors ${
                isManualMode ? "bg-amber-500" : "bg-neutral-700"
              }`}
            />
            <div
              className={`absolute left-1 top-1 bg-white w-5 h-5 rounded-full transition-transform ${
                isManualMode ? "translate-x-5 shadow-md" : ""
              }`}
            />
          </div>
        </label>
      </div>

      <div
        className={`flex-1 flex flex-col items-center justify-center relative ${
          !isManualMode && options.roundManagement ? "py-2 min-h-[160px]" : "py-6 min-h-[200px]"
        }`}
      >
        {!isManualMode && options.roundManagement && (
          <div className="absolute top-2">
            <span className="bg-neutral-800 border border-neutral-700 text-amber-500 px-5 py-1.5 rounded-full font-black text-lg tracking-widest shadow-sm">
              ROUND {currentRound}
            </span>
            <span className="text-sm text-neutral-400 font-bold ml-1">/ 8</span>
          </div>
        )}

        <h2
          className={`text-neutral-400 text-sm mb-2 tracking-widest font-medium ${
            !isManualMode && options.roundManagement ? "mt-8" : ""
          }`}
        >
          {mode === "bull" ? "BULL" : "20"}
        </h2>

        <div className="text-7xl md:text-8xl font-black text-amber-400 tracking-tighter drop-shadow-[0_0_20px_rgba(251,191,36,0.25)] leading-none">
          {mode === "bull" ? stats.totalBulls : stats.totalHits}
        </div>
      </div>

      <div className="px-4 pb-4 max-w-md mx-auto w-full">
        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl mb-4 text-sm font-bold text-center animate-in fade-in zoom-in-95">
            {errorMsg}
          </div>
        )}

        {isManualMode ? (
          <div className="space-y-3 animate-in fade-in zoom-in-95">
            {[
              { key: "score", label: "SCORE" },
              { key: "bulls", label: "BULLS" },
              { key: "ton", label: "TON" },
              { key: "hat", label: "HAT" },
            ].map((item) => (
              <div
                key={item.key}
                className="bg-neutral-800 p-3 px-5 rounded-2xl flex justify-between items-center border border-neutral-700 shadow-sm"
              >
                <span className="font-bold text-neutral-300">{item.label}</span>
                <input
                  type="number"
                  min="0"
                  value={manualData[item.key]}
                  onChange={(e) => handleManualChange(e, item.key)}
                  className="bg-neutral-900 border border-neutral-600 rounded-xl w-28 p-2.5 text-right text-amber-400 font-bold text-xl focus:outline-none focus:border-amber-500 transition-colors"
                  placeholder="0"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3 md:gap-5 animate-in fade-in">
            {labels.map((l) => {
              const isAddDisabled = mode === "bull" && options.roundManagement && hasBullInputThisRound;
              const isSubDisabled =
                counts[l.k] === 0 ||
                (mode === "bull" && options.roundManagement && roundInputs[currentRound] && !roundInputs[currentRound][l.k]);

              return (
                <div key={l.k} className="flex flex-col items-center">
                  <button
                    onClick={() => add(l.k)}
                    disabled={isAddDisabled}
                    className={`w-full aspect-square rounded-2xl border-2 flex flex-col items-center justify-center transition-transform transform active:scale-95 touch-manipulation shadow-lg ${
                      isAddDisabled ? "bg-neutral-800/50 border-neutral-700 opacity-50 cursor-not-allowed" : ""
                    } ${
                      l.col === "red" ? "bg-red-500/10 border-red-500/30 active:bg-red-500/30" : ""
                    } ${
                      l.col === "blue" ? "bg-blue-500/10 border-blue-500/30 active:bg-blue-500/30" : ""
                    } ${
                      l.col === "emerald" ? "bg-emerald-500/10 border-emerald-500/30 active:bg-emerald-500/30" : ""
                    }`}
                  >
                    <span
                      className={`text-lg md:text-xl font-bold mb-1 tracking-wider ${
                        isAddDisabled
                          ? "text-neutral-500"
                          : l.col === "red"
                          ? "text-red-400"
                          : l.col === "blue"
                          ? "text-blue-400"
                          : "text-emerald-400"
                      }`}
                    >
                      {l.name}
                    </span>
                    <span
                      className={`text-3xl md:text-4xl font-black ${
                        isAddDisabled ? "text-neutral-600" : "text-white"
                      }`}
                    >
                      {l.point ?? l.name}
                    </span>
                  </button>

                  <button
                    onClick={() => sub(l.k)}
                    disabled={isSubDisabled}
                    className="mt-6 w-14 h-10 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center text-neutral-400 active:bg-neutral-700 disabled:opacity-20 disabled:active:bg-neutral-800 transition-colors touch-manipulation"
                  >
                    <Minus size={22} strokeWidth={2.5} />
                  </button>

                  <div className="mt-3 text-sm font-bold text-neutral-500">
                    <span className={counts[l.k] > 0 ? "text-neutral-300" : ""}>
                      {counts[l.k]}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="p-4 pb-10 max-w-md mx-auto w-full mt-auto space-y-4">
          {!isManualMode && options.roundManagement && (
            <div className="flex gap-3">
              <button
                onClick={onPrevRound}
                disabled={currentRound === 1}
                className="w-16 flex items-center justify-center rounded-2xl bg-neutral-800 text-neutral-400 border border-neutral-600 active:bg-neutral-700 transition-colors shadow-lg disabled:opacity-30 disabled:active:bg-neutral-800"
                aria-label="prev"
              >
                <ArrowLeft size={24} />
              </button>
              <button
                onClick={onNextRound}
                className="flex-1 py-6 rounded-2xl bg-neutral-800 text-white font-black text-2xl tracking-widest border border-neutral-600 active:bg-neutral-700 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.05)]"
              >
                CHANGE
              </button>
            </div>
          )}

          <button
            onClick={onFinish}
            disabled={isFinishDisabled}
            className={`w-full py-5 rounded-2xl font-bold text-lg border transition-colors shadow-lg ${
              isFinishDisabled
                ? "bg-neutral-800/50 text-neutral-600 border-neutral-700 cursor-not-allowed"
                : "bg-neutral-800 text-neutral-300 border-neutral-700 active:bg-neutral-700"
            }`}
          >
            FINISH
          </button>
        </div>
      </div>
    </main>
  );
}

function ResultView({ mode, stats, onReplay, onHistory, onTop }) {
  return (
    <main className="flex-1 flex flex-col p-4 max-w-md mx-auto w-full animate-in slide-in-from-right-4 fade-in duration-300">
      <div className="bg-neutral-800 rounded-3xl p-6 shadow-xl border border-neutral-700 mt-4 mb-auto">
        <div className="text-center mb-10">
          <h3 className="text-neutral-400 text-sm font-medium tracking-widest mb-2">SCORE</h3>
          <div className="text-6xl md:text-7xl font-black text-amber-400 tracking-tighter drop-shadow-[0_0_15px_rgba(251,191,36,0.2)]">
            {stats.estimatedScore}
          </div>
        </div>

        <div className="space-y-8">
          <div className="flex justify-between items-end border-b border-neutral-700 pb-4">
            <span className="text-neutral-400 font-medium">
              {mode === "bull" ? "BULL RATE" : "HIT RATE"}
            </span>
            <div className="flex items-end">
              <span className="text-3xl font-bold text-white leading-none">
                {mode === "bull" ? stats.bullRate : stats.hitRate}
              </span>
              <span className="text-xl text-neutral-400 ml-1">%</span>
            </div>
          </div>

          {mode === "twenty" && (
            <div className="flex justify-between items-end border-b border-neutral-700 pb-4">
              <span className="text-neutral-400 font-medium">20T RATE</span>
              <div className="flex items-end">
                <span className="text-3xl font-bold text-white leading-none">
                  {((Number(stats.total20T || 0) / 24) * 100).toFixed(1)}
                </span>
                <span className="text-xl text-neutral-400 ml-1">%</span>
              </div>
            </div>
          )}

          {mode === "bull" && (
            <div className="space-y-3 pt-2 border-b border-neutral-700 pb-4">
              <div className="flex justify-between items-center">
                <span className="text-neutral-400 font-medium">BULL</span>
                <span className="text-white font-bold text-xl">{stats.totalBulls}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-400 font-medium">HAT</span>
                <span className="text-white font-bold text-xl">{stats.hatCount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-400 font-medium">TON</span>
                <span className="text-white font-bold text-xl">{stats.tonCount}</span>
              </div>
            </div>
          )}

          {mode === "bull" && (
            <div>
              <span className="text-neutral-400 font-medium block mb-4">RT</span>
              <div className="space-y-3">
                <div className="flex justify-between items-center bg-neutral-900/60 p-4 rounded-2xl">
                  <span className="text-blue-400 font-bold tracking-wider">LIVE</span>
                  <span className="text-2xl font-bold text-white">{stats.liveRt}</span>
                </div>
                <div className="flex justify-between items-center bg-neutral-900/60 p-4 rounded-2xl">
                  <span className="text-yellow-500 font-bold tracking-wider">PHOENIX</span>
                  <span className="text-2xl font-bold text-white">{stats.phoenixRt}</span>
                </div>
              </div>
              <p className="text-xs text-neutral-500 text-right mt-3">※RTはあくまでも目安です</p>
            </div>
          )}
        </div>
      </div>

      <div className="pb-6 mt-8 flex flex-col gap-3">
        <button
          onClick={onReplay}
          className="w-full py-5 rounded-2xl bg-amber-500 text-neutral-900 font-bold text-xl active:bg-amber-600 transition-colors shadow-[0_0_20px_rgba(245,158,11,0.3)]"
        >
          REPLAY
        </button>
        <button
          onClick={onHistory}
          className="w-full py-4 rounded-2xl bg-neutral-800 text-white font-bold text-lg active:bg-neutral-700 transition-colors border border-neutral-700 flex items-center justify-center gap-2"
        >
          <History size={20} />
          HISTORY
        </button>
        <button
          onClick={onTop}
          className="w-full py-4 rounded-2xl bg-neutral-800 text-white font-bold text-lg active:bg-neutral-700 transition-colors border border-neutral-700"
        >
          TOP
        </button>
      </div>
    </main>
  );
}

function HistoryView({ historyList, historyMode, setHistoryMode, onBack }) {
  const [level, setLevel] = useState("month");
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    setLevel("month");
    setSelectedMonth(null);
    setSelectedDate(null);
  }, [historyMode]);

  const handleLevelBack = () => {
    if (level === "detail") setLevel("date");
    else if (level === "date") setLevel("month");
  };

  const history = historyList[historyMode] || [];
  let renderList = [];

  if (level === "month") {
    const grouped = {};
    history.forEach((h) => {
      if (!grouped[h.month]) grouped[h.month] = [];
      grouped[h.month].push(h);
    });

    renderList = Object.entries(grouped)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([k, v]) => ({ key: k, items: v, label: formatMonthStr(k) }));
  } else if (level === "date") {
    const filtered = history.filter((h) => h.month === selectedMonth);
    const grouped = {};
    filtered.forEach((h) => {
      if (!grouped[h.date]) grouped[h.date] = [];
      grouped[h.date].push(h);
    });

    renderList = Object.entries(grouped)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([k, v]) => ({ key: k, items: v, label: formatDateStr(k) }));
  } else {
    renderList = history.filter((h) => h.date === selectedDate);
  }

  const getBullCount = (item) => Number(item?.totalBulls || 0);
  const getHatCount = (item) => Number(item?.hatCount ?? item?.hat ?? 0);
  const getHitRate = (item) => Number(item?.rate || 0);
  const get20TCount = (item) => Number(item?.twentyTCount || item?.total20T || item?.twenty || 0);
  

  return (
    <main className="flex-1 flex flex-col p-4 max-w-md mx-auto w-full animate-in slide-in-from-bottom-4 fade-in duration-300">
      <div className="flex bg-neutral-900 border border-neutral-700 rounded-xl p-1 mb-4">
        <button
          onClick={() => setHistoryMode("bull")}
          className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-colors ${
            historyMode === "bull"
              ? "bg-amber-500 text-neutral-900 shadow-sm"
              : "text-neutral-400 hover:text-white"
          }`}
        >
          BULL
        </button>
        <button
          onClick={() => setHistoryMode("twenty")}
          className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-colors ${
            historyMode === "twenty"
              ? "bg-indigo-500 text-white shadow-sm"
              : "text-neutral-400 hover:text-white"
          }`}
        >
          20
        </button>
      </div>

      {level !== "month" && (
        <button
          onClick={handleLevelBack}
          className="flex items-center gap-2 text-neutral-400 mb-2 p-2 active:text-white transition-colors self-start"
        >
          <ArrowLeft size={18} />
          <span className="text-sm font-bold">
            {level === "detail"
              ? formatDateStr(selectedDate)
              : formatMonthStr(selectedMonth)}
          </span>
        </button>
      )}

      <div className="bg-neutral-800 rounded-3xl border border-neutral-700 overflow-hidden flex-1 flex flex-col max-h-[60vh] mb-4 shadow-xl">
        <div className="overflow-y-auto p-2">
          {history.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center mt-10">
              <History size={48} className="text-neutral-600 mb-4" />
              <p className="text-neutral-400 font-medium">まだ記録がありません</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {level === "month" &&
                renderList.map((item) => {
                  const v = item.items;
                  const avgScore = Math.round(
                    v.reduce((s, x) => s + Number(x.score || 0), 0) / v.length
                  );

                  if (historyMode === "bull") {
                    const totalBull = v.reduce((s, x) => s + getBullCount(x), 0);
                    const totalHat = v.reduce((s, x) => s + getHatCount(x), 0);
                    const avgBullRate = ((totalBull / (24 * v.length)) * 100).toFixed(1);
                    return (
                      <li
                        key={item.key}
                        className="bg-neutral-900/50 p-4 rounded-xl flex flex-col gap-2 cursor-pointer active:bg-neutral-800 transition-colors"
                        onClick={() => {
                          setSelectedMonth(item.key);
                          setLevel("date");
                        }}
                      >
                        <div className="flex justify-between items-center border-b border-neutral-800 pb-2">
                          <span className="text-white font-bold">{item.label}</span>
                          <div className="flex items-center gap-1 text-neutral-400 text-sm">
                            <span>{v.length}G</span>
                            <ChevronRight size={16} className="opacity-70" />
                          </div>
                        </div>

                        <div className="flex justify-between items-center pt-1">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">AVG SCORE</span>
                          <span className="text-amber-400 font-bold text-xl">{avgScore}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">TOTAL BULL</span>
                          <span className="text-white font-bold text-sm">{totalBull}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">TOTAL HAT</span>
                          <span className="text-white font-bold text-sm">{totalHat}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">AVG BULL RATE</span>
                          <span className="text-white font-bold text-sm">{avgBullRate}%</span>
                        </div>
                      </li>
                    );
                  }

                  const avgHitRate = (v.reduce((s, x) => s + Number(x.hitRate || 0), 0) / v.length).toFixed(1);
                  const total20T = v.reduce((s, x) => s + get20TCount(x), 0);
                  const avg20TRate = ((total20T / (24 * v.length)) * 100).toFixed(1);

                  return (
                    <li
                      key={item.key}
                      className="bg-neutral-900/50 p-4 rounded-xl flex flex-col gap-2 cursor-pointer active:bg-neutral-800 transition-colors"
                      onClick={() => {
                        setSelectedMonth(item.key);
                        setLevel("date");
                      }}
                    >
                      <div className="flex justify-between items-center border-b border-neutral-800 pb-2">
                        <span className="text-white font-bold">{item.label}</span>
                        <div className="flex items-center gap-1 text-neutral-400 text-sm">
                          <span>{v.length}G</span>
                          <ChevronRight size={16} className="opacity-70" />
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-1">
                        <span className="text-neutral-500 text-xs font-bold tracking-widest">AVG SCORE</span>
                        <span className="text-amber-400 font-bold text-xl">{avgScore}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-neutral-500 text-xs font-bold tracking-widest">AVG HIT RATE</span>
                        <span className="text-white font-bold text-sm">{avgHitRate}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-neutral-500 text-xs font-bold tracking-widest">TOTAL 20T</span>
                        <span className="text-white font-bold text-sm">{total20T}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-neutral-500 text-xs font-bold tracking-widest">AVG 20T</span>
                        <span className="text-white font-bold text-sm">{avg20TRate}%</span>
                      </div>
                    </li>
                  );
                })}

              {level === "date" &&
                renderList.map((item) => {
                  const games = item.items;
                  const avgScore = Math.round(
                    games.reduce((s, g) => s + Number(g.score || 0), 0) / games.length
                  );

                  if (historyMode === "bull") {
                    const totalBull = games.reduce((s, g) => s + getBullCount(g), 0);
                    const totalHat = games.reduce((s, g) => s + getHatCount(g), 0);
                    const avgBullRate = ((totalBull / (24 * games.length)) * 100).toFixed(1);

                    return (
                      <li
                        key={item.key}
                        className="bg-neutral-900/50 p-4 rounded-xl flex flex-col gap-2 cursor-pointer active:bg-neutral-800 transition-colors"
                        onClick={() => {
                          setSelectedDate(item.key);
                          setLevel("detail");
                        }}
                      >
                        <div className="flex justify-between items-center border-b border-neutral-800 pb-2">
                          <span className="text-white font-bold">{item.label}</span>
                          <div className="flex items-center gap-1 text-neutral-400 text-sm">
                            <span>{games.length}G</span>
                            <ChevronRight size={16} className="opacity-70" />
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">AVG SCORE</span>
                          <span className="text-amber-400 font-bold text-xl">{avgScore}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">TOTAL BULL</span>
                          <span className="text-white font-bold text-sm">{totalBull}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">TOTAL HAT</span>
                          <span className="text-white font-bold text-sm">{totalHat}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">AVG BULL RATE</span>
                          <span className="text-white font-bold text-sm">{avgBullRate}%</span>
                        </div>
                      </li>
                    );
                  }

                  const avgHitRate = (games.reduce((s, x) => s + Number(x.hitRate || 0), 0) / games.length).toFixed(1);
                  const total20T = games.reduce((s, g) => s + get20TCount(g), 0);
                  const avg20TRate = ((total20T / (24 * games.length)) * 100).toFixed(1);

                  return (
                    <li
                      key={item.key}
                      className="bg-neutral-900/50 p-4 rounded-xl flex flex-col gap-2 cursor-pointer active:bg-neutral-800 transition-colors"
                      onClick={() => {
                        setSelectedDate(item.key);
                        setLevel("detail");
                      }}
                    >
                      <div className="flex justify-between items-center border-b border-neutral-800 pb-2">
                        <span className="text-white font-bold">{item.label}</span>
                        <div className="flex items-center gap-1 text-neutral-400 text-sm">
                          <span>{games.length}G</span>
                          <ChevronRight size={16} className="opacity-70" />
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-neutral-500 text-xs font-bold tracking-widest">AVG SCORE</span>
                        <span className="text-amber-400 font-bold text-xl">{avgScore}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-neutral-500 text-xs font-bold tracking-widest">AVG HIT RATE</span>
                        <span className="text-white font-bold text-sm">{avgHitRate}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-neutral-500 text-xs font-bold tracking-widest">TOTAL 20T</span>
                        <span className="text-white font-bold text-sm">{total20T}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-neutral-500 text-xs font-bold tracking-widest">AVG 20T RATE</span>
                        <span className="text-white font-bold text-sm">{avg20TRate}%</span>
                      </div>
                    </li>
                  );
                })}

              {level === "detail" &&
                renderList.map((game) => (
                  <li
                    key={game.id}
                    className="bg-neutral-900/50 p-4 rounded-xl flex flex-col gap-2"
                  >
                    {historyMode === "bull" ? (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">SCORE</span>
                          <span className="text-white font-bold text-sm">{game.score}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">BULL</span>
                          <span className="text-white font-bold text-sm">{getBullCount(game)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">HAT</span>
                          <span className="text-white font-bold text-sm">{getHatCount(game)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">BULL RATE</span>
                          <span className="text-white font-bold text-sm">
                            {((getBullCount(game) / 24) * 100).toFixed(1)}%
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">SCORE</span>
                          <span className="text-white font-bold text-sm">{game.score}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">
                            HIT RATE
                          </span>
                          <span className="text-white font-bold text-sm">
                            {Number(game.hitRate || 0)}%
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">20T</span>
                          <span className="text-white font-bold text-sm">{get20TCount(game)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500 text-xs font-bold tracking-widest">20T RATE</span>
                          <span className="text-white font-bold text-sm">{((get20TCount(game) / 24) * 100).toFixed(1)}%</span>
                        </div>
                      </>
                    )}
                  </li>
                ))}
            </ul>
          )}
        </div>
      </div>

      <div className="pb-6 mt-auto">
        <button
          onClick={onBack}
          className="w-full py-4 rounded-2xl bg-neutral-800 text-white font-bold text-lg active:bg-neutral-700 transition-colors border border-neutral-700 shadow-lg"
        >
          TOP
        </button>
      </div>
    </main>
  );
}

function OptionView({ options, setOptions, onResetData, onBack }) {
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const toggleRoundManagement = () => {
    setOptions((prev) => ({ ...prev, roundManagement: !prev.roundManagement }));
  };

  return (
    <main className="flex-1 flex flex-col p-4 max-w-md mx-auto w-full animate-in slide-in-from-right-4 fade-in duration-300">
      <div className="flex-1 mt-4 space-y-8">
        <div>
          <h2 className="text-xl font-bold text-white mb-4 border-b border-neutral-700 pb-2">
            SETTING
          </h2>

          <div
            className="bg-neutral-800 rounded-2xl p-5 flex items-center justify-between border border-neutral-700 cursor-pointer active:bg-neutral-700/50 transition-colors"
            onClick={toggleRoundManagement}
          >
            <div>
              <div className="text-white font-bold text-lg">ROUND管理</div>
              <div className="text-neutral-400 text-xs mt-1 leading-relaxed">
                CHANGEでラウンドを進めるモード
              </div>
            </div>

            <button
              className={`w-14 h-8 rounded-full relative transition-colors duration-300 focus:outline-none shrink-0 ml-4 ${
                options.roundManagement ? "bg-amber-500" : "bg-neutral-600"
              }`}
              type="button"
              aria-label="round management toggle"
            >
              <div
                className={`w-6 h-6 bg-white rounded-full absolute top-1 transition-transform duration-300 shadow-md ${
                  options.roundManagement ? "translate-x-7" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-4 border-b border-neutral-700 pb-2">
            DATA
          </h2>

          <button
            onClick={() => setIsResetModalOpen(true)}
            className="w-full py-4 rounded-2xl bg-neutral-800 text-red-400 font-bold text-base active:bg-neutral-700 transition-colors border border-neutral-700 shadow-sm"
          >
            データをリセット
          </button>
        </div>
      </div>

      <div className="pb-6 mt-auto">
        <p className="text-[11px] text-neutral-500 text-center mb-4 leading-relaxed px-2">
          ※このアプリのデータは端末内に保存されます。<br />
          アプリ削除・機種変更時はデータが失われる可能性があります。
        </p>

        <button
          onClick={onBack}
          className="w-full py-4 rounded-2xl bg-neutral-800 text-white font-bold text-lg active:bg-neutral-700 transition-colors border border-neutral-700 shadow-lg"
        >
          TOP
        </button>
      </div>

      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-neutral-800 p-6 rounded-3xl w-full max-w-xs border border-neutral-700 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold mb-4 text-center text-red-400">
              データ削除
            </h3>

            <p className="text-neutral-300 text-sm mb-6 text-center leading-relaxed">
              すべての履歴データを削除します。<br />
              よろしいですか？
            </p>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  onResetData();
                  setIsResetModalOpen(false);
                }}
                className="w-full py-3.5 rounded-xl bg-red-500 text-white font-bold active:bg-red-600 transition-colors"
              >
                削除する
              </button>

              <button
                onClick={() => setIsResetModalOpen(false)}
                className="w-full py-3.5 rounded-xl bg-transparent border border-neutral-600 text-neutral-300 font-bold active:bg-neutral-800 transition-colors"
              >
                キャンセル
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}