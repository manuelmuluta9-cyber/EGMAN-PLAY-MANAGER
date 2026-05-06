import React from 'react';
import { TrendingUp, TrendingDown, Wallet, Banknote, Coffee, ChevronRight } from 'lucide-react';
import { Transacao, Maquina, Role } from '../types';
import { formatarDinheiro, obterDataHoje } from '../lib/utils';

interface Props {
  transacoes: Transacao[];
  setTelaAtual: (tela: any) => void;
  role: Role;
  podeOperar: boolean;
  apagarTransacao: (id: string, valor: number, categoria: string) => void;
  editarTransacao: (t: Transacao) => void;
  maquinas: Maquina[];
}

interface TransacaoItemProps {
  t: Transacao;
  podeOperar: boolean;
  editarTransacao: (t: Transacao) => void;
  key?: string | number;
}

function TransacaoItem({ t, podeOperar, editarTransacao }: TransacaoItemProps) {
  return (
    <div onClick={() => podeOperar && editarTransacao(t)} className={`bg-gray-900 border border-gray-800 p-3 rounded-2xl flex justify-between items-center group transition-all ${podeOperar ? 'cursor-pointer hover:bg-gray-800/80 hover:border-orange-500/50 active:scale-[0.98]' : ''}`}>
      <div className="flex items-center gap-3">
        <div className={`p-2.5 rounded-xl ${t.tipo === 'entrada' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>{t.tipo === 'entrada' ? <TrendingUp size={18} /> : <TrendingDown size={18} />}</div>
        <div>
          <p className="font-bold text-gray-200 text-sm leading-tight">{t.categoria}</p>
          <div className="flex items-center gap-2 mt-0.5"><span className="text-[10px] text-gray-500">{t.hora}</span><span className="w-1 h-1 bg-gray-700 rounded-full"></span><span className="text-[10px] text-gray-500 font-medium">{t.metodo || 'Dinheiro'}</span></div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right"><p className={`font-black text-sm ${t.tipo === 'entrada' ? 'text-emerald-400' : 'text-red-400'}`}>{t.tipo === 'entrada' ? '+' : '-'}{formatarDinheiro(t.valor)}</p></div>
        {podeOperar && <ChevronRight size={18} className="text-gray-600 group-hover:text-orange-400 transition-colors" />}
      </div>
    </div>
  );
}

export function Dashboard({ transacoes, setTelaAtual, podeOperar, editarTransacao }: Props) {
  const dataHoje = obterDataHoje();
  const transacoesHoje = transacoes.filter(t => t.data === dataHoje);
  const entradasHoje = transacoesHoje.filter(t => t.tipo === 'entrada').reduce((acc, curr) => acc + curr.valor, 0);
  const despesasHoje = transacoesHoje.filter(t => t.tipo === 'despesa').reduce((acc, curr) => acc + curr.valor, 0);
  const lucroHoje = entradasHoje - despesasHoje;
  
  const entradasCount = transacoesHoje.filter(t => t.tipo === 'entrada').length;
  const ticketMedio = entradasCount > 0 ? (entradasHoje / entradasCount) : 0;

  const seteDiasAtras = new Date(); seteDiasAtras.setDate(seteDiasAtras.getDate() - 7);
  const data7Dias = seteDiasAtras.toISOString().split('T')[0];
  const transacoes7d = transacoes.filter(t => t.data >= data7Dias);
  const lucro7d = transacoes7d.filter(t => t.tipo === 'entrada').reduce((a, b) => a + b.valor, 0) - transacoes7d.filter(t => t.tipo === 'despesa').reduce((a, b) => a + b.valor, 0);
  const mediaSemanal = lucro7d / 7;

  return (
    <div className="p-4 flex flex-col gap-4 animate-in fade-in duration-300 pb-10">
      <div className="flex justify-between items-end mb-2"><div><h2 className="text-xl font-black tracking-widest text-white uppercase">Resumo Diário</h2><p className="text-xs text-gray-500 font-medium">{dataHoje}</p></div></div>
      <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 rounded-3xl p-6 shadow-xl relative overflow-hidden">
         <div className="flex justify-between items-start mb-2"><p className="text-emerald-100 font-bold text-xs uppercase tracking-widest flex items-center gap-1"><Wallet size={14}/> Lucro Real Diário</p></div>
         <h2 className="text-4xl font-black text-white mb-2">{formatarDinheiro(lucroHoje)}</h2>
      </div> 
      <div className="grid grid-cols-2 gap-3">
         <div className="bg-gray-900 border border-gray-800 p-4 rounded-2xl shadow-sm"><p className="text-[10px] text-gray-500 font-bold uppercase mb-1">Entradas</p><p className="text-lg font-black text-emerald-400">{formatarDinheiro(entradasHoje)}</p></div>
         <div className="bg-gray-900 border border-gray-800 p-4 rounded-2xl shadow-sm"><p className="text-[10px] text-gray-500 font-bold uppercase mb-1">Despesas</p><p className="text-lg font-black text-red-400">{formatarDinheiro(despesasHoje)}</p></div>
      </div>

      <div className="grid grid-cols-2 gap-3">
         <div className="bg-gray-900/50 border border-gray-800 p-4 rounded-2xl"><p className="text-[10px] text-gray-500 font-bold uppercase mb-1">Ticket Médio (Hoje)</p><p className="text-sm font-black text-white">{formatarDinheiro(ticketMedio)}</p></div>
         <div className="bg-gray-900/50 border border-gray-800 p-4 rounded-2xl"><p className="text-[10px] text-gray-500 font-bold uppercase mb-1">Média Semanal</p><p className="text-sm font-black text-orange-400">{formatarDinheiro(mediaSemanal)}</p></div>
      </div>

      <div className="mt-2"> 
        <div className="flex justify-between items-center mb-3"><h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1"><Banknote size={14}/> Movimentos do Dia</h3><span className="text-[10px] bg-gray-800 px-2 py-1 rounded-md text-gray-300 font-bold">{transacoesHoje.length} op</span></div> 
        {transacoesHoje.length === 0 ? (<div className="text-center p-8 bg-gray-900 rounded-2xl border border-gray-800"><Coffee size={32} className="text-gray-700 mx-auto mb-3" /><p className="text-gray-500 text-sm font-medium">Caixa vazio hoje.</p></div>) : (<div className="flex flex-col gap-2">{transacoesHoje.map(t => (<TransacaoItem key={t.id} t={t} podeOperar={podeOperar} editarTransacao={editarTransacao} />))}</div>)} 
      </div> 
    </div>
  );
}
