import React, { useEffect, useState } from 'react';
import { Search, Gavel, CheckCircle2, BookOpen } from 'lucide-react';
import { apiRequest } from '../utils/api';
import DisclaimerBanner from '../components/DisclaimerBanner';

export default function CasesPage() {
  const [cases, setCases] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCases();
  }, [selectedCategory]);

  async function fetchCases(customQuery) {
    setLoading(true);
    try {
      const qVal = customQuery !== undefined ? customQuery : query;
      const params = new URLSearchParams({
        category: selectedCategory,
        q: qVal,
      });
      const data = await apiRequest(`/legal/cases?${params.toString()}`);
      setCases(data.cases || []);
      if (data.categories) setCategories(data.categories);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-[#132238]">Case Outcome Insights</h1>
            <p className="text-sm text-slate-600 mt-1">
              See how landmark Supreme Court &amp; High Court judgments turned out and what they mean for ordinary citizens.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchCases();
            }}
            className="flex items-center gap-2 w-full sm:w-auto"
          >
            <div className="relative flex-1 sm:w-64">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search arrest, FIR, consumer, privacy..."
                className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs focus:border-[#132238] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#132238] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e3556] cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#132238] text-white'
                  : 'bg-[#F8F6F1] text-slate-700 border border-slate-200 hover:border-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-sm text-slate-500">Loading landmark judgments...</div>
      ) : cases.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No matching landmark judgments found. Try clearing your search filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {cases.map((c) => (
            <article
              key={c.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                    {c.category}
                  </span>
                  <span className="text-xs font-mono text-slate-500">{c.citation}</span>
                </div>

                <h2 className="font-serif text-2xl text-[#132238] leading-snug flex items-start gap-2">
                  <Gavel className="h-5 w-5 text-[#C26D1F] shrink-0 mt-1" />
                  <span>{c.caseName} ({c.year})</span>
                </h2>

                <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-900">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                  {c.outcome}
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">{c.summary}</p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-slate-100">
                <div className="rounded-xl bg-[#F8F6F1] p-3 text-xs">
                  <span className="font-semibold text-[#132238]">What This Means For You: </span>
                  <span className="text-slate-700">{c.citizenTakeaway}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                  <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                  {c.keySections?.map((sec) => (
                    <span
                      key={sec}
                      className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700"
                    >
                      {sec}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <DisclaimerBanner compact />
    </div>
  );
}
