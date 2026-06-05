import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { DiagnosisInput, DiagnosisResult, SavingsDetail } from './src/types.js';

dotenv.config();

const resolvedDir = typeof __dirname !== 'undefined'
  ? __dirname
  : path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.resolve(resolvedDir, 'data', 'db.json');

// Ensure data directory and DB file exist
function initializeDB() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      diagnosesCount: 0,
      diagnoses: [],
      leads: [],
      metrics: {
        lineClicks: 0,
        seminarClicks: 0,
        consultationClicks: 0
      }
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

initializeDB();

// Read/Write Helpers
function readDB() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to read DB, resetting:', error);
    return {
      diagnosesCount: 0,
      diagnoses: [],
      leads: [],
      metrics: { lineClicks: 0, seminarClicks: 0, consultationClicks: 0 }
    };
  }
}

function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to write DB:', error);
  }
}

// Model Selection: gemini-3.5-flash for friendly personalized budgeting advice
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

async function generateAIAdvice(input: DiagnosisInput, result: DiagnosisResult): Promise<string> {
  if (!ai) {
    return '【家計防衛FPオジーからのアドバイス】ご入力ありがとうございます！現状を拝見したところ、スマホ代や保険料、サブスクなどの整理によってさらに自由に使えるお金を増やせる可能性があります。まずは削れる部分から一つずつ見直していきましょう。';
  }

  const reviewTimeLabel = {
    within_half_year: '半年以内',
    within_1_year: '1年以内',
    within_3_years: '3年以内',
    over_3_years: '3年以上前',
    dont_remember: '覚えていない'
  }[input.lastReviewTime] || '不明';

  const concernLabel = {
    phone: 'スマホ代',
    insurance: '保険料',
    internet: 'ネット代',
    subscription: 'サブスク',
    utility: '光熱費',
    whole: '家計全体',
    dont_know: 'よくわからない'
  }[input.mainConcern] || '家計全体';

  const prompt = `あなたは「家計防衛FPオジー（合同会社AVANTIS代表）」として、温かく、信頼感があり、売り込みを一切感じさせないプロのファイナンシャルプランナーの人格で、診断結果に基づいた個別の家計アドバイスを作成してください。

【ユーザー情報】
・家族人数: ${input.familySize}人
・毎月のスマホ代合計: ${input.phoneCost.toLocaleString()}円
・毎月の自宅インターネット代: ${input.internetCost.toLocaleString()}円
・毎月の保険料合計: ${input.insuranceCost.toLocaleString()}円
・毎月のサブスク代: ${input.subscriptionCost.toLocaleString()}円
・毎月の電気代: ${input.electricityCost.toLocaleString()}円
・毎月のガス代: ${input.gasCost.toLocaleString()}円
・毎月のその他固定費: ${input.otherCost.toLocaleString()}円
・最後に見直した時期: ${reviewTimeLabel}
・今一番気になっているもの: ${concernLabel}

【診断結果】
・家計防衛スコア: ${result.score}点 / 100点 (判定: ${result.scoreLabel})
・月間改善余地: ${result.monthlySavings.toLocaleString()}円
・年間可処分所得増額イメージ: ${result.annualSavings.toLocaleString()}円
・削減額の大きい項目TOP3:
${result.rankings.map((r, i) => `  ${i + 1}位. ${r.categoryLabel} (月約 ${r.savings.toLocaleString()}円削減の可能性)`).join('\n')}

【アドバイス作成時の条件】
1. 一人称は「オジー」または「私」としてください（親しみやすく、かつ信頼される40代以降のベテランFP風）。
2. 家計を脅かす「高い固定費」に対して、「安くしろ」と煽るのではなく、「現状を整理して、可処分所得（自由に使えるお金）に気づいてもらうこと」を最重要としてください。
3. 削減可能額は、断定する表現（「必ず安くなる」など）は絶対に使わず、「〜の可能性があります」「〜の目安です」と濁してください。
4. 特にユーザーが「一番気になっているもの（${concernLabel}）」に触れ、寄り添ってください。
5. 長さは250〜350文字程度。分かりやすい丁寧な日本語で、段落を入れて読みやすくしてください。
6. 怪しい投資や副業、特定の保険商品を無理に売り込むニュアンスは一切排除してください。まずは「自分の家計を一度きれいに整理・可視化することが大切」という結論に繋げてください。
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });
    return response.text || '診断ありがとうございました。一度整理してみましょう！';
  } catch (error) {
    console.error('Gemini API generate content error:', error);
    return '【家計防衛FPオジーからのアドバイス】ご入力ありがとうございます！診断結果の通り、家計の中で特にスマートフォンのプランや保険料の保障内容を見直すことで、ご家族の自由に使えるお金をしっかり増やすことができる余地がございます。一人で悩まずに、まずは売り込みなしで現状を一緒に整理してみませんか？';
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // 1. Diagnosis Calculation API
  app.post('/api/diagnose', async (req, res) => {
    try {
      const input: DiagnosisInput = req.body;
      
      // Calculate savings for each category
      const breakdown: SavingsDetail[] = [];
      
      // Base variables
      const familySize = Math.max(1, input.familySize || 1);
      
      // 1. Mobile Phone
      // 1人あたり5000円超で余地あり。家族人数 * 3000円を目安とし、差分を削減余地とする。
      const phoneThresholdPerPerson = 5000;
      const phoneTargetPerPerson = 3000;
      let phoneSavings = 0;
      const isPhoneEligible = (input.phoneCost / familySize) > phoneThresholdPerPerson;
      if (isPhoneEligible) {
        phoneSavings = Math.max(0, input.phoneCost - (familySize * phoneTargetPerPerson));
        // Reality check adjustment: max savings limit (e.g. 80% of current cost)
        phoneSavings = Math.min(phoneSavings, Math.round(input.phoneCost * 0.7));
      }
      breakdown.push({
        category: 'phone',
        categoryLabel: 'スマホ代',
        current: input.phoneCost,
        estimated: input.phoneCost - phoneSavings,
        savings: phoneSavings,
        reason: isPhoneEligible 
          ? `格安SIMや新プランなど、家族構成に応じた最適な選択肢に変えるだけで、月額の大幅なスリム化が期待できます。`
          : `今のところ十分適正な水準ですが、細かなオプションの解約等でもう少し節約できる余地があるかもしれません。`
      });

      // 2. Internet
      // 5500円超で余地あり。1000円〜3000円軽減目安
      let internetSavings = 0;
      if (input.internetCost > 5500) {
        internetSavings = Math.min(Math.max(1000, Math.round(input.internetCost - 4500)), 3000);
      }
      breakdown.push({
        category: 'internet',
        categoryLabel: '自宅ネット代',
        current: input.internetCost,
        estimated: input.internetCost - internetSavings,
        savings: internetSavings,
        reason: input.internetCost > 5500
          ? `スマホとのセット割の適用やプロバイダ回線種別の相談で、年間1万円〜3万円近く節約できる余地があります。`
          : `標準的な料金に収まっています。スマホキャリアとの合わせ技で、さらにお得になる可能性もあります。`
      });

      // 3. Insurance
      // 世帯月額20,000円超で余地。10〜30%削減目安
      let insuranceSavings = 0;
      if (input.insuranceCost > 20000) {
        // Find midpoint of 10% - 30% depending on size
        insuranceSavings = Math.round(input.insuranceCost * 0.2);
      } else if (input.insuranceCost > 10000) {
        insuranceSavings = Math.round(input.insuranceCost * 0.1);
      }
      breakdown.push({
        category: 'insurance',
        categoryLabel: '保険料合計',
        current: input.insuranceCost,
        estimated: input.insuranceCost - insuranceSavings,
        savings: insuranceSavings,
        reason: input.insuranceCost > 20000
          ? `保障の「重複」を削り、本当に必要な保障だけに整理することで、保障内容を落とさずに保険料だけを下げられる好例です。`
          : `特約の付けすぎ、または古い保障のまま更新時期を迎える前などのタイミングで、無駄をそぎ落とす余地があります。`
      });

      // 4. Subscriptions
      // 3000円超で余地。現在の20%〜50%
      let subSavings = 0;
      if (input.subscriptionCost > 3000) {
        subSavings = Math.round(input.subscriptionCost * 0.35); // 35% reduction estimate
      }
      breakdown.push({
        category: 'subscription',
        categoryLabel: 'サブスク代',
        current: input.subscriptionCost,
        estimated: input.subscriptionCost - subSavings,
        savings: subSavings,
        reason: input.subscriptionCost > 3000
          ? `使っていない、または登録したまま忘れている契約が眠っていませんか？まずは月1回の利用確認が効果大です。`
          : `無駄なく契約されていますが、たまに見直して不要なものはこまめに解約することをおすすめします。`
      });

      // 5. Utilities (Electricity & Gas)
      // 合計の5%〜10%
      let utilitySavings = 0;
      const combinedUtility = input.electricityCost + input.gasCost;
      if (combinedUtility > 15000) {
        utilitySavings = Math.round(combinedUtility * 0.08); // 8% reduction
      } else if (combinedUtility > 8000) {
        utilitySavings = Math.round(combinedUtility * 0.05); // 5%
      }
      breakdown.push({
        category: 'utility',
        categoryLabel: '光熱費 (電気・ガス)',
        current: combinedUtility,
        estimated: combinedUtility - utilitySavings,
        savings: utilitySavings,
        reason: combinedUtility > 15000
          ? `新電力・新ガス会社への切り替えや、季節に合わせた料金プランの変更を一度シミュレーションする価値があります。`
          : `無理な節電よりも、根本のガス・電気会社セットプラン適用などを探ることでストレスなく数%削減できる余地があります。`
      });

      // 6. Others
      // 10%〜20%
      let otherSavings = 0;
      if (input.otherCost > 0) {
        otherSavings = Math.round(input.otherCost * 0.15); // 15% reduction
      }
      breakdown.push({
        category: 'other',
        categoryLabel: 'その他固定費',
        current: input.otherCost,
        estimated: input.otherCost - otherSavings,
        savings: otherSavings,
        reason: input.otherCost > 0
          ? `ジム、習い事、使用頻度の減った会費など、ライフスタイルの変化に合わせて精査をしてみましょう。`
          : `余計な支出が発生していない状態です。現状維持で家計防衛力が高いと言えます。`
      });

      // Adjust based on last review time
      // 3年以上、または覚えていない場合は、全体の改善余地に上振れ補正（+5~10%）
      let timeMultiplier = 1.0;
      if (input.lastReviewTime === 'over_3_years' || input.lastReviewTime === 'dont_remember') {
        timeMultiplier = 1.12; // 12% boost to potential savings
      } else if (input.lastReviewTime === 'within_3_years') {
        timeMultiplier = 1.05;
      }
      
      let monthlySavings = 0;
      breakdown.forEach(item => {
        // Appy multiplier to savings potential
        if (item.savings > 0) {
          item.savings = Math.round(item.savings * timeMultiplier);
          // Keep it logical
          if (item.savings > item.current) item.savings = item.current;
          item.estimated = item.current - item.savings;
        }
        monthlySavings += item.savings;
      });

      const annualSavings = monthlySavings * 12;

      // Score Calculation
      // 100点満点から、無駄な余地が多いほど下がる。
      // 固定費合計に対する無駄の比率
      const totalCurrentFixedCosts = input.phoneCost + input.internetCost + input.insuranceCost + input.subscriptionCost + input.electricityCost + input.gasCost + input.otherCost;
      let ratioOfWaste = totalCurrentFixedCosts > 0 ? (monthlySavings / totalCurrentFixedCosts) : 0;
      
      // Let's create an elegant scoring mechanism
      // 100から無駄の比率(100%基準 = 70点マイナス、など)で引く
      let score = 100 - Math.round(ratioOfWaste * 120);
      
      // Caps
      score = Math.max(15, Math.min(98, score)); // 最高の無駄なしでもFPのチェック考慮して最高98点、最低でも15点

      let scoreLabel = '';
      let scoreColor = '';
      if (score >= 80) {
        scoreLabel = 'かなり整っています';
        scoreColor = '#10B981'; // green
      } else if (score >= 60) {
        scoreLabel = '改善余地があります';
        scoreColor = '#3B82F6'; // blue
      } else if (score >= 40) {
        scoreLabel = '一度見直する価値があります';
        scoreColor = '#F59E0B'; // orange
      } else {
        scoreLabel = '早めの固定費整理がおすすめです';
        scoreColor = '#EF4444'; // red
      }

      // Ranking
      const rankings = [...breakdown]
        .filter(item => item.savings > 0)
        .sort((a, b) => b.savings - a.savings)
        .slice(0, 3)
        .map(item => ({
          categoryLabel: item.categoryLabel,
          savings: item.savings
        }));

      // Usage Image
      let futureUse = '';
      if (annualSavings >= 300000) {
        futureUse = '家族旅行・教育費・貯蓄に大きな余裕が生まれる可能性があります';
      } else if (annualSavings >= 150000) {
        futureUse = '新NISAや将来の備え、教育投資などにしっかり回せる原資になります';
      } else if (annualSavings >= 100000) {
        futureUse = 'お子さまの習い事、教育費、または少し贅沢な家族時間の資金に';
      } else {
        futureUse = '週末の小さな家族のディナー、少し豊かな外食や日帰り温泉にピッタリ';
      }

      const rawResult: DiagnosisResult = {
        score,
        scoreLabel,
        scoreColor,
        monthlySavings,
        annualSavings,
        savingsBreakdown: breakdown,
        rankings,
        futureUse
      };

      // Call Gemini for unique personalized advice
      const aiComment = await generateAIAdvice(input, rawResult);
      const finalResult = { ...rawResult, aiComment };

      // Save to server database
      const dbData = readDB();
      dbData.diagnosesCount = (dbData.diagnosesCount || 0) + 1;
      dbData.diagnoses.push({
        id: `diag_${Date.now()}`,
        createdAt: new Date().toISOString(),
        input,
        result: {
          score,
          monthlySavings,
          annualSavings,
          mainConcern: input.mainConcern
        }
      });
      // Keep only last 1000 diagnoses in text history to save space
      if (dbData.diagnoses.length > 1000) {
        dbData.diagnoses.shift();
      }
      writeDB(dbData);

      res.json(finalResult);
    } catch (error) {
      console.error('Diagnosis handler error:', error);
      res.status(500).json({ error: '診断処理中にエラーが発生しました。' });
    }
  });

  // 2. Click Metrics Tracker
  app.post('/api/metrics/click', (req, res) => {
    try {
      const { type } = req.body;
      const dbData = readDB();
      
      if (!dbData.metrics) {
        dbData.metrics = { lineClicks: 0, seminarClicks: 0, consultationClicks: 0 };
      }

      if (type === 'line') {
        dbData.metrics.lineClicks = (dbData.metrics.lineClicks || 0) + 1;
      } else if (type === 'seminar') {
        dbData.metrics.seminarClicks = (dbData.metrics.seminarClicks || 0) + 1;
      } else if (type === 'consult') {
        dbData.metrics.consultationClicks = (dbData.metrics.consultationClicks || 0) + 1;
      }

      writeDB(dbData);
      res.json({ success: true, metrics: dbData.metrics });
    } catch (error) {
      console.error('Metrics tracker error:', error);
      res.status(500).json({ error: '計測に失敗しました。' });
    }
  });

  // 3. Save Lead / Consultation Booking
  app.post('/api/leads', (req, res) => {
    try {
      const leadInput = req.body;
      const dbData = readDB();

      const newLead = {
        id: `lead_${Date.now()}`,
        createdAt: new Date().toISOString(),
        name: leadInput.name,
        email: leadInput.email || '',
        phone: leadInput.phone || '',
        message: leadInput.message || '',
        contactType: leadInput.contactType || 'free_consult',
        diagnosisInput: leadInput.diagnosisInput || null,
        diagnosisResult: leadInput.diagnosisResult || null
      };

      dbData.leads = dbData.leads || [];
      dbData.leads.push(newLead);
      writeDB(dbData);

      res.json({ success: true, leadId: newLead.id });
    } catch (error) {
      console.error('Failed to save lead:', error);
      res.status(500).json({ error: 'お申し込み処理中にエラーが発生しました。' });
    }
  });

  // 4. Admin Authentication
  app.post('/api/admin/auth', (req, res) => {
    const { password } = req.body;
    // Simple secure FP pass: "avant072" or "ojifp77" or "defense2026"
    if (password === 'defense2026' || password === 'avant072') {
      res.json({ authenticated: true });
    } else {
      res.status(401).json({ authenticated: false, error: 'パスワードが正しくありません' });
    }
  });

  // 5. Admin Stats API
  app.post('/api/admin/stats', (req, res) => {
    const { password } = req.body;
    if (password === 'defense2026' || password === 'avant072') {
      const dbData = readDB();
      res.json({
        totalDiagnosesCount: dbData.diagnosesCount || dbData.diagnoses.length,
        totalLeadsCount: (dbData.leads || []).length,
        leads: dbData.leads || [],
        metrics: dbData.metrics || { lineClicks: 0, seminarClicks: 0, consultationClicks: 0 }
      });
    } else {
      res.status(412).json({ error: '認証エラー' });
    }
  });

  // 6. CSV Export API
  app.post('/api/admin/export-csv', (req, res) => {
    const { password } = req.body;
    if (password !== 'defense2026' && password !== 'avant072') {
      return res.status(401).send('認証エラー');
    }

    const dbData = readDB();
    const leads = dbData.leads || [];

    // Construct UTF-8 BOM CSV
    const csvHeaders = 'ID,申込日時,お名前,メールアドレス,電話番号,相談種別,メッセージ,防衛スコア,月間改善見込み,年間改善見込み,一番の悩み\n';
    
    const csvRows = leads.map((lead: any) => {
      const id = lead.id;
      const date = lead.createdAt ? new Date(lead.createdAt).toLocaleString('ja-JP') : '';
      const name = `"${(lead.name || '').replace(/"/g, '""')}"`;
      const email = `"${(lead.email || '').replace(/"/g, '""')}"`;
      const phone = `"${(lead.phone || '').replace(/"/g, '""')}"`;
      
      let typeLabel = '個別相談';
      if (lead.contactType === 'line_consult') typeLabel = 'LINE相談';
      if (lead.contactType === 'seminar') typeLabel = 'セミナー申込';
      
      const message = `"${(lead.message || '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
      const score = lead.diagnosisResult?.score || '-';
      const monthly = lead.diagnosisResult?.monthlySavings || '-';
      const annual = lead.diagnosisResult?.annualSavings || '-';
      
      const concernMap: any = {
        phone: 'スマホ代',
        insurance: '保険料',
        internet: 'ネット代',
        subscription: 'サブスク',
        utility: '光熱費',
        whole: '家計全体',
        dont_know: 'よくわからない'
      };
      const concern = lead.diagnosisInput?.mainConcern ? (concernMap[lead.diagnosisInput.mainConcern] || lead.diagnosisInput.mainConcern) : '-';

      return `${id},${date},${name},${email},${phone},${typeLabel},${message},${score},${monthly},${annual},${concern}`;
    }).join('\n');

    const csvContent = '\ufeff' + csvHeaders + csvRows; // UTF-8 BOM
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=kakei_defense_leads.csv');
    res.status(200).send(csvContent);
  });

  // Client Side Build & Live reload
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serving built production static assets
    app.use(express.static(path.resolve(resolvedDir, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(resolvedDir, 'dist/index.html'));
    });
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server is running at http://0.0.0.0:${port}`);
  });
}

startServer();
