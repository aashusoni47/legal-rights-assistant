import React, { useEffect, useState } from 'react';
import { Globe, HelpCircle, CheckCircle2, XCircle } from 'lucide-react';
import { apiRequest } from '../utils/api';

const LANG_LABELS = {
  en: 'English',
  hi: 'हिन्दी (Hindi)',
  ta: 'தமிழ் (Tamil)',
};

export default function RightsCardsPage() {
  const [lang, setLang] = useState('en');
  const [cards, setCards] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiRequest(`/legal/rights?lang=${lang}`)
      .then((data) => setCards(data.cards || []))
      .finally(() => setLoading(false));
  }, [lang]);

  function selectAnswer(cardId, optionIndex) {
    setAnswers((prev) => ({ ...prev, [cardId]: optionIndex }));
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#132238]">Know Your Rights Cards &amp; Quizzes</h1>
          <p className="text-sm text-slate-600 mt-1">
            Pocket-sized multilingual guides on arrest safeguards, traffic stops, workplace rules, and cyber safety.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#F8F6F1] p-1.5 rounded-xl border border-slate-200">
          <Globe className="h-4 w-4 text-[#C26D1F] ml-1.5" />
          {Object.entries(LANG_LABELS).map(([code, label]) => (
            <button
              key={code}
              onClick={() => setLang(code)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                lang === code
                  ? 'bg-[#132238] text-white'
                  : 'text-slate-600 hover:text-[#132238]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-sm text-slate-500">Loading multilingual cards...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {cards.map((card) => {
            const picked = answers[card.id];
            const answered = picked !== undefined;
            const isCorrect = picked === card.quiz.correctIndex;

            return (
              <div
                key={card.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                      {card.badge}
                    </span>
                    <span className="text-xs font-medium text-slate-500">{card.topic}</span>
                  </div>

                  <h2 className="font-serif text-2xl text-[#132238]">{card.content.title}</h2>
                  <p className="text-xs text-slate-600">{card.content.summary}</p>

                  <ul className="space-y-2 pt-1">
                    {card.content.points.map((pt, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 rounded-xl bg-[#F8F6F1] px-3 py-2 text-xs text-slate-800 leading-relaxed"
                      >
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#132238] text-[10px] font-bold text-white">
                          {i + 1}
                        </span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Quick Quiz */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#132238]">
                    <HelpCircle className="h-4 w-4 text-[#C26D1F] shrink-0" />
                    <span>Quick Check: {card.quiz.question}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {card.quiz.options.map((opt, idx) => {
                      let btnStyle = 'border-slate-200 bg-white text-slate-700 hover:border-[#132238]';
                      if (answered) {
                        if (idx === card.quiz.correctIndex) {
                          btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                        } else if (idx === picked) {
                          btnStyle = 'border-red-400 bg-red-50 text-red-900';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          onClick={() => selectAnswer(card.id, idx)}
                          className={`rounded-lg border px-3 py-2 text-left text-xs transition cursor-pointer ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <div
                      className={`flex items-start gap-2 rounded-lg p-2.5 text-xs ${
                        isCorrect
                          ? 'bg-emerald-100/70 text-emerald-900'
                          : 'bg-amber-100/70 text-amber-950'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <span>{card.quiz.explanation}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
