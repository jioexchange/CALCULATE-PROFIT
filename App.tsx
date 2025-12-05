
import React, { useState, useCallback } from 'react';
import { 
  Calculator, 
  Languages, 
  Share2, 
  Settings,
  Table,
  CheckCircle2,
  Send
} from 'lucide-react';
import { CalculationResult, Currency, ChartDataPoint } from './types';
import { ResultChart } from './components/Charts';
import { Button, Input, Card } from './components/UI';

// --- Constants & Translations ---
const CURRENCIES: Record<Currency, string> = {
  INR: '₹',
  PKR: '₨',
  PAL: 'P', // Placeholder symbol for Palestine
};

const CURRENCY_LABELS: Record<Currency, string> = {
  INR: 'India',
  PKR: 'Pakistan',
  PAL: 'Palestine',
};

const TEXT = {
  en: {
    title: "CALCULATE PROFIT",
    labels: { amount: "Amount", rate: "Percentage (%)", calculate: "CALCULATE", clear: "RESET", share: "SHARE", tax: "Tax / Fees (%)" },
    results: { net: "NET VALUE", profit: "GROSS PROFIT", invested: "INVESTED", loss: "TOTAL LOSS", tax: "TAX / FEES", netProfit: "NET PROFIT" },
    compare: "SCENARIO COMPARE",
    save: "SAVE",
    mode_profit: "PROFIT",
    mode_loss: "LOSS",
  },
  hi: {
    title: "मुनाफा गणना",
    labels: { amount: "राशि", rate: "प्रतिशत (%)", calculate: "गणना करें", clear: "रीसेट", share: "साझा करें", tax: "कर / शुल्क (%)" },
    results: { net: "शुद्ध राशि", profit: "सकल लाभ", invested: "निवेशित", loss: "कुल हानि", tax: "कर / शुल्क", netProfit: "शुद्ध लाभ" },
    compare: "तुलना करें",
    save: "सहेजें",
    mode_profit: "लाभ",
    mode_loss: "हानि",
  },
  ur: {
    title: "منافع کا حساب",
    labels: { amount: "رقم", rate: "فیصد (%)", calculate: "حساب لگائیں", clear: "ری سیٹ", share: "شیئر کریں", tax: "ٹیکس / فیس (%)" },
    results: { net: "کل رقم", profit: "مجموعی منافع", invested: "سرمایہ کاری", loss: "کل نقصان", tax: "ٹیکس / فیس", netProfit: "خالص منافع" },
    compare: "موازنہ",
    save: "محفوظ کریں",
    mode_profit: "منافع",
    mode_loss: "نقصان",
  }
};

