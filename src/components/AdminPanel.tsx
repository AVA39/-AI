import React, { useState, useEffect } from 'react';
import { Shield, Key, Eye, FileDown, Search, ArrowLeft, Users, Percent, Sparkles, Phone, MessageSquare, Mail, RefreshCw, BarChart2 } from 'lucide-react';
import { AdminStats, Lead } from '../types';

interface AdminPanelProps {
  onClose: () => void;
}

export default function AdminPanel({ onClose }: AdminPanelProps) {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });

      if (response.ok) {
        setIsAuthenticated(true);
        // Save token or password in session for following calls
        sessionStorage.setItem('admin_pass', password);
        fetchStats(password);
      } else {
        setError('パスワードが違います。家計防衛FP管理者専用パスワードを入力してください。');
      }
    } catch (err) {
      setError('サーバー通信エラーが発生しました。時間をおいて再度お試しください。');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async (authPass: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/stats', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password: authPass }),
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else {
        setError('データの取得に失敗しました。');
      }
    } catch (err) {
      setError('サーバー通信エラーが発生しました。');
    } finally {
      setLoading(false);
    }
  };

  // Check login state
  useEffect(() => {
    const saved = sessionStorage.getItem('admin_pass');
    if (saved) {
      setPassword(saved);
      setIsAuthenticated(true);
      fetchStats(saved);
    }
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('admin_pass');
    setIsAuthenticated(false);
    setStats(null);
    setPassword('');
  };

  const handleExportCSV = async () => {
    const authPass = sessionStorage.getItem('admin_pass') || password;
    try {
      const response = await fetch('/api/admin/export-csv', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password: authPass }),
      });

      if (!response.ok) {
        alert('CSVエクスポートに失敗しました。');
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kakeiboei_leads_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      alert('CSV出力中にエラーが発生しました。');
    }
  };

  // Filtered Leads
  const filteredLeads = stats?.leads.filter(lead => {
    const term = searchTerm.toLowerCase();
    return (
      lead.name.toLowerCase().includes(term) ||
      (lead.email && lead.email.toLowerCase().includes(term)) ||
      (lead.phone && lead.phone.toLowerCase().includes(term)) ||
      (lead.message && lead.message.toLowerCase().includes(term))
    );
  }) || [];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8" id="admin-panel-container">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-6 mb-8">
          <div className="flex items-center gap-3">
            <button 
              onClick={onClose}
              className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
              title="戻る"
              id="admin-back-btn"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-400/20">
                  SYSTEM
                </span>
                <h1 className="text-xl md:text-2xl font-bold font-display tracking-tight text-white">
                  家計防衛診断AI 統合管理ダッシュボード
                </h1>
              </div>
              <p className="text-sm text-slate-400 mt-1">
                合同会社AVANTIS / 家計防衛FPオジー 相談・診断管理
              </p>
            </div>
          </div>
          {isAuthenticated && (
            <div className="flex items-center gap-3 mt-4 md:mt-0">
              <button
                onClick={() => fetchStats(password)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors border border-slate-700"
                id="admin-refresh-btn"
              >
                <RefreshCw className="w-4 h-4" />
                更新
              </button>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 text-sm rounded-lg bg-red-950/40 text-red-300 hover:bg-red-900/30 transition-colors border border-red-900/40"
                id="admin-logout-btn"
              >
                ログアウト
              </button>
            </div>
          )}
        </div>

        {!isAuthenticated ? (
          /* Password Screen */
          <div className="max-w-md mx-auto my-12" id="admin-login-box">
            <div className="bg-slate-850 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-500/80"></div>
              
              <div className="flex justify-center mb-6">
                <div className="p-4 bg-indigo-500/10 text-indigo-400 rounded-full border border-indigo-500/20">
                  <Shield className="w-8 h-8" />
                </div>
              </div>

              <h2 className="text-center text-lg md:text-xl font-bold text-white mb-2 font-display">
                管理者認証
              </h2>
              <p className="text-center text-xs text-slate-400 mb-6">
                診断履歴・お申し込みデータを閲覧するため、パスワードを入力してください。
              </p>

              {error && (
                <div className="p-3 mb-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs leading-relaxed">
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    管理パスワード
                  </label>
                  <div className="relative">
                    <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4.5 h-4.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="パスワードを入力"
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                      required
                      id="password-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                      title={showPassword ? 'パスワード非表示' : 'パスワード表示'}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition-colors shadow-lg shadow-indigo-600/20 flex justify-center items-center gap-2"
                  id="submit-login-btn"
                >
                  {loading ? '検証中...' : 'ログイン'}
                </button>
              </form>
            </div>
          </div>
        ) : (
          /* Authenticated Dashboard */
          <div className="space-y-8" id="admin-dashboard-view">
            
            {/* Stats Dashboard cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              
              <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    <span>診断実行数</span>
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl md:text-3xl font-extrabold text-white font-display mt-2">
                    {(stats?.totalDiagnosesCount || 0).toLocaleString()} <span className="text-xs text-slate-400 font-normal">回</span>
                  </div>
                </div>
                <div className="text-xs text-slate-400 border-t border-slate-800/60 pt-2 mt-4">
                  簡易シミュレーション実施累計
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    <span>相談・セミナー申込</span>
                    <Users className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="text-2xl md:text-3xl font-extrabold text-white font-display mt-2">
                    {(stats?.totalLeadsCount || 0).toLocaleString()} <span className="text-xs text-indigo-400 font-normal">名</span>
                  </div>
                </div>
                <div className="text-xs text-slate-400 border-t border-slate-800/60 pt-2 mt-4">
                  フォームからの送信数
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between col-span-2 lg:col-span-1">
                <div>
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    <span>無料相談（個別）申込</span>
                    <Phone className="w-4 h-4 text-orange-400" />
                  </div>
                  <div className="text-2xl md:text-3xl font-extrabold text-orange-400 font-display mt-2">
                    {(stats?.leads.filter(l => l.contactType === 'free_consult').length || 0).toLocaleString()} <span className="text-xs text-slate-400 font-normal">名</span>
                  </div>
                </div>
                <div className="text-xs text-slate-400 border-t border-slate-800/60 pt-2 mt-4">
                  個別面談カウンセリング
                </div>
              </div>

              {/* Clicks */}
              <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    <span>LINE クリック数</span>
                    <MessageSquare className="w-4 h-4 text-lime-400" />
                  </div>
                  <div className="text-2xl md:text-3xl font-extrabold text-white font-display mt-2">
                    {(stats?.metrics?.lineClicks || 0).toLocaleString()} <span className="text-xs text-slate-400 font-normal">回</span>
                  </div>
                </div>
                <div className="text-xs text-slate-400 border-t border-slate-800/60 pt-2 mt-4">
                  LINE相談ボタンのクリック
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    <span>セミナークリック数</span>
                    <BarChart2 className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="text-2xl md:text-3xl font-extrabold text-white font-display mt-2">
                    {(stats?.metrics?.seminarClicks || 0).toLocaleString()} <span className="text-xs text-slate-400 font-normal">回</span>
                  </div>
                </div>
                <div className="text-xs text-slate-400 border-t border-slate-800/60 pt-2 mt-4">
                  セミナー申込ボタンのクリック
                </div>
              </div>

            </div>

            {/* Lead Tables Section */}
            <div className="bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden p-6 shadow-xl">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-5 mb-5">
                <div>
                  <h3 className="text-lg font-bold text-white font-display flex items-center gap-2">
                    <Users className="w-5 h-5 text-indigo-400" />
                    相談・セミナー お申し込み履歴
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    個人情報を含みます。取り扱いには十分に注意してください。
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  
                  {/* Search box */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="お名前・連絡先で検索..."
                      className="w-48 md:w-64 pl-9 pr-4 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  {/* CSV Export Button */}
                  <button
                    onClick={handleExportCSV}
                    className="flex items-center gap-2 px-4 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-slate-950 font-semibold text-xs transition-transform transform active:scale-95"
                    id="csv-export-btn"
                  >
                    <FileDown className="w-4 h-4" />
                    CSVエクスポート
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="py-20 flex flex-col justify-center items-center gap-4 text-slate-400">
                  <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
                  <p className="text-xs font-medium">データを読み込み中...</p>
                </div>
              ) : filteredLeads.length === 0 ? (
                <div className="py-20 text-center text-slate-500 text-sm">
                  {searchTerm ? '該当する案件が見つかりませんでした。' : '相談お申し込みはまだありません。'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[900px]">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold select-none bg-slate-900/60 uppercase tracking-wider">
                        <th className="py-3 px-4">申込日時</th>
                        <th className="py-3 px-4">お名前</th>
                        <th className="py-3 px-4">種別</th>
                        <th className="py-3 px-4">連絡先</th>
                        <th className="py-3 px-4 text-center">診断結果</th>
                        <th className="py-3 px-4">メッセージ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 text-xs text-slate-300">
                      {filteredLeads.map((lead) => {
                        const dateFormatted = new Date(lead.createdAt).toLocaleString('ja-JP', {
                          month: 'numeric',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        });

                        return (
                          <tr key={lead.id} className="hover:bg-slate-900/40 transition-colors">
                            <td className="py-3.5 px-4 font-mono text-slate-400 whitespace-nowrap">
                              {dateFormatted}
                            </td>
                            <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">
                              {lead.name}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {lead.contactType === 'free_consult' && (
                                <span className="px-2 py-0.5 rounded bg-orange-500/10 text-orange-400 border border-orange-500/20 font-semibold">
                                  無料個別FP相談
                                </span>
                              )}
                              {lead.contactType === 'line_consult' && (
                                <span className="px-2 py-0.5 rounded bg-lime-500/10 text-lime-400 border border-lime-500/20 font-semibold">
                                  LINE相談
                                </span>
                              )}
                              {lead.contactType === 'seminar' && (
                                <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-400/20 font-semibold">
                                  セミナー申込
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="space-y-1 whitespace-nowrap">
                                {lead.email && (
                                  <div className="flex items-center gap-1.5 text-slate-300">
                                    <Mail className="w-3.5 h-3.5 text-slate-500" />
                                    <span>{lead.email}</span>
                                  </div>
                                )}
                                {lead.phone && (
                                  <div className="flex items-center gap-1.5 text-slate-300">
                                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                                    <span>{lead.phone}</span>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              {lead.diagnosisResult ? (
                                <div className="inline-block bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 text-left">
                                  <div className="text-[10px] text-slate-500 font-semibold">
                                    スコア: <span className="text-emerald-400">{lead.diagnosisResult.score}点</span>
                                  </div>
                                  <div className="font-bold text-white text-[11px] font-mono">
                                    年間+{(lead.diagnosisResult.annualSavings).toLocaleString()}円
                                  </div>
                                </div>
                              ) : (
                                <span className="text-slate-600">-</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 max-w-xs break-all text-slate-400 leading-relaxed">
                              {lead.message || <span className="text-slate-600 italic">入力なし</span>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* FP Advice guidelines tip inside dashboard */}
            <div className="bg-slate-900 border border-indigo-900/40 p-6 rounded-3xl flex flex-col md:flex-row gap-5 items-start">
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 rounded-2xl shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-white mb-1 tracking-tight text-sm">
                  管理者用ワンポイントアドバイスシステム (家計防衛FPオジー)
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  本アプリは、Google Gemini 3.5 を活用して、ユーザーが固定費を入力した際に「家計防衛FPオジー」の温かく親身な相談人格で個別アドバイスを自動生成しています。
                  売り込みを行わずに、まず「現状の整理と可視化」がいかに重要かを優しく伝えることで、
                  心理的抵抗の極めて低い状態で無料個別FP相談、LINE公式アカウント、勉強会セミナーへユーザーのエスコートを成功させています。
                </p>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
