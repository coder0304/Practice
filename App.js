import React, { useState, useEffect, useMemo } from "react";

/*
FinLit Quest — Prototype (single-file React app)
Features showcased:
- Social feed of micro-challenges
- Story-driven "Play Your Life" module player
- Mini-quiz and challenge engine
- Skill-tree style progression and badges
- Simple personalization (mocked AI) that adapts next module
- Persistent state via localStorage

How to use:
- Paste this file into a Create React App / Vite React project as App.jsx or a component.
- Tailwind CSS assumed for styling (you can replace with plain CSS if not using Tailwind).
- No backend required — this is a client-side prototype to help you iterate quickly.
*/

// ---------- Mock data ----------
const MOCK_USERS = {
    local: { name: "You", points: 120, level: 2, badges: ["Starter Saver"] },
};

const MODULES = [
    {
        id: "story-1",
        type: "story",
        title: "Level 1 — The Phone Dilemma",
        desc: "You just received ₹8,000. Do you buy a new phone or save/invest?",
        difficulty: 1,
        choices: [
            { id: "buy", text: "Buy the phone (Spend ₹8000)", effect: { points: -10 } },
            { id: "save", text: "Save ₹4000, spend ₹4000", effect: { points: 20 } },
            { id: "invest", text: "Invest ₹8000 in 'GreenStock'", effect: { points: 35 } },
        ],
    },
    {
        id: "quest-1",
        type: "challenge",
        title: "Budget Ninja (Quick)",
        desc: "Allocate a weekly pocket money of ₹1000 for needs, wants, and save at least 20%.",
        difficulty: 1,
    },
    {
        id: "invest-1",
        type: "mini",
        title: "Compound Spark",
        desc: "A tiny interactive about how compound interest grows money over time.",
        difficulty: 2,
    },
    {
        id: "story-2",
        type: "story",
        title: "Level 2 — The College Fund",
        desc: "You must plan a monthly saving plan to reach a college fund goal.",
        difficulty: 2,
        choices: [
            { id: "safe", text: "Bank FD", effect: { points: 15 } },
            { id: "risky", text: "High-risk mutual fund", effect: { points: 40 } },
            { id: "side", text: "Start a side hustle", effect: { points: 30 } },
        ],
    },
];

const FEED = [
    { id: 1, text: "Challenge: Save ₹200 this week — show proof to earn +30 points", author: "FinLab" },
    { id: 2, text: "Tip: Use 50/30/20 rule for easy budgets", author: "CoachRia" },
    { id: 3, text: "Debate: Teens should invest in stocks? Vote now!", author: "MoneyTalks" },
];

// ---------- Helpers ----------
const saveToLocal = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const loadFromLocal = (k, fallback) => {
    try {
        const raw = localStorage.getItem(k);
        return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
        return fallback;
    }
};

// Mock "AI" personalization — returns next recommended module id based on user performance
function recommendModule(userProgress, modules) {
    // simple heuristic: if user has low points -> beginner module; else higher difficulty
    const pts = userProgress.points || 0;
    const available = modules.filter((m) => !userProgress.completed?.includes(m.id));
    if (available.length === 0) return null;
    if (pts < 50) return available.find((m) => m.difficulty === 1) || available[0];
    if (pts < 150) return available.find((m) => m.difficulty <= 2) || available[0];
    return available[0];
}

// ---------- Small UI building blocks ----------
function IconFire() {
    return <span className="text-orange-500">🔥</span>;
}

function Badge({ text }) {
    return (
        <span className="inline-block bg-yellow-200 text-yellow-900 px-2 py-1 rounded-full text-xs mr-2">{text}</span>
    );
}