const App: React.FC = () => {
  // --- State ---
  const [currency, setCurrency] = useState<Currency>('INR');
  const [lang, setLang] = useState<'en' | 'hi' | 'ur'>('en');
  
  // Inputs
  const [amount, setAmount] = useState<string>('');
  const [rate, setRate] = useState<string>('');
  const [tax, setTax] = useState<string>('');
  const [isLoss, setIsLoss] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Results
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);

  const t = TEXT[lang];
  const symbol = CURRENCIES[currency];
  const isRTL = lang === 'ur';

  // --- Handlers ---

  const switchLanguage = () => {
    if (lang === 'en') setLang('hi');
    else if (lang === 'hi') setLang('ur');
    else setLang('en');
  };

  const handleCalculate = useCallback(() => {
    const pAmount = parseFloat(amount);
    const pRate = parseFloat(rate);
    const pTax = parseFloat(tax) || 0;

    if (isNaN(pAmount) || isNaN(pRate)) return;

    const timestamp = Date.now();

    // Calculation Logic
    const multiplier = isLoss ? -1 : 1;
    const profitOrLoss = pAmount * (pRate / 100) * multiplier;
    
    // Tax is usually applied on Profit. If Loss, tax is 0.
    const taxAmount = (!isLoss && profitOrLoss > 0) ? profitOrLoss * (pTax / 100) : 0;
    
    const netProfit = profitOrLoss - taxAmount;
    const total = pAmount + netProfit;
    
    const res: CalculationResult = {
      id: timestamp.toString(),
      date: timestamp,
      mode: 'PROFIT_LOSS',
      currency,
      inputs: { amount: pAmount, rate: pRate, isLoss, taxRate: pTax },
      outputs: {
        totalValue: total,
        profitOrLossAmount: Math.abs(profitOrLoss),
        taxAmount,
        netProfit: netProfit,
        investedAmount: pAmount,
        roi: (netProfit / pAmount) * 100
      }
    };

    const charts: ChartDataPoint[] = [
      { name: 'Start', value: pAmount, invested: pAmount },
      { name: 'End', value: total, invested: pAmount }
    ];

    setResult(res);
    setChartData(charts);

  }, [amount, rate, isLoss, currency, tax]);

  const handleClear = () => {
    setAmount('');
    setRate('');
    setTax('');
    setResult(null);
    setChartData([]);
  };

  const handleShare = async () => {
    if (!result) return;
    const text = `ProfitCalc: ${result.inputs.isLoss ? 'Loss' : 'Profit'} of ${symbol}${result.outputs.profitOrLossAmount.toFixed(2)}. Net: ${symbol}${result.outputs.totalValue.toFixed(2)}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'My Calculation',
          text: text,
          url: window.location.href
        });
      } else {
        await navigator.clipboard.writeText(text);
        alert('Copied to clipboard!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat(lang === 'hi' ? 'en-IN' : 'en-US', {
      maximumFractionDigits: 2
    }).format(num);
  };

  // Compare Table Component
  const CompareTable = () => {
    if (!result || isLoss) return null;
    
    const currentR = result.inputs.rate;
    // Generate comparison steps
    const steps = [
      Math.max(1, Math.floor(currentR * 0.5)), 
      currentR, 
      Math.ceil(currentR * 1.5),
      Math.ceil(currentR * 2)
    ];
    const uniqueSteps = Array.from(new Set(steps)).sort((a,b) => a-b);

    return (
      <div className="mt-8 pt-6 border-t border-emerald-800">
        <div className="flex items-center gap-2 mb-4">
          <Table className="w-5 h-5 text-emerald-400" />
          <h3 className="text-sm font-bold text-emerald-100 uppercase tracking-widest">{t.compare}</h3>
        </div>
        <div className="overflow-x-auto rounded-xl border border-emerald-800 shadow-inner bg-black/20">
          <table className="w-full text-sm text-left text-emerald-100">
            <thead className="bg-emerald-900/50 text-xs uppercase text-emerald-400 font-bold tracking-wider">
              <tr>
                <th className="px-4 py-3">Rate</th>
                <th className="px-4 py-3">Profit</th>
                <th className="px-4 py-3">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-800/50">
              {uniqueSteps.map(r => {
                const profit = result.inputs.amount * (r / 100);
                const tx = result.inputs.taxRate ? profit * (result.inputs.taxRate/100) : 0;
                const netP = profit - tx;
                const total = result.inputs.amount + netP;
                const isCurrent = r === currentR;
                
                return (
                  <tr key={r} className={`${isCurrent ? 'bg-emerald-500/20' : ''} hover:bg-emerald-500/10 transition-colors`}>
                    <td className="px-4 py-3 font-medium">
                      {r}% {isCurrent && <span className="ml-1 text-[9px] bg-emerald-500 text-black px-1.5 py-0.5 rounded-full font-bold">NOW</span>}
                    </td>
                    <td className="px-4 py-3 text-emerald-300">+{symbol}{formatNumber(netP)}</td>
                    <td className="px-4 py-3 font-bold text-white">{symbol}{formatNumber(total)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen p-4 md:p-8 flex flex-col items-center font-sans ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      
      {/* 3D Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
         <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-600/10 rounded-full blur-[120px]"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-teal-600/10 rounded-full blur-[120px]"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 w-full max-w-5xl flex flex-col sm:flex-row justify-between items-center mb-10 gap-6">
        <div className="flex items-center gap-4">
          {/* Logo Placeholder - User uploaded image slot */}
          <div className="bg-gradient-to-br from-emerald-400 to-teal-600 p-1 rounded-2xl shadow-lg shadow-emerald-500/20 transform hover:scale-105 transition-transform overflow-hidden w-16 h-16 flex items-center justify-center">
             <img 
               src="https://cdn-icons-png.flaticon.com/512/3135/3135706.png" 
               alt="Logo" 
               className="w-full h-full object-cover rounded-xl"
             />
          </div>
          <div>
            <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-emerald-200 tracking-tighter drop-shadow-sm uppercase">
              {t.title}
            </h1>
            <p className="text-emerald-400 text-[10px] font-bold tracking-[0.3em] uppercase opacity-80">OWNER (FARAKAT)</p>
          </div>
        </div>

        <div className="flex gap-3 items-center bg-black/30 p-1.5 rounded-2xl shadow-inner border border-white/5 backdrop-blur-md">
          <select 
            value={currency} 
            onChange={(e) => setCurrency(e.target.value as Currency)}
            className="bg-transparent border-none text-sm font-bold text-white focus:ring-0 cursor-pointer pl-3 pr-8 py-1.5 hover:text-emerald-300 transition-colors"
          >
            {Object.keys(CURRENCIES).map(c => (
              <option key={c} value={c} className="bg-emerald-900 text-white">
                {CURRENCY_LABELS[c as Currency]}
              </option>
            ))}
          </select>

          <div className="w-px h-6 bg-white/20 mx-1"></div>

          <button onClick={switchLanguage} className="p-2 rounded-xl hover:bg-white/10 text-emerald-200 hover:text-white transition-all active:scale-95 flex items-center gap-1 font-bold text-xs uppercase">
            <Languages className="w-4 h-4" /> 
            <span>{lang === 'en' ? 'ENG' : lang === 'hi' ? 'HIN' : 'URD'}</span>
          </button>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Input Form */}
        <section className="lg:col-span-1 space-y-6">
          <Card className="p-6">
            {/* Profit / Loss Toggle Switch */}
            <div className="flex bg-black/30 p-1.5 rounded-xl mb-6 shadow-inner border border-white/5 relative z-10">
              <button 
                onClick={() => setIsLoss(false)} 
                className={`flex-1 py-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${!isLoss ? 'bg-emerald-600 text-white shadow-lg' : 'text-emerald-500 hover:bg-white/5'}`}
              >
                {t.mode_profit}
              </button>
              <button 
                onClick={() => setIsLoss(true)} 
                className={`flex-1 py-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${isLoss ? 'bg-red-600 text-white shadow-lg' : 'text-emerald-500 hover:bg-white/5'}`}
              >
                {t.mode_loss}
              </button>
            </div>

            {/* Inputs */}
            <div className="space-y-6">
              <Input 
                label={t.labels.amount}
                type="number" 
                value={amount} 
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                rightElement={symbol}
                className="font-mono text-xl tracking-tight"
                autoFocus
              />

              <div className="space-y-3">
                <Input 
                  label={t.labels.rate}
                  type="number"
                  value={rate}
                  onChange={e => setRate(e.target.value)}
                  placeholder="0.00"
                  rightElement="%"
                />
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  step="1"
                  value={rate || 0} 
                  onChange={e => setRate(e.target.value)}
                  className={`w-full h-1.5 rounded-full appearance-none cursor-pointer transition-all ${isLoss ? 'accent-red-500 bg-red-900/30' : 'accent-emerald-500 bg-emerald-900/30'}`}
                />
              </div>

              {/* Advanced Toggle */}
              <div>
                <button 
                  onClick={() => setShowAdvanced(!showAdvanced)} 
                  className={`w-full flex items-center justify-center gap-2 text-[10px] uppercase font-bold py-2 transition-colors tracking-widest ${isLoss ? 'text-red-400 hover:text-red-300' : 'text-emerald-500 hover:text-emerald-300'}`}
                >
                  <Settings className="w-3 h-3" />
                  {showAdvanced ? 'Hide Fees' : 'Add Tax / Fees'}
                </button>
                
                {showAdvanced && (
                   <div className="animate-in fade-in slide-in-from-top-2 duration-300 pt-2">
                     <Input 
                       label={t.labels.tax}
                       type="number"
                       value={tax}
                       onChange={e => setTax(e.target.value)}
                       placeholder="0"
                       rightElement="%"
                     />
                   </div>
                )}
              </div>

              <div className="pt-2 flex gap-3">
                <Button 
                  className={`flex-1 text-base ${isLoss ? 'bg-gradient-to-b from-red-500 to-red-700 border-red-400 shadow-red-900/50 hover:to-red-500' : 'bg-gradient-to-b from-emerald-500 to-emerald-700 border-emerald-400 shadow-emerald-900/50 hover:to-emerald-500'}`} 
                  onClick={handleCalculate} 
                  icon={Calculator}
                >
                  {t.labels.calculate}
                </Button>
                <Button variant="ghost" onClick={handleClear} className="px-3">
                  {t.labels.clear}
                </Button>
              </div>
            </div>
          </Card>
          
        </section>

        {/* Right Column: Results & Visualization */}
        <section className="lg:col-span-2 space-y-6">
          {result ? (
            <Card className={`p-6 md:p-8 border-t-4 h-full relative overflow-hidden ${isLoss ? 'border-red-500' : 'border-emerald-400'}`}>
                {/* Background glow effect inside card */}
                <div className={`absolute top-0 right-0 w-64 h-64 blur-[80px] rounded-full pointer-events-none ${isLoss ? 'bg-red-600/10' : 'bg-emerald-500/10'}`}></div>

                <div className="relative z-10">
                    <div className="flex flex-col sm:flex-row justify-between items-start mb-8 gap-4">
                        <div>
                            <p className={`text-xs font-bold uppercase tracking-[0.2em] mb-2 ${isLoss ? 'text-red-400' : 'text-emerald-400'}`}>
                                {t.results.net}
                            </p>
                            <div className="text-5xl sm:text-6xl font-black text-white tracking-tighter drop-shadow-lg">
                                {symbol}{formatNumber(result.outputs.totalValue)}
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="secondary" className="p-0 w-10 h-10 rounded-full flex items-center justify-center" onClick={handleShare} title={t.labels.share}>
                                <Share2 className="w-5 h-5" />
                            </Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-5 bg-black/20 rounded-2xl mb-8 border border-white/5 shadow-inner">
                        <div className="p-2">
                            <span className="text-[10px] uppercase tracking-wider text-emerald-500 block mb-1 font-bold">{t.results.invested}</span>
                            <span className="text-xl font-bold text-white">
                                {symbol}{formatNumber(result.outputs.investedAmount)}
                            </span>
                        </div>
                        <div className="p-2 border-l border-white/5 pl-4">
                            <span className={`text-[10px] uppercase tracking-wider block mb-1 font-bold ${isLoss ? 'text-red-400' : 'text-emerald-500'}`}>
                                {isLoss ? t.results.loss : t.results.profit}
                            </span>
                            <span className={`text-xl font-bold ${isLoss ? 'text-red-400' : 'text-emerald-300'}`}>
                                {isLoss ? '-' : '+'}{symbol}{formatNumber(result.outputs.profitOrLossAmount)}
                            </span>
                        </div>
                        {result.outputs.taxAmount && result.outputs.taxAmount > 0 ? (
                        <div className="p-2 border-l border-white/5 pl-4">
                            <span className="text-[10px] uppercase tracking-wider text-emerald-500 block mb-1 font-bold">{t.results.tax}</span>
                            <span className="text-xl font-bold text-red-300/80">
                            -{symbol}{formatNumber(result.outputs.taxAmount)}
                            </span>
                        </div>
                        ) : null}
                        <div className="p-2 border-l border-white/5 pl-4">
                            <span className="text-[10px] uppercase tracking-wider text-emerald-500 block mb-1 font-bold">ROI</span>
                            <span className={`text-xl font-bold ${isLoss ? 'text-red-400' : 'text-emerald-300'}`}>
                                {isLoss ? '-' : '+'}{result.inputs.rate}%
                            </span>
                        </div>
                    </div>

                    {/* Chart */}
                    <div className="pt-2">
                        <h4 className="text-[10px] font-bold uppercase text-emerald-600 mb-4 tracking-widest border-b border-emerald-900 pb-2">Projection Graph</h4>
                        <ResultChart data={chartData} isDark={true} />
                    </div>

                    {/* Compare Mode */}
                    <CompareTable />
                </div>
            </Card>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-emerald-600/40 space-y-6 border-2 border-dashed border-emerald-900 rounded-3xl p-12 bg-black/10">
               <div className="p-6 bg-emerald-900/30 rounded-full shadow-lg shadow-emerald-900/50">
                 <Calculator className="w-16 h-16 text-emerald-700/50" />
               </div>
               <div className="text-center">
                 <h3 className="text-xl font-bold text-emerald-100/50">Calculate Profit</h3>
                 <p className="text-sm mt-2 text-emerald-600/60 max-w-xs mx-auto">Enter amount and percentage to see profit, loss and tax calculations instantly.</p>
               </div>
               <div className="flex gap-6 text-[10px] text-emerald-800 uppercase tracking-[0.2em] font-bold">
                  <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Offline</span>
                  <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Fast</span>
                  <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> No Ads</span>
               </div>
            </div>
          )}
        </section>

      </main>

      <footer className="w-full max-w-5xl mt-12 text-center text-[10px] text-emerald-800 uppercase tracking-widest pb-8 pt-8 border-t border-emerald-900/30">
         <p>© 2024 Calculate Profit.</p>
      </footer>

      {/* Telegram Floating Action Button */}
      <a 
        href="https://t.me/EARNEASY_2025" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#2AABEE] to-[#229ED9] text-white shadow-lg shadow-blue-500/40 hover:scale-105 hover:shadow-blue-500/60 transition-all duration-300 border border-white/10 group font-bold tracking-wide text-sm"
      >
        <Send className="w-5 h-5 transform -rotate-6 group-hover:rotate-0 transition-transform fill-white/20" />
        <span>JOIN TELEGRAM</span>
      </a>
    </div>
  );
};

export default App;
