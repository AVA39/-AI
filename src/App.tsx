import React, { useState } from 'react';
import { 
  ShieldAlert, Sparkles, TrendingUp, HelpCircle, ArrowRight, Check, AlertTriangle, 
  ChevronRight, Calculator, MessageCircle, Calendar, PhoneCall, Info, Lock, 
  DollarSign, Activity, Settings, UserCheck, Smartphone, Landmark, Receipt, Zap 
} from 'lucide-react';
import { DiagnosisInput, DiagnosisResult } from './types';
import LeadFormModal from './components/LeadFormModal';
import AdminPanel from './components/AdminPanel';

export default function App() {
  // Navigation / Views: 'landing' | 'questionnaire' | 'result' | 'admin'
  const [view, setView] = useState<'landing' | 'questionnaire' | 'result' | 'admin'>('landing');
  
  // Lead state
  const [leadModalType, setLeadModalType] = useState<'free_consult' | 'line_consult' | 'seminar' | null>(null);

  // Form State
  const [familySize, setFamilySize] = useState<number>(3);
  const [phoneCost, setPhoneCost] = useState<string>('24000');
  const [internetCost, setInternetCost] = useState<string>('6500');
  const [insuranceCost, setInsuranceCost] = useState<string>('35000');
  const [subscriptionCost, setSubscriptionCost] = useState<string>('4500');
  const [electricityCost, setElectricityCost] = useState<string>('15000');
  const [gasCost, setGasCost] = useState<string>('7000');
  const [otherCost, setOtherCost] = useState<string>('12000');
  const [lastReviewTime, setLastReviewTime] = useState<string>('over_3_years');
  const [mainConcern, setMainConcern] = useState<string>('whole');

  // Diagnosis Results
  const [diagonalLoading, setDiagonalLoading] = useState(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);

  // Scroll to questionnaire or transition view
  const startDiagnosis = () => {
    setView('questionnaire');
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 50);
  };

  const handleDiagnose = async (e: React.FormEvent) => {
    e.preventDefault();
    setDiagonalLoading(true);

    const inputData: DiagnosisInput = {
      familySize,
      phoneCost: Number(phoneCost) || 0,
      internetCost: Number(internetCost) || 0,
      insuranceCost: Number(insuranceCost) || 0,
      subscriptionCost: Number(subscriptionCost) || 0,
      electricityCost: Number(electricityCost) || 0,
      gasCost: Number(gasCost) || 0,
      otherCost: Number(otherCost) || 0,
      lastReviewTime,
      mainConcern
    };

    try {
      const response = await fetch('/api/diagnose', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(inputData),
      });

      if (response.ok) {
        const data = await response.json();
        setResult(data);
        setView('result');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        alert('診断に失敗しました。各項目を正しく入力の上、もう一度お試しください。');
      }
    } catch (err) {
      alert('サーバー通信に失敗しました。');
    } finally {
      setDiagonalLoading(false);
    }
  };

  // Pre-load representative average values to help elderly or rushed users
  const loadAverageValues = () => {
    setFamilySize(3);
    setPhoneCost('16000');
    setInternetCost('5800');
    setInsuranceCost('28050');
    setSubscriptionCost('3000');
    setElectricityCost('13000');
    setGasCost('6000');
    setOtherCost('8000');
    setLastReviewTime('over_3_years');
    setMainConcern('whole');
  };

  const loadSingleFamilyValues = () => {
    setFamilySize(1);
    setPhoneCost('8000');
    setInternetCost('5200');
    setInsuranceCost('12000');
    setSubscriptionCost('2500');
    setElectricityCost('8000');
    setGasCost('4000');
    setOtherCost('5000');
    setLastReviewTime('within_1_year');
    setMainConcern('phone');
  };

  // Helper calculation for total current costs
  const calculateTotalCurrent = () => {
    return (Number(phoneCost) || 0) + 
           (Number(internetCost) || 0) + 
           (Number(insuranceCost) || 0) + 
           (Number(subscriptionCost) || 0) + 
           (Number(electricityCost) || 0) + 
           (Number(gasCost) || 0) + 
           (Number(otherCost) || 0);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-orange-100 selection:text-orange-950">
      
      {/* Dynamic Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-navy-100 py-3.5 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2 md:gap-3 cursor-pointer" onClick={() => setView('landing')}>
            <div className="p-2.5 bg-navy-900 text-orange-500 rounded-xl shadow-md flex items-center justify-center">
              <Calculator className="w-5.5 h-5.5" />
            </div>
            <div>
              <div className="font-semibold text-xs text-navy-500 flex items-center gap-1.5 uppercase tracking-wide">
                <span>家計相談・固定費見直し</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <h1 className="text-base md:text-lg font-bold text-navy-900 leading-tight font-display">
                家計防衛診断AI
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden lg:inline-block text-[11px] text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
              提供：家計防衛FPオジー／合同会社AVANTIS
            </span>
            {view !== 'admin' && (
              <button
                onClick={() => setView('admin')}
                className="flex items-center gap-1 px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-all border border-slate-200"
                id="header-admin-btn"
              >
                <Lock className="w-3.5 h-3.5" />
                管理者
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow">
        {view === 'admin' ? (
          <AdminPanel onClose={() => setView('landing')} />
        ) : view === 'landing' ? (
          /* Landing Screen */
          <div className="relative overflow-hidden" id="landing-hero-view">
            
            {/* Ambient Background Graphics */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-orange-100 to-indigo-100 rounded-full filter blur-[100px] opacity-40 -z-10 -translate-y-12 translate-x-12"></div>
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-sky-100 to-orange-100 rounded-full filter blur-[120px] opacity-30 -z-10 -translate-x-12 translate-y-12"></div>

            <div className="max-w-4xl mx-auto px-4 py-12 md:py-24 text-center">
              
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white border border-navy-100 rounded-full shadow-sm text-xs font-bold text-navy-500 mb-6 shrink-0 z-10">
                <Sparkles className="w-4 h-4 text-orange-500" />
                <span>わずか1分・個人情報なしで今すぐ診断！</span>
              </div>

              {/* Display Header */}
              <h2 className="text-4xl md:text-6xl font-extrabold text-navy-900 tracking-tight leading-tight font-display mb-6">
                あなたの可処分所得は、<br />
                <span className="relative inline-block text-orange-600">
                  年間いくら増やせる
                  <span className="absolute bottom-1.5 left-0 w-full h-2.5 bg-orange-100 -z-10"></span>
                </span>
                可能性がある？
              </h2>

              <p className="max-w-2xl mx-auto text-base md:text-xl text-slate-600 leading-relaxed mb-10">
                スマホ代・保険料・ネット代・サブスクなど、毎月の固定費を入力するだけで、家計改善の可能性をかんたん診断できます。
              </p>

              {/* Call to action */}
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-12">
                <button
                  onClick={startDiagnosis}
                  className="w-full sm:w-auto px-10 py-5 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-lg md:text-xl rounded-2xl transition-all shadow-xl shadow-orange-500/20 flex items-center justify-center gap-3 transform hover:scale-[1.02] active:scale-[0.98]"
                  id="hero-start-btn"
                >
                  <Calculator className="w-6 h-6" />
                  無料で診断する
                  <ArrowRight className="w-5 h-5 cursor-pointer" />
                </button>
              </div>

              {/* Disclaimer */}
              <p className="text-xs text-slate-400 select-none">
                ※診断結果は簡易シミュレーションです。実際の削減額・改善額を保証するものではありません。
              </p>

              {/* Key Values Boxes */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 text-left">
                
                <div className="bg-white p-6 rounded-3xl border border-navy-100/60 shadow-md">
                  <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center font-bold mb-4 border border-orange-100">
                    01
                  </div>
                  <h3 className="font-bold text-navy-900 text-base mb-2">
                    「使えるお金」を増やす
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    無理な食費の節約や我慢ではなく、「なんとなく」払い続けている毎月の固定費をスッキリ精査して可処分所得を引き出します。
                  </p>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-navy-100/60 shadow-md">
                  <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center font-bold mb-4 border border-orange-100">
                    02
                  </div>
                  <h3 className="font-bold text-navy-900 text-base mb-2">
                    お好みに合わせた3大相談
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    診断結果をふまえて「無料個別FP相談」「LINEチャット質問」「無料オンライン勉強会」のなかから、一番気楽に使える最適な窓口をご選択可能です。
                  </p>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-navy-100/60 shadow-md">
                  <div className="w-10 h-10 bg-navy-50 text-navy-500 rounded-xl flex items-center justify-center font-bold mb-4 border border-navy-150">
                    03
                  </div>
                  <h3 className="font-bold text-navy-900 text-base mb-2">
                    売り込み一切なしの安心感
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    家計防衛FPオジー（合同会社AVANTIS）は、高圧的な勧誘や保険の強制売り込みを完全に排除。ご相談者様本位の整理作業を心がけています。
                  </p>
                </div>

              </div>

            </div>
          </div>
        ) : view === 'questionnaire' ? (
          /* Questionnaire View */
          <div className="max-w-3xl mx-auto px-4 py-8" id="questionnaire-view">
            
            {/* Header & helpers */}
            <div className="mb-8 text-center md:text-left">
              <span className="text-xs font-extrabold text-orange-550 uppercase tracking-widest bg-orange-100 px-3 py-1 rounded-full border border-orange-200">
                STEP 1 / 固定費簡単インプット
              </span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-navy-900 font-display mt-3">
                現在毎月支払っている固定費をご入力ください
              </h2>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                わかる範囲で結構です。大体の金額を入力するとシミュレーターが瞬時に改善余地を予測します。<br className="hidden md:inline" />
                お時間に余裕のない方は、一般的な一家庭の代表プランを
                <button type="button" onClick={loadAverageValues} className="text-orange-600 underline font-bold hover:text-orange-700 mx-1">
                  「平均モデルで自動入力」
                </button>
                または
                <button type="button" onClick={loadSingleFamilyValues} className="text-orange-600 underline font-bold hover:text-orange-700 mx-1">
                  「一人暮らしモデルで自動入力」
                </button>
                をクリックしてお試しください。
              </p>
            </div>

            <form onSubmit={handleDiagnose} className="space-y-6">
              
              <div className="bg-white rounded-3xl border border-navy-100/80 p-6 md:p-8 space-y-6 shadow-sm">
                
                {/* 1. Family Size */}
                <div className="border-b border-slate-100 pb-5">
                  <label className="block text-sm font-bold text-navy-900 mb-2 flex items-center gap-1.5">
                    <span className="flex items-center justify-center w-5 h-5 bg-orange-500 text-white rounded-full text-xs font-mono">1</span>
                    家族人数
                  </label>
                  <p className="text-[11px] text-slate-400 mb-2.5">スマホ代の平均目安を概算計算するために使用します。</p>
                  <div className="grid grid-cols-5 gap-2" id="family-size-selection">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setFamilySize(num)}
                        className={`py-3 text-center border font-bold rounded-xl text-sm transition-all ${
                          familySize === num
                            ? 'bg-navy-900 text-orange-500 border-navy-900 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {num === 5 ? '5人以上' : `${num}人`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Phone bills */}
                <div className="border-b border-slate-100 pb-5">
                  <label className="block text-sm font-bold text-navy-900 mb-1 flex items-center gap-1.5">
                    <span className="flex items-center justify-center w-5 h-5 bg-orange-500 text-white rounded-full text-xs font-mono">2</span>
                    毎月のスマホ代合計
                  </label>
                  <span className="block text-[11.5px] text-slate-505 mb-2 leading-normal bg-orange-50 p-2 rounded-lg border border-orange-100/50">
                    💡 家族全員分のスマホ料金を入力してください。端末代を含めても構いません。
                  </span>
                  <div className="relative">
                    <input
                      type="number"
                      value={phoneCost}
                      onChange={(e) => setPhoneCost(e.target.value)}
                      placeholder="例：24000"
                      className="w-full pl-4 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-navy-500 focus:bg-white transition-all text-base font-medium"
                      id="phone-cost-input"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-500 text-sm">円 / 月</span>
                  </div>
                </div>

                {/* 3. Internet bills */}
                <div className="border-b border-slate-100 pb-5">
                  <label className="block text-sm font-bold text-navy-900 mb-1 flex items-center gap-1.5">
                    <span className="flex items-center justify-center w-5 h-5 bg-orange-500 text-white rounded-full text-xs font-mono">3</span>
                    毎月の自宅インターネット代
                  </label>
                  <p className="text-[11px] text-slate-400 mb-2">戸建て・マンションひかり回線やポケットWi-Fiの費用など。</p>
                  <div className="relative">
                    <input
                      type="number"
                      value={internetCost}
                      onChange={(e) => setInternetCost(e.target.value)}
                      placeholder="例：6500"
                      className="w-full pl-4 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-navy-500 focus:bg-white transition-all text-base font-medium"
                      id="internet-cost-input"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-500 text-sm">円 / 月</span>
                  </div>
                </div>

                {/* 4. Insurance fee */}
                <div className="border-b border-slate-100 pb-5">
                  <label className="block text-sm font-bold text-navy-900 mb-1 flex items-center gap-1.5">
                    <span className="flex items-center justify-center w-5 h-5 bg-orange-500 text-white rounded-full text-xs font-mono">4</span>
                    毎月の保険料合計
                  </label>
                  <span className="block text-[11.5px] text-slate-505 mb-2 leading-normal bg-orange-50 p-2 rounded-lg border border-orange-100/50">
                    💡 生命保険・医療保険・がん保険など、毎月払っている保険料の合計を入力してください。
                  </span>
                  <div className="relative">
                    <input
                      type="number"
                      value={insuranceCost}
                      onChange={(e) => setInsuranceCost(e.target.value)}
                      placeholder="例：35000"
                      className="w-full pl-4 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-navy-500 focus:bg-white transition-all text-base font-medium"
                      id="insurance-cost-input"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-500 text-sm">円 / 月</span>
                  </div>
                </div>

                {/* 5. Subscriptions */}
                <div className="border-b border-slate-100 pb-5">
                  <label className="block text-sm font-bold text-navy-900 mb-1 flex items-center gap-1.5">
                    <span className="flex items-center justify-center w-5 h-5 bg-orange-500 text-white rounded-full text-xs font-mono">5</span>
                    毎月のサブスク代
                  </label>
                  <span className="block text-[11.5px] text-slate-505 mb-2 leading-normal bg-orange-50 p-2 rounded-lg border border-orange-100/50">
                    💡 動画配信（Netflix, Prime等）・音楽・アプリ・クラウドなどの合計を入力してください。
                  </span>
                  <div className="relative">
                    <input
                      type="number"
                      value={subscriptionCost}
                      onChange={(e) => setSubscriptionCost(e.target.value)}
                      placeholder="例：4500"
                      className="w-full pl-4 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-navy-500 focus:bg-white transition-all text-base font-medium"
                      id="subscription-cost-input"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-500 text-sm">円 / 月</span>
                  </div>
                </div>

                {/* 6 & 7 Electricity and Gas */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-slate-100 pb-5">
                  <div>
                    <label className="block text-sm font-bold text-navy-900 mb-2 flex items-center gap-1.5">
                      <span className="flex items-center justify-center w-5 h-5 bg-orange-500 text-white rounded-full text-xs font-mono">6</span>
                      毎月の電気代
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={electricityCost}
                        onChange={(e) => setElectricityCost(e.target.value)}
                        placeholder="例：15000"
                        className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-navy-500 focus:bg-white transition-all text-sm font-semibold"
                        id="electricity-cost-input"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 font-bold text-slate-500 text-xs">円</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-navy-900 mb-2 flex items-center gap-1.5">
                      <span className="flex items-center justify-center w-5 h-5 bg-orange-500 text-white rounded-full text-xs font-mono">7</span>
                      毎月のガス代
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={gasCost}
                        onChange={(e) => setGasCost(e.target.value)}
                        placeholder="例：7000"
                        className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-navy-500 focus:bg-white transition-all text-sm font-semibold"
                        id="gas-cost-input"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 font-bold text-slate-500 text-xs">円</span>
                    </div>
                  </div>
                </div>

                {/* 8. Other Cost */}
                <div className="border-b border-slate-100 pb-5">
                  <label className="block text-sm font-bold text-navy-900 mb-1 flex items-center gap-1.5">
                    <span className="flex items-center justify-center w-5 h-5 bg-orange-500 text-white rounded-full text-xs font-mono">8</span>
                    毎月のその他固定費
                  </label>
                  <span className="block text-[11.5px] text-slate-505 mb-2 leading-normal bg-orange-50 p-2 rounded-lg border border-orange-100/50">
                    💡 ジム、習い事、ウォーターサーバー、新聞などがあれば入力してください。
                  </span>
                  <div className="relative">
                    <input
                      type="number"
                      value={otherCost}
                      onChange={(e) => setOtherCost(e.target.value)}
                      placeholder="例：12000"
                      className="w-full pl-4 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-navy-500 focus:bg-white transition-all text-base font-medium"
                      id="other-cost-input"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-500 text-sm">円 / 月</span>
                  </div>
                </div>

                {/* 9. Last review time */}
                <div className="border-b border-slate-100 pb-5">
                  <label className="block text-sm font-bold text-navy-900 mb-2.5 flex items-center gap-1.5">
                    <span className="flex items-center justify-center w-5 h-5 bg-orange-500 text-white rounded-full text-xs font-mono">9</span>
                    固定費を最後に見直した時期
                  </label>
                  <select
                    value={lastReviewTime}
                    onChange={(e) => setLastReviewTime(e.target.value)}
                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-705 font-medium focus:outline-none focus:border-navy-500 focus:bg-white transition-all text-sm"
                    id="last-review-time-input"
                  >
                    <option value="within_half_year">半年以内</option>
                    <option value="within_1_year">1年以内</option>
                    <option value="within_3_years">3年以内</option>
                    <option value="over_3_years">3年以上前</option>
                    <option value="dont_remember">覚えていない</option>
                  </select>
                </div>

                {/* 10. Concern */}
                <div>
                  <label className="block text-sm font-bold text-navy-900 mb-2.5 flex items-center gap-1.5">
                    <span className="flex items-center justify-center w-5 h-5 bg-orange-500 text-white rounded-full text-xs font-mono">10</span>
                    今一番気になっているもの
                  </label>
                  <select
                    value={mainConcern}
                    onChange={(e) => setMainConcern(e.target.value)}
                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-705 font-medium focus:outline-none focus:border-navy-500 focus:bg-white transition-all text-sm"
                    id="main-concern-input"
                  >
                    <option value="phone">スマホ代</option>
                    <option value="insurance">保険料</option>
                    <option value="internet">ネット代</option>
                    <option value="subscription">サブスク</option>
                    <option value="utility">光熱費</option>
                    <option value="whole">家計全体</option>
                    <option value="dont_know">よくわからない</option>
                  </select>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-4">
                <div className="p-4 bg-navy-50 rounded-2xl text-xs text-navy-900 border border-navy-100 flex items-start gap-2 max-w-xl mx-auto w-full select-none">
                  <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                  <p className="leading-normal font-medium">
                    診断ボタンを押すと、家計防衛FPオジーによる専用アドバイスがGemini AIを通じて速やかにリアルタイム生成されます。お楽しみにお待ちください。
                  </p>
                </div>

                <div className="flex items-center justify-center">
                  <button
                    type="submit"
                    disabled={diagonalLoading}
                    className="w-full md:w-auto px-16 py-4.5 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-extrabold rounded-2xl transition-all shadow-xl shadow-orange-500/20 text-center flex items-center justify-center gap-3 text-lg cursor-pointer hover:scale-[1.01]"
                    id="trigger-diag-btn"
                  >
                    {diagonalLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent animate-spin rounded-full"></div>
                        <span>診断を解析中...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5.5 h-5.5" />
                        診断結果を表示する
                      </>
                    )}
                  </button>
                </div>
              </div>

            </form>
          </div>
        ) : (
          /* Results View */
          <div className="max-w-4xl mx-auto px-4 py-8" id="result-view">
            
            {/* Nav Back Button */}
            <div className="mb-6 flex">
              <button
                onClick={() => setView('questionnaire')}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold rounded-xl text-slate-650 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                id="back-to-form-btn"
              >
                ← 金額の再入力
              </button>
            </div>

            {/* Diagnosis Core Report Card */}
            <div className="space-y-8" id="diagnostic-core-report">
              
              {/* Score and primary visual badge */}
              <div className="bg-white rounded-3xl border border-navy-100 shadow-md p-6 md:p-8 relative overflow-hidden">
                
                {/* Visual side bars */}
                <div className="absolute top-0 left-0 w-2.5 h-full bg-gradient-to-b from-blue-900 to-orange-500"></div>

                <div className="text-center md:text-left md:flex justify-between items-center gap-8 border-b border-navy-100 pb-6">
                  
                  <div className="space-y-1 mb-4 md:mb-0">
                    <span className="text-[11px] font-extrabold text-orange-600 uppercase tracking-wider bg-orange-50 px-2.5 py-1 rounded-full border border-orange-100">
                      診断結果レポート (家計防衛診断)
                    </span>
                    <h2 className="text-xl md:text-2xl font-bold text-navy-900 font-display mt-2.5 leading-snug">
                      あなたの家計改善の可能性を算出しました！
                    </h2>
                  </div>

                  {/* Representative Score meter */}
                  <div className="inline-flex flex-col items-center bg-slate-50 p-4 rounded-2xl border border-slate-100 shrink-0">
                    <div className="text-[10px] text-slate-405 font-bold uppercase tracking-wider">家計防衛スコア</div>
                    <div className="text-4xl font-black font-display tracking-tight text-blue-900 mt-1" style={{ color: result?.scoreColor }}>
                      {result?.score} <span className="text-xs font-bold text-slate-400">/ 100 pt</span>
                    </div>
                    <div className="text-[11px] font-extrabold text-slate-700 bg-white border border-slate-150 rounded-lg px-2 py-0.5 mt-2">
                      {result?.scoreLabel}
                    </div>
                  </div>

                </div>

                {/* Savings potentials indicators */}
                <div className="py-6 md:py-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Monthly savings */}
                  <div className="p-5 md:p-6 bg-orange-50/70 border border-orange-100/80 rounded-2xl flex items-start gap-4">
                    <div className="p-3 bg-white text-orange-650 rounded-xl shadow-sm">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-415 font-bold uppercase tracking-wide">
                        月間削減可能額（目安）
                      </div>
                      <div className="text-xl md:text-2xl font-black text-navy-900 font-mono mt-1">
                        月額 <span className="text-3xl text-orange-600">{result?.monthlySavings.toLocaleString()}</span> 円
                      </div>
                      <p className="text-[10.5px] text-slate-500 leading-normal mt-1.5 font-medium">
                        ※上記は項目毎のスリム化余地を合算した目安値です。
                      </p>
                    </div>
                  </div>

                  {/* Annual savings */}
                  <div className="p-5 md:p-6 bg-blue-50/40 border border-blue-100/50 rounded-2xl flex items-start gap-4 relative overflow-hidden">
                    <div className="absolute top-0 right-0 py-1 px-2 text-[8px] font-bold text-white bg-blue-900 rounded-bl-xl select-none uppercase tracking-widest">
                      可処分所得
                    </div>
                    <div className="p-3 bg-white text-blue-900 rounded-xl shadow-sm">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-415 font-bold uppercase tracking-wide">
                        年間可処分所得アップ見込み（目安）
                      </div>
                      <div className="text-xl md:text-2xl font-black text-navy-900 font-mono mt-1">
                        年間 <span className="text-3xl text-blue-900">+{result?.annualSavings.toLocaleString()}</span> 円
                      </div>
                      <p className="text-[10.5px] text-slate-500 leading-normal mt-1.5 font-medium">
                        ※自由に使えるお金を毎年これだけ増やせる可能性があります！
                      </p>
                    </div>
                  </div>

                </div>

                {/* Rankings section */}
                <div className="border-t border-slate-100 pt-6">
                  <h3 className="text-sm font-extrabold text-navy-900 mb-3 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-orange-500" />
                    削減余地が大きい項目ランキング TOP3
                  </h3>
                  
                  {result && result.rankings && result.rankings.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {result.rankings.map((rank, index) => {
                        const rankMedals = ['🥇 1位', '🥈 2位', '🥉 3位'];
                        return (
                          <div key={index} className="px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
                            <div>
                              <div className="text-[10px] font-bold text-slate-400">{rankMedals[index]}</div>
                              <div className="text-xs font-bold text-navy-900 mt-0.5">{rank.categoryLabel}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs font-black text-orange-650 font-mono">
                                改善余地 約{rank.savings.toLocaleString()}円<span className="text-[10px] text-slate-405 font-medium">/月</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">特筆すべき削減余地はございません。すでに十分に家計防衛されています！</p>
                  )}
                </div>

              </div>

              {/* Usage image and future metaphor banner */}
              <div className="bg-gradient-to-r from-blue-900 to-navy-900 text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-6 items-center shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full filter blur-xl translate-x-5 -translate-y-5"></div>
                <div className="p-4 bg-white/10 text-orange-400 rounded-2xl shrink-0">
                  <TrendingUp className="w-8 h-8" />
                </div>
                <div className="text-center md:text-left space-y-2">
                  <div className="text-[10px] font-extrabold text-orange-400 uppercase tracking-wider">
                    増えたお金（可処分所得）の使い道イメージ 💡
                  </div>
                  <h3 className="text-base md:text-lg font-bold text-white tracking-tight leading-snug">
                    {result?.futureUse}
                  </h3>
                  <p className="text-[11px] text-slate-300 leading-normal">
                    単なるがまんや節約ではなく、「自由に使えるお金（可処分所得）」を増やすことで、ご家族の将来設計や楽しいひとときへそのまま予算をスライドできます！
                  </p>
                </div>
              </div>

              {/* Ozzy's individualized AI Comments Box */}
              <div className="bg-white rounded-3xl border border-amber-200/60 p-6 md:p-8 space-y-4 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-amber-400"></div>
                
                <div className="flex items-center gap-3 border-b border-amber-50 pb-3">
                  <div className="w-10 h-10 bg-amber-500 text-slate-900 rounded-full flex items-center justify-center font-bold font-display text-sm shrink-0 border border-amber-400 shadow-sm select-none">
                    Oz
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-navy-900 flex items-center gap-1.5">
                      家計防衛FPオジーによる個別分析＆アドバイス
                      <span className="px-2 py-0.5 rounded-full bg-orange-50 text-[10px] font-bold text-orange-600 border border-orange-100">
                        AI生成アドバイス
                      </span>
                    </h4>
                    <p className="text-[10px] text-slate-400">
                      合同会社AVANTIS 代表ファイナンシャルプランナー
                    </p>
                  </div>
                </div>

                <div className="text-slate-700 text-xs md:text-sm leading-relaxed whitespace-pre-wrap bg-amber-50/30 p-4 rounded-2xl border border-amber-100/20 font-medium">
                  {result?.aiComment}
                </div>

              </div>

              {/* Detailed Breakdown Comparison Accordion/Table */}
              <div className="bg-white rounded-3xl border border-navy-100 p-6 md:p-8 shadow-sm">
                <div className="border-b border-navy-100 pb-4 mb-5">
                  <h3 className="text-sm font-extrabold text-navy-900 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-indigo-505" />
                    項目別シミュレーション分析（内訳）
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    現状の入力費用と、最適な整理によって改善が期待できるシミュレーション内訳です。
                  </p>
                </div>

                <div className="space-y-4">
                  {result?.savingsBreakdown.map((item, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100/50 transition-colors border border-slate-100 flex flex-col md:flex-row gap-4 items-start md:items-center">
                      
                      {/* Name / title */}
                      <div className="w-full md:w-1/4 shrink-0">
                        <div className="text-[10px] text-slate-415 font-bold uppercase tracking-wide">診断項目</div>
                        <span className="font-bold text-navy-900 text-sm mt-0.5 block flex items-center gap-1.5">
                          {item.category === 'phone' && <Smartphone className="w-3.5 h-3.5 text-orange-550" />}
                          {item.category === 'internet' && <Zap className="w-3.5 h-3.5 text-blue-500" />}
                          {item.category === 'insurance' && <ShieldAlert className="w-3.5 h-3.5 text-indigo-550" />}
                          {item.categoryLabel}
                        </span>
                      </div>

                      {/* Math figures */}
                      <div className="w-full md:w-2/5 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-slate-405 block">現在の支払い</span>
                          <span className="font-bold text-slate-800 font-mono text-xs">{item.current ? `${item.current.toLocaleString()}円` : '0円'}</span>
                        </div>
                        <div>
                          <span className="text-slate-415 block">見直し後（目標目安）</span>
                          <span className="font-black text-blue-900 font-mono text-xs">
                            {item.estimated ? `${item.estimated.toLocaleString()}円` : '0円'}
                          </span>
                        </div>
                      </div>

                      {/* Savings results */}
                      <div className="w-full md:w-1/3 text-left">
                        {item.savings > 0 ? (
                          <div className="space-y-1">
                            <div className="text-xs font-extrabold text-orange-650 flex items-center gap-1">
                              <span className="flex items-center justify-center w-4 h-4 rounded-full bg-orange-100 text-orange-600 text-[10px] font-bold">✔</span>
                              月額約+{(item.savings).toLocaleString()}円の削減可能性あり
                            </div>
                            <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                              {item.reason}
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="text-xs font-extrabold text-indigo-900 flex items-center gap-1">
                              <span className="flex items-center justify-center w-4 h-4 rounded-full bg-navy-50 text-indigo-500 text-[10px] font-bold">✓</span>
                              すでにお手本に近い金額です
                            </div>
                            <p className="text-[10px] text-slate-400 leading-relaxed font-bold">
                              {item.reason}
                            </p>
                          </div>
                        )}
                      </div>

                    </div>
                  ))}
                </div>
              </div>

              {/* Main Policy / Narrative Copy Section */}
              <div className="bg-slate-900 text-slate-100 rounded-3xl p-6 md:p-8 space-y-4 shadow-xl text-center md:text-left relative overflow-hidden select-none">
                <div className="absolute bottom-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full filter blur-xl"></div>
                
                <h3 className="text-lg md:text-xl font-extrabold text-white font-display leading-snug">
                  あなたの家計には、年間 <span className="text-orange-500 font-mono font-black text-xl md:text-2xl">{(result?.annualSavings).toLocaleString()}</span> 円の可処分所得アップ余地がある可能性があります。
                </h3>

                <p className="text-xs text-slate-350 leading-relaxed">
                  これは、毎月のスマホ代・保険料・サブスクなどを整理・適正化することで生まれる可能性のある大切な原資です。
                </p>

                <p className="text-sm font-bold text-orange-400 leading-relaxed bg-slate-800/40 p-4 border-l-4 border-orange-550 rounded-r-2xl select-none">
                  安くする方法はたくさんあります。でも「あなたに最も合う方法」は一つです。<br />
                  動く前に、まずは自分の家計を「整理すること」から始めましょう。
                </p>
              </div>

              {/* CRM / Booking CTA Box */}
              <div className="bg-white rounded-3xl border border-navy-150 p-6 md:p-10 shadow-lg text-center space-y-8 relative overflow-hidden" id="cta-integration-box">
                
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-orange-450 to-amber-500"></div>

                <div className="max-w-2xl mx-auto space-y-3">
                  <span className="inline-block px-3 py-1 bg-amber-50 rounded-full text-xs font-extrabold text-orange-605 border border-orange-150">
                    無料相談のご案内（売り込みは一切ありません）
                  </span>
                  <h3 className="text-lg md:text-2xl font-black text-navy-550 leading-tight font-display tracking-tight">
                    診断結果を見て、「自分の場合は具体的にどうすればいいか知りたい」と思った方へ。
                  </h3>
                  <p className="text-xs md:text-sm text-slate-500 leading-relaxed max-w-lg mx-auto">
                    <strong>家計防衛FPオジー</strong>が、スマホ代・保険料・固定費を<span className="text-orange-600 font-extrabold">売り込みなし</span>で一緒に整理します。現状確認だけのご面談も大歓迎です。
                  </p>
                </div>

                {/* The 3 CTAs Layout */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="cta-options-grid">
                  
                  {/* Option 1: 1-on-1 Consult */}
                  <div className="bg-orange-50/40 border border-orange-100 rounded-2xl p-5 flex flex-col justify-between hover:border-orange-200 transition-all">
                    <div>
                      <div className="bg-white p-2.5 rounded-xl border border-orange-100 inline-block text-orange-650 mb-3.5">
                        <PhoneCall className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-blue-915 mb-1.5 leading-snug">
                        無料で家計防衛診断を相談する
                      </h4>
                      <p className="text-[10.5px] text-slate-415 leading-relaxed mb-4">
                        FPオジーとZoomや個別面談で、あなただけのカルテをじっくり作成・整理します。
                      </p>
                    </div>
                    <button
                      onClick={() => setLeadModalType('free_consult')}
                      className="w-full py-2 bg-orange-500 hover:bg-orange-605 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      個別相談を申し込む
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Option 2: LINE Chat */}
                  <div className="bg-emerald-50/30 border border-emerald-100 rounded-2xl p-5 flex flex-col justify-between hover:border-emerald-200 transition-all">
                    <div>
                      <div className="bg-white p-2.5 rounded-xl border border-emerald-100 inline-block text-emerald-555 mb-3.5">
                        <MessageCircle className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 mb-1.5 leading-snug">
                        LINE公式アカウントで相談
                      </h4>
                      <p className="text-[10.5px] text-slate-515 leading-relaxed mb-4">
                        「まずはスマホからチャットで軽く聞いてみたい」という方に一番手軽でおすすめです！
                      </p>
                    </div>
                    <button
                      onClick={() => setLeadModalType('line_consult')}
                      className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      LINE相談を開く
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Option 3: Weekly Seminar */}
                  <div className="bg-blue-50/30 border border-blue-100 rounded-2xl p-5 flex flex-col justify-between hover:border-blue-200 transition-all">
                    <div>
                      <div className="bg-white p-2.5 rounded-xl border border-blue-100 inline-block text-blue-900 mb-3.5">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 mb-1.5 leading-snug">
                        WEB勉強会セミナーに参加
                      </h4>
                      <p className="text-[10.5px] text-slate-515 leading-relaxed mb-4">
                        毎週土日開催。顔出し不要・見るだけOKで、スマホ・保険のスリム術を学べます。
                      </p>
                    </div>
                    <button
                      onClick={() => setLeadModalType('seminar')}
                      className="w-full py-2 bg-blue-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      WEB勉強会を申し込む
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>

              </div>

            </div>

            {/* Disclaimer at core footer */}
            <div className="mt-12 p-5 bg-slate-100 rounded-2xl text-[10.5px] text-slate-450 space-y-1.5 leading-relaxed">
              <p>※本診断は、入力内容（家族人数、各携帯料金、他等）をもとにした簡易的なシミュレーションです。</p>
              <p>※実際の削減額・改善額を保証するものではありません。</p>
              <p>※通信環境・契約内容・保障内容・ライフスタイルにより結果は大きく異なる場合があります。</p>
              <p>※保険の見直しについては、保障内容・特約、ご家族の健康状況を十分確認した上で慎重に判断する必要があります。</p>
            </div>

          </div>
        )}
      </main>

      {/* Main Footer with Privacy links */}
      <footer className="bg-navy-900 text-slate-200 py-10 px-4 md:px-8 border-t border-navy-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          
          <div className="text-center md:text-left space-y-1">
            <h3 className="font-bold text-base text-white font-display">
              家計防衛FPオジー／合同会社AVANTIS
            </h3>
            <p className="text-xs text-slate-400">
              〒460-0002 愛知県名古屋市中区丸の内三丁目、地域密着で家計相談をサポート。
            </p>
            <p className="text-[10px] text-slate-500">
              © 2026 AVANTIS LLC. All Rights Reserved.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4 text-xs text-slate-400">
            <a href="#privacy-policy" onClick={(e) => { e.preventDefault(); alert('プライバシーポリシー：\nご提供いただいた個人情報は、お申し込みに関するやり取りおよび見直しご相談業務にのみ厳重・安全に取り扱い、第三者への無断提供は一切いたしません。'); }} className="hover:text-white transition-colors underline">
              プライバシーポリシー
            </a>
            <a href="#company" onClick={(e) => { e.preventDefault(); alert('運営会社：合同会社AVANTIS\n事業内容：ファイナンシャルプランニング、固定費削減相談、スマホ最適化サポート。'); }} className="hover:text-white transition-colors underline">
              運営者情報
            </a>
          </div>

        </div>
      </footer>

      {/* Dynamic Modal render */}
      {leadModalType && (
        <LeadFormModal
          type={leadModalType}
          onClose={() => setLeadModalType(null)}
          diagnosisInput={{
            familySize,
            phoneCost: Number(phoneCost) || 0,
            internetCost: Number(internetCost) || 0,
            insuranceCost: Number(insuranceCost) || 0,
            subscriptionCost: Number(subscriptionCost) || 0,
            electricityCost: Number(electricityCost) || 0,
            gasCost: Number(gasCost) || 0,
            otherCost: Number(otherCost) || 0,
            lastReviewTime,
            mainConcern
          }}
          diagnosisResult={result}
        />
      )}

    </div>
  );
}