// ---------- App ----------
export default function App() {
    const [user, setUser] = useState(() => loadFromLocal("fin_user", MOCK_USERS.local));
    const [progress, setProgress] = useState(() => loadFromLocal("fin_progress", { points: user.points || 0, completed: [] }));
    const [selectedModule, setSelectedModule] = useState(null);
    const [view, setView] = useState("home"); // home | module | feed | profile
    const [feed, setFeed] = useState(FEED);

    useEffect(() => saveToLocal("fin_user", user), [user]);
    useEffect(() => saveToLocal("fin_progress", progress), [progress]);

    // compute recommendation
    const recommended = useMemo(() => recommendModule(progress, MODULES), [progress]);

    // Actions
    const completeModule = (moduleId, earnedPoints) => {
        const already = progress.completed || [];
        if (!already.includes(moduleId)) {
            const updated = { ...progress, completed: [...already, moduleId], points: (progress.points || 0) + earnedPoints };
            setProgress(updated);
            setUser((u) => ({ ...u, points: (u.points || 0) + earnedPoints }));
        }
    };

    const handleChoice = (module, choice) => {
        // apply effects
        const pts = choice.effect?.points || 0;
        completeModule(module.id, pts);
        alert(`You chose: ${choice.text} — you ${pts >= 0 ? "earned" : "lost"} ${Math.abs(pts)} points.`);
        setView("home");
    };

    // Social actions (mock)
    const postChallenge = (text) => {
        const item = { id: Date.now(), text, author: user.name };
        setFeed((f) => [item, ...f]);
    };

    // Simple share (copy to clipboard)
    const shareAchievement = (msg) => {
        navigator.clipboard?.writeText(msg);
        alert("Copied share text to clipboard — paste it anywhere!");
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-sky-50 to-indigo-50 p-6 font-sans">
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="p-5 border-b flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-indigo-500 text-white flex items-center justify-center text-lg font-bold">{user.name?.[0]}</div>
                        <div>
                            <div className="text-sm text-gray-500">Welcome back,</div>
                            <div className="text-lg font-bold">{user.name}</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <div className="text-xs text-gray-400">Points</div>
                            <div className="font-semibold">{progress.points || 0} pts</div>
                        </div>
                        <button
                            onClick={() => setView("profile")}
                            className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm"
                        >
                            Profile
                        </button>
                    </div>
                </div>

                <div className="p-5 grid grid-cols-3 gap-4">
                    {/* Left: feed */}
                    <div className="col-span-3 lg:col-span-1">
                        <div className="bg-gradient-to-br from-white to-slate-50 p-4 rounded-lg">
                            <h3 className="font-bold mb-2">🔥 Hot Feed</h3>
                            <div className="space-y-3 max-h-72 overflow-auto">
                                {feed.map((f) => (
                                    <div key={f.id} className="p-3 bg-white rounded shadow-sm">
                                        <div className="text-sm text-gray-600">{f.author}</div>
                                        <div className="text-sm">{f.text}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-4">
                                <MiniPost onPost={postChallenge} />
                            </div>
                        </div>

                        <div className="mt-4 p-3 bg-white rounded-lg shadow">
                            <h4 className="font-semibold mb-2">Recommendation</h4>
                            {recommended ? (
                                <div>
                                    <div className="text-sm font-bold">{recommended.title}</div>
                                    <div className="text-xs text-gray-500">{recommended.desc}</div>
                                    <div className="mt-3 flex gap-2">
                                        <button
                                            onClick={() => { setSelectedModule(recommended); setView("module"); }}
                                            className="px-3 py-2 rounded bg-green-500 text-white text-sm"
                                        >
                                            Start
                                        </button>
                                        <button onClick={() => setView("feed")} className="px-3 py-2 rounded border text-sm">View Feed</button>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-sm text-gray-500">You're done! Explore the feed or profile.</div>
                            )}
                        </div>
                    </div>

                    {/* Center: modules */}
                    <div className="col-span-3 lg:col-span-2">
                        {view === "home" && (
                            <div className="p-4 bg-white rounded-lg shadow">
                                <h2 className="font-bold text-xl">Modules</h2>
                                <p className="text-sm text-gray-500">Pick a module, play your life, or complete quick quests.</p>
                                <div className="mt-4 grid gap-4">
                                    {MODULES.map((m) => (
                                        <div key={m.id} className="p-4 border rounded-lg flex items-center justify-between">
                                            <div>
                                                <div className="font-semibold">{m.title} {m.type === 'story' && <span className="ml-2 text-xs text-orange-500">Story</span>}</div>
                                                <div className="text-sm text-gray-500">{m.desc}</div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => { setSelectedModule(m); setView('module'); }} className="px-3 py-2 bg-indigo-600 text-white rounded">Play</button>
                                                <button onClick={() => completeModule(m.id, 5)} className="px-3 py-2 border rounded">Quick +5</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-6 p-3 bg-sky-50 rounded">
                                    <div className="font-semibold">Skill Tree</div>
                                    <div className="mt-2 text-sm text-gray-600">Choose a branch: <span className="font-medium">Saving</span> • Investing • Entrepreneurship</div>
                                    <div className="mt-3 flex gap-2">
                                        <button className="px-3 py-2 bg-yellow-400 rounded">Saving</button>
                                        <button className="px-3 py-2 bg-emerald-400 rounded">Investing</button>
                                        <button className="px-3 py-2 bg-pink-400 rounded">Entrepreneur</button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {view === "module" && selectedModule && (
                            <ModulePlayer module={selectedModule} onChoice={handleChoice} onComplete={completeModule} onBack={() => setView('home')} />
                        )}

                        {view === 'feed' && (
                            <div className="p-4 bg-white rounded-lg shadow">
                                <h3 className="font-bold">Feed — Challenges & Discussions</h3>
                                <div className="mt-3 space-y-3">
                                    {feed.map((f) => (
                                        <div key={f.id} className="p-3 border rounded flex justify-between">
                                            <div>
                                                <div className="text-sm font-semibold">{f.author}</div>
                                                <div className="text-sm text-gray-600">{f.text}</div>
                                            </div>
                                            <div className="flex flex-col items-end gap-2">
                                                <button className="px-2 py-1 text-sm rounded bg-indigo-600 text-white" onClick={() => { alert('You joined the challenge!'); completeModule('joined-' + f.id, 10); }}>Join</button>
                                                <button className="px-2 py-1 text-sm border rounded" onClick={() => shareAchievement(`I just joined a FinLit challenge: ${f.text}`)}>Share</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {view === 'profile' && (
                            <div className="p-4 bg-white rounded-lg shadow">
                                <h3 className="font-bold">Profile</h3>
                                <div className="mt-3 flex items-center gap-4">
                                    <div className="w-20 h-20 rounded-full bg-indigo-500 text-white flex items-center justify-center text-xl font-bold">{user.name?.[0]}</div>
                                    <div>
                                        <div className="font-semibold">{user.name}</div>
                                        <div className="text-sm text-gray-600">Level {user.level} • {progress.points} pts</div>
                                        <div className="mt-2">{user.badges?.map((b) => <Badge key={b} text={b} />)}</div>
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <h4 className="font-semibold">Completed Modules</h4>
                                    <div className="mt-2 text-sm text-gray-600">{(progress.completed || []).length} modules completed</div>
                                    <div className="mt-3 space-y-2">
                                        {(progress.completed || []).map((c) => (
                                            <div key={c} className="p-2 border rounded text-sm bg-slate-50">{c}</div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                </div>

                <div className="p-4 border-t text-center text-sm text-gray-500">Prototype • Build by a teen for teens • Use as mockup or for hackathon</div>
            </div>
        </div>
    );
}

// ---------- Components ----------
function MiniPost({ onPost }) {
    const [text, setText] = useState("");
    return (
        <div>
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Post a quick challenge..." className="w-full p-2 border rounded h-20" />
            <div className="flex justify-end mt-2">
                <button
                    onClick={() => { if (!text.trim()) return alert('Write something first'); onPost(text); setText(''); }}
                    className="px-3 py-2 bg-indigo-600 text-white rounded"
                >
                    Post
                </button>
            </div>
        </div>
    );
}

function ModulePlayer({ module, onChoice, onComplete, onBack }) {
    // different render per module type
    if (module.type === "story") return <StoryModule module={module} onChoice={onChoice} onBack={onBack} />;
    if (module.type === "challenge") return <ChallengeModule module={module} onComplete={onComplete} onBack={onBack} />;
    return <MiniModule module={module} onComplete={onComplete} onBack={onBack} />;
}

function StoryModule({ module, onChoice, onBack }) {
    return (
        <div className="p-4 bg-white rounded-lg shadow">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-lg">{module.title}</h3>
                    <div className="text-sm text-gray-600">{module.desc}</div>
                </div>
                <div>
                    <button onClick={onBack} className="px-2 py-1 border rounded">Back</button>
                </div>
            </div>

            <div className="mt-4 grid gap-3">
                {module.choices.map((c) => (
                    <div key={c.id} className="p-3 border rounded flex justify-between items-center">
                        <div>
                            <div className="font-semibold">{c.text}</div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => onChoice(module, c)} className="px-3 py-2 rounded bg-green-500 text-white">Choose</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ChallengeModule({ module, onComplete, onBack }) {
    const [allocated, setAllocated] = useState({ needs: 0, wants: 0, save: 0 });
    const total = 1000;
    const sum = Number(allocated.needs) + Number(allocated.wants) + Number(allocated.save);

    return (
        <div className="p-4 bg-white rounded-lg shadow">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-lg">{module.title}</h3>
                    <div className="text-sm text-gray-600">{module.desc}</div>
                </div>
                <div>
                    <button onClick={onBack} className="px-2 py-1 border rounded">Back</button>
                </div>
            </div>

            <div className="mt-4 space-y-3">
                <div className="text-sm">Allocate ₹{total} across Needs / Wants / Save</div>
                <div className="grid grid-cols-3 gap-2">
                    <input className="p-2 border rounded" type="number" value={allocated.needs} onChange={(e) => setAllocated((s) => ({ ...s, needs: e.target.value }))} placeholder="Needs" />
                    <input className="p-2 border rounded" type="number" value={allocated.wants} onChange={(e) => setAllocated((s) => ({ ...s, wants: e.target.value }))} placeholder="Wants" />
                    <input className="p-2 border rounded" type="number" value={allocated.save} onChange={(e) => setAllocated((s) => ({ ...s, save: e.target.value }))} placeholder="Save" />
                </div>
                <div className="text-sm text-gray-600">Allocated: {sum} / {total}</div>
                <div className="flex gap-2">
                    <button disabled={sum !== total} onClick={() => { if (sum === total) { const saved = Math.round((allocated.save / total) * 100); const points = saved >= 20 ? 25 : 5; onComplete(module.id, points); alert(`You saved ${allocated.save} — earned ${points} points!`); } }} className="px-3 py-2 rounded bg-green-500 text-white">Submit</button>
                    <button onClick={onBack} className="px-3 py-2 border rounded">Cancel</button>
                </div>
            </div>
        </div>
    );
}

function MiniModule({ module, onComplete, onBack }) {
    // very small interactive: compound interest calculator
    const [principal, setPrincipal] = useState(1000);
    const [rate, setRate] = useState(8);
    const [years, setYears] = useState(3);

    const result = useMemo(() => {
        const r = rate / 100;
        return Math.round(principal * Math.pow(1 + r, years));
    }, [principal, rate, years]);

    return (
        <div className="p-4 bg-white rounded-lg shadow">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-lg">{module.title}</h3>
                    <div className="text-sm text-gray-600">{module.desc}</div>
                </div>
                <div>
                    <button onClick={onBack} className="px-2 py-1 border rounded">Back</button>
                </div>
            </div>

            <div className="mt-4 grid gap-2">
                <div className="flex gap-2 items-center">
                    <label className="text-sm">Principal</label>
                    <input type="number" value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} className="p-2 border rounded w-40" />
                </div>
                <div className="flex gap-2 items-center">
                    <label className="text-sm">Rate % (annual)</label>
                    <input type="number" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="p-2 border rounded w-28" />
                </div>
                <div className="flex gap-2 items-center">
                    <label className="text-sm">Years</label>
                    <input type="number" value={years} onChange={(e) => setYears(Number(e.target.value))} className="p-2 border rounded w-20" />
                </div>

                <div className="mt-2 text-sm">Future Value: <span className="font-semibold">₹{result}</span></div>
                <div className="flex gap-2 mt-3">
                    <button onClick={() => { onComplete(module.id, 15); alert('Nice! You earned 15 pts for trying compound interest.'); }} className="px-3 py-2 bg-indigo-600 text-white rounded">Claim +15</button>
                    <button onClick={onBack} className="px-3 py-2 border rounded">Back</button>
                </div>
            </div>
        </div>
    );
}
