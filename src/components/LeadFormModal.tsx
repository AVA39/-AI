import React, { useState } from 'react';
import { X, Calendar, MessageCircle, FileText, Send, CheckCircle2, AlertCircle, ChevronRight, User, Mail, Phone, Clock } from 'lucide-react';
import { DiagnosisInput, DiagnosisResult } from '../types';

interface LeadFormModalProps {
  type: 'free_consult' | 'line_consult' | 'seminar';
  onClose: () => void;
  diagnosisInput: DiagnosisInput | null;
  diagnosisResult: DiagnosisResult | null;
}

export default function LeadFormModal({ type, onClose, diagnosisInput, diagnosisResult }: LeadFormModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorFlag, setErrorFlag] = useState('');

  const typeLabels = {
    free_consult: '初回無料・家計防衛診断（個別相談）',
    line_consult: 'LINE公式アカウントで相談・質問する',
    seminar: '「家計防衛・固定費スッキリ整理術」勉強会セミナー参加'
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    setErrorFlag('');

    try {
      // Create lead payload
      const payload = {
        name,
        email,
        phone,
        message,
        contactType: type,
        diagnosisInput,
        diagnosisResult: diagnosisResult ? {
          score: diagnosisResult.score,
          monthlySavings: diagnosisResult.monthlySavings,
          annualSavings: diagnosisResult.annualSavings
        } : null
      };

      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setIsSuccess(true);
        // Also trigger the registration metrics update on the server
        fetch('/api/metrics/click', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: type === 'line_consult' ? 'line' : type === 'seminar' ? 'seminar' : 'consult' })
        }).catch(err => console.error(err));
      } else {
        setErrorFlag('お申し込みの送信に失敗しました。お手数ですが、もう一度お試しいただくか直接お問い合わせください。');
      }
    } catch (err) {
      setErrorFlag('サーバーとの通信に失敗しました。');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLineClick = () => {
    // Record click
    fetch('/api/metrics/click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'line' })
    }).catch(err => console.error(err));
    
    // Redirect placeholder - open official mockup URL or explain to user
    window.open('https://line.me/R/ti/p/mocklineid', '_blank', 'noreferrer,noopener');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm" id="lead-form-modal">
      <div className="relative w-full max-w-lg bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-100 my-8">
        
        {/* Top Decorative Border */}
        <div className="h-2 bg-gradient-to-r from-blue-900 via-orange-500 to-amber-400"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 text-slate-450 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors z-10"
          title="閉じる"
          id="close-modal-btn"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          /* Success Screen */
          <div className="p-8 text-center" id="lead-success-message">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-500 border border-emerald-100">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-bold text-slate-900 mb-3 font-display">
              お申し込みありがとうございます。
            </h3>

            <div className="text-slate-650 text-sm leading-relaxed mb-8 max-w-sm mx-auto">
              {type === 'free_consult' ? (
                <p>
                  ご入力いただいた連絡先へ、家計防衛FPオジー（合同会社AVANTIS）より日程調整のご案内をさせていただきます。売り込みは一切ございませんので、どうぞご安心ください。
                </p>
              ) : type === 'seminar' ? (
                <p>
                  WEB勉強会セミナーへのご参加登録を受け付けました。ご指定のメールアドレス宛に、Zoom参加用リンクをお送りいたしますのでご確認ください。
                </p>
              ) : (
                <p>
                  LINE公式アカウントへのご案内を完了しました。トークルームからのお声掛けをお待ちしております。
                </p>
              )}
            </div>

            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-blue-900 text-white hover:bg-slate-800 text-sm font-semibold rounded-xl transition-all w-full shadow-lg shadow-blue-900/10"
            >
              閉じる
            </button>
          </div>
        ) : (
          /* Forms View */
          <div className="p-6 md:p-8">
            
            {/* Header Title with Sub */}
            <div className="mb-6">
              <span className="inline-block px-3 py-1 bg-amber-50 rounded-full text-xs font-bold text-orange-650 mb-3 border border-orange-100">
                お申し込み / 相談申込み
              </span>
              <h3 className="text-lg md:text-xl font-bold text-blue-900 leading-snug font-display">
                {typeLabels[type]}
              </h3>
              <p className="text-xs text-slate-500 mt-2">
                ご入力された情報は暗号化され、家計の見直し相談手続き（合同会社AVANTIS）にのみ大切に管理・使用されます。
              </p>
            </div>

            {/* If Diagnosis details are carried over */}
            {diagnosisResult && (
              <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-slate-700 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">あなたの診断結果</div>
                  <div className="text-sm font-bold text-blue-905 mt-0.5">
                    年間最大 <span className="text-orange-500 font-mono text-base">+{diagnosisResult.annualSavings.toLocaleString()}</span> 円の改善可能額
                  </div>
                </div>
                <div className="bg-white px-2.5 py-1.5 rounded-lg border border-slate-150 font-display text-xs font-bold text-slate-700">
                  スコア: <span className="text-emerald-500">{diagnosisResult.score}点</span>
                </div>
              </div>
            )}

            {/* Custom Information per action */}
            {type === 'line_consult' ? (
              <div className="space-y-4 mb-6" id="line-consult-info">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 text-slate-700 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
                    <MessageCircle className="w-5 h-5 text-emerald-500" />
                    LINE公式「家計防衛FPオジー」
                  </div>
                  <p className="text-xs leading-relaxed text-slate-650">
                    24時間いつでもスマホからメッセージを送信できます！個別面談はおっくうだけど、「まずはちょっとした疑問を投げかけたい」という方に1番人気です。
                  </p>
                  <ul className="text-xs space-y-1.5 text-slate-650 pl-4 list-disc">
                    <li>「スマホ代って本当に格安にした方がいい？」</li>
                    <li>「今の保険、見直すとどうなる？」といった疑問にチャットでお答えします。</li>
                    <li>完全売り込みなし、しつこいご案内は一切ありません。</li>
                  </ul>
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={handleLineClick}
                    className="w-full py-4 bg-emerald-500 hover:bg-emerald-650 text-white font-bold rounded-2xl transition-all shadow-lg shadow-emerald-500/20 text-center flex items-center justify-center gap-2 text-base"
                    id="line-app-btn"
                  >
                    <MessageCircle className="w-5 h-5" />
                    LINE公式アカウントを友だち追加する
                  </button>
                  <p className="text-[10px] text-slate-405 text-center leading-normal">
                    ※ボタンをクリックすると別タブでLINE追加画面に移行します。追加後、スタンプ等をお送りいただけますとFPオジーとダイレクトにチャット可能です。
                  </p>
                </div>

                {/* Optional registration of contact info anyway to backup */}
                <div className="relative my-6 text-center">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-150"></div></div>
                  <span className="relative bg-white px-3 text-slate-415 text-xs">または連絡先を残す</span>
                </div>
              </div>
            ) : type === 'seminar' ? (
              <div className="mb-6 p-4 rounded-2xl bg-blue-50/50 border border-blue-100 text-slate-700 space-y-3" id="seminar-special-info">
                <div className="flex items-center gap-2 text-blue-900 font-bold text-sm">
                  <Calendar className="w-4.5 h-4.5 text-blue-600" />
                  次回WEBオンラインセミナー開催情報
                </div>
                <div className="text-xs text-slate-650 space-y-1 font-medium bg-white p-3 rounded-xl border border-blue-50">
                  <p className="text-blue-900 font-bold">【テーマ】初心者向け！すぐに実践できる「スマホ＆保険」スリム化勉強会</p>
                  <p className="flex items-center gap-1 mt-1.5 text-slate-500"><Clock className="w-3.5 h-3.5" /> 毎週土曜・日曜 10:00〜11:00 （約60分）</p>
                  <p className="text-slate-550">【参加費】完全無料 / Zoomオンライン（顔出し不要）</p>
                </div>
              </div>
            ) : (
              <div className="mb-6 p-4 rounded-xl bg-orange-50/50 border border-orange-100/50 text-slate-700 text-xs leading-relaxed" id="free-consult-info">
                <strong>💡 売り込みは一切ありません：</strong><br />
                家計改善の専門FPオジーが、ご入力いただいた固定費をもとに「あなたのご家庭に最もマッチする具体的なスリム化のアプローチ」を現状整理させていただきます。
              </div>
            )}

            {/* Mandatory registration fields */}
            {(type === 'free_consult' || type === 'seminar' || type === 'line_consult') && (
              <form onSubmit={handleSubmit} className="space-y-4">
                
                {errorFlag && (
                  <div className="p-3 text-xs bg-red-50 border border-red-100 text-red-650 rounded-xl leading-relaxed flex items-start gap-2">
                    <AlertCircle className="w-4.5 h-4.5 shrink-0 text-red-500" />
                    <span>{errorFlag}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <span className="text-red-500 font-mono">*</span>お名前（フルネーム）
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="例：山田 太郎"
                      required
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:border-blue-900 focus:bg-white transition-all placeholder-slate-400"
                      id="lead-name-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                      <span className="text-red-500 font-mono">*</span>連絡用メールアドレス
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="例：yamada@example.com"
                        required
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:border-blue-900 focus:bg-white transition-all placeholder-slate-400"
                        id="lead-email-input"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                      電話番号
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="例：090-0000-0000"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:border-blue-900 focus:bg-white transition-all placeholder-slate-400"
                        id="lead-phone-input"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ご質問・気になる点（任意）
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={type === 'seminar' ? 'セミナーで特に聞いてみたいこと等があればご記入ください。' : '例：スマホ料金が高いのですが、格安SIMに変えるのが少し不安です。保険の更新が近いので見直したいですなど'}
                    rows={3}
                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:border-blue-900 focus:bg-white transition-all placeholder-slate-400 resize-none"
                    id="lead-message-input"
                  ></textarea>
                </div>

                {/* Register Submit button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-blue-900 hover:bg-slate-800 text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-900/10 flex items-center justify-center gap-2 text-sm mt-2 disabled:opacity-40"
                  id="lead-submit-btn"
                >
                  {isSubmitting ? (
                    'お申し込み送信中...'
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      診断・相談を申し込む
                    </>
                  )}
                </button>

                <p className="text-[10px] text-slate-400 text-center leading-normal mt-3">
                  「送信する」を押すことで、当社のプライバシーポリシーおよびお個人情報の取り扱い規定に同意したものとみなされます。
                </p>

              </form>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
