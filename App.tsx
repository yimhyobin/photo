
import React, { useState } from 'react';
import { transformToStartupProfessional } from './services/geminiService';

interface AppState {
  original: string | null;
  result: string | null;
  loading: boolean;
  error: string | null;
}

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    original: null,
    result: null,
    loading: false,
    error: null,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setState({
          original: reader.result as string,
          result: null,
          loading: false,
          error: null
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTransform = async () => {
    if (!state.original) return;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const resultUrl = await transformToStartupProfessional(state.original);
      setState(prev => ({
        ...prev,
        result: resultUrl,
        loading: false,
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: '이미지 변환 중 오류가 발생했습니다. 다시 시도해 주세요.',
      }));
    }
  };

  const downloadResult = () => {
    if (state.result) {
      const link = document.createElement('a');
      link.href = state.result;
      link.download = 'startup-profile.png';
      link.click();
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-indigo-100">
      {/* Top Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 h-16 flex items-center justify-between">
        <div className="text-xl font-black tracking-tighter hover:opacity-70 transition-opacity cursor-pointer">
          PRO-STUDIO
        </div>
        <div className="flex gap-4">
          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200"></div>
        </div>
      </nav>

      <main className="max-w-md mx-auto py-8 px-4 flex flex-col items-center">
        {/* Intro Section */}
        <div className="text-center mb-8 w-full">
          <h1 className="text-2xl font-bold tracking-tight mb-2">스타트업 프로필 변환</h1>
          <p className="text-sm text-slate-500">당신의 일상을 세련된 비즈니스 룩으로</p>
        </div>

        {/* Upload Card */}
        <div className="w-full bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200 overflow-hidden mb-8 transition-all hover:shadow-indigo-100/50">
          <div className="aspect-[4/5] relative bg-slate-50 flex flex-col items-center justify-center group">
            {state.original ? (
              <img src={state.original} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center text-slate-400">
                <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <span className="text-sm font-medium">사진 올리기</span>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer z-10"
            />
          </div>
          
          <div className="p-6">
            <button
              onClick={handleTransform}
              disabled={!state.original || state.loading}
              className={`w-full py-4 rounded-2xl font-bold text-base transition-all transform active:scale-95 ${
                !state.original || state.loading
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200'
              }`}
            >
              {state.loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>AI 보정 중...</span>
                </div>
              ) : (
                '지금 변환하기'
              )}
            </button>
            {state.error && <p className="mt-3 text-center text-red-500 text-xs font-medium">{state.error}</p>}
          </div>
        </div>

        {/* Result Card (Visible only when result exists) */}
        {state.result && (
          <div className="w-full bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-indigo-100 overflow-hidden mb-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500"></div>
              <span className="text-sm font-bold">AI Result</span>
            </div>
            <div className="aspect-[4/5] relative">
              <img src={state.result} alt="AI Result" className="w-full h-full object-cover" />
            </div>
            <div className="p-6">
              <button
                onClick={downloadResult}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-base hover:bg-black transition-all flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                이미지 저장하기
              </button>
            </div>
          </div>
        )}

        {/* Tips Section */}
        {!state.result && !state.loading && (
          <div className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">AI 변환 가이드</h3>
            <ul className="text-xs text-slate-500 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-indigo-500">•</span>
                정면을 응시하고 얼굴에 그림자가 적은 사진이 좋습니다.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500">•</span>
                배경과 옷을 AI가 분석하여 가장 어울리는 비즈니스 룩으로 변환합니다.
              </li>
            </ul>
          </div>
        )}
      </main>

      {/* Mobile-like Navigation Bar Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-slate-100 h-20 flex items-center justify-around px-8 max-w-md mx-auto z-50">
        <button className="text-indigo-600">
          <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L2 12h3v8h6v-6h2v6h6v-8h3L12 2z" />
          </svg>
        </button>
        <button className="text-slate-300 hover:text-slate-500 transition-colors">
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
        <button className="text-slate-300 hover:text-slate-500 transition-colors">
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </button>
      </div>
      <div className="h-24"></div> {/* Bottom Spacing for Nav */}
    </div>
  );
};

export default App;
