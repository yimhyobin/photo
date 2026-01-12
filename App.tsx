
import React, { useState, useCallback } from 'react';
import { ImageState, ProfessionStyle } from './types';
import { transformToProfessionalPhoto } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<ImageState>({
    original: null,
    result: null,
    loading: false,
    error: null,
    statusMessage: '',
  });

  const [selectedStyle, setSelectedStyle] = useState<ProfessionStyle>(ProfessionStyle.BUSINESS);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setState(prev => ({
          ...prev,
          original: reader.result as string,
          result: null,
          error: null
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTransform = async () => {
    if (!state.original) return;

    setState(prev => ({
      ...prev,
      loading: true,
      error: null,
      statusMessage: 'AI가 사진을 분석하고 있습니다...'
    }));

    // Update status messages periodically to improve UX
    const messages = [
      '조명을 조절하고 있습니다...',
      '배경을 스튜디오 스타일로 교체 중입니다...',
      '의상을 비즈니스 스타일로 변경하고 있습니다...',
      '마지막 고화질 보정 작업을 진행 중입니다...'
    ];
    
    let msgIndex = 0;
    const interval = setInterval(() => {
      if (msgIndex < messages.length) {
        setState(prev => ({ ...prev, statusMessage: messages[msgIndex] }));
        msgIndex++;
      }
    }, 2500);

    try {
      const resultUrl = await transformToProfessionalPhoto(state.original, selectedStyle);
      setState(prev => ({
        ...prev,
        result: resultUrl,
        loading: false,
        statusMessage: ''
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: '변환 중 오류가 발생했습니다. 다시 시도해 주세요.',
        statusMessage: ''
      }));
    } finally {
      clearInterval(interval);
    }
  };

  const downloadResult = () => {
    if (state.result) {
      const link = document.createElement('a');
      link.href = state.result;
      link.download = 'professional-resume-photo.png';
      link.click();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-8 px-4">
      {/* Header */}
      <header className="max-w-4xl w-full text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-4 tracking-tight">
          AI 스튜디오 <span className="text-indigo-600">이력서 사진 변환기</span>
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          평범한 일상 사진을 사진관에서 찍은 것 같은 고품질 비즈니스 프로필 사진으로 변환해 드립니다.
        </p>
      </header>

      <main className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left Side: Upload & Controls */}
        <section className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200 border border-slate-100 h-full">
          <h2 className="text-xl font-bold mb-6 flex items-center">
            <span className="bg-indigo-100 text-indigo-600 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">1</span>
            사진 업로드 및 스타일 선택
          </h2>

          <div className="mb-8">
            <label className="block text-sm font-semibold text-slate-700 mb-2">원하는 스타일</label>
            <div className="grid grid-cols-2 gap-3">
              {Object.values(ProfessionStyle).map((style) => (
                <button
                  key={style}
                  onClick={() => setSelectedStyle(style)}
                  className={`py-3 px-4 rounded-xl text-sm font-medium transition-all duration-200 border-2 ${
                    selectedStyle === style
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div className="relative border-2 border-dashed border-slate-300 rounded-3xl p-8 transition-colors hover:border-indigo-400 group cursor-pointer">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div className="text-center">
              {state.original ? (
                <div className="relative mx-auto w-48 h-64 overflow-hidden rounded-2xl shadow-lg mb-4">
                  <img src={state.original} alt="Original" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <span className="text-white text-sm font-medium">사진 변경하기</span>
                  </div>
                </div>
              ) : (
                <div className="py-12">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-indigo-50 transition-colors">
                    <svg className="w-8 h-8 text-slate-400 group-hover:text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <p className="text-slate-600 font-medium">사진을 클릭하거나 드래그하여 업로드하세요</p>
                  <p className="text-slate-400 text-xs mt-1">정면을 응시하고 얼굴이 잘 보이는 사진이 좋습니다.</p>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleTransform}
            disabled={!state.original || state.loading}
            className={`w-full mt-8 py-4 rounded-2xl font-bold text-lg shadow-lg transition-all transform active:scale-95 flex items-center justify-center gap-2 ${
              !state.original || state.loading
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
            }`}
          >
            {state.loading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {state.statusMessage}
              </>
            ) : (
              '전문가용 사진으로 변환하기'
            )}
          </button>
          
          {state.error && (
            <p className="mt-4 text-center text-red-500 text-sm font-medium">{state.error}</p>
          )}
        </section>

        {/* Right Side: Results */}
        <section className="bg-slate-900 p-8 rounded-3xl shadow-2xl h-full min-h-[500px] flex flex-col">
          <h2 className="text-xl font-bold mb-6 text-white flex items-center">
            <span className="bg-indigo-600 text-white w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">2</span>
            결과 미리보기
          </h2>

          <div className="flex-1 flex flex-col items-center justify-center">
            {state.result ? (
              <div className="w-full animate-in fade-in zoom-in duration-700">
                <div className="relative mx-auto max-w-sm rounded-2xl overflow-hidden shadow-2xl border-4 border-indigo-500/30">
                  <img src={state.result} alt="Result" className="w-full h-auto" />
                  <div className="absolute top-4 right-4">
                    <span className="bg-indigo-600 text-white text-[10px] px-2 py-1 rounded-full font-black uppercase tracking-widest">AI GENERATED</span>
                  </div>
                </div>
                <div className="mt-8 flex gap-4">
                  <button
                    onClick={downloadResult}
                    className="flex-1 bg-white text-slate-900 py-3 rounded-xl font-bold hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    고화질 다운로드
                  </button>
                  <button
                    onClick={() => setState(prev => ({ ...prev, result: null }))}
                    className="px-6 border border-slate-700 text-slate-400 rounded-xl font-medium hover:text-white hover:border-slate-500 transition-all"
                  >
                    다시 하기
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center text-slate-500 p-12 flex flex-col items-center">
                {state.loading ? (
                  <div className="space-y-4">
                    <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="text-slate-300 font-medium">AI가 최고의 스튜디오 환경을 생성 중입니다...</p>
                  </div>
                ) : (
                  <>
                    <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6">
                      <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <p className="text-lg font-medium text-slate-400">사진을 변환하면 이 곳에 결과가 나타납니다.</p>
                  </>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer Info */}
      <footer className="mt-16 max-w-4xl w-full text-center border-t border-slate-200 pt-8 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm text-slate-500">
          <div>
            <h4 className="font-bold text-slate-700 mb-2">📸 스튜디오 조명</h4>
            <p>입체적이고 화사한 인물용 스튜디오 조명을 AI가 자동으로 분석하여 적용합니다.</p>
          </div>
          <div>
            <h4 className="font-bold text-slate-700 mb-2">👔 비즈니스 복장</h4>
            <p>정장, 세미 캐주얼 등 선택하신 스타일의 비즈니스 웨어로 자연스럽게 합성합니다.</p>
          </div>
          <div>
            <h4 className="font-bold text-slate-700 mb-2">✨ 잡티 제거 및 보정</h4>
            <p>피부톤을 균일하게 맞추고 잡티를 자연스럽게 제거하여 깔끔한 인상을 만듭니다.</p>
          </div>
        </div>
        <p className="mt-12 text-slate-400 text-xs">
          © 2024 AI Resume Studio. 모든 사진은 개인정보 보호를 위해 저장되지 않으며 브라우저 내에서만 처리됩니다.
        </p>
      </footer>
    </div>
  );
};

export default App;
