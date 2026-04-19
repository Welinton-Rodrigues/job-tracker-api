'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function NewJobPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [applyAfter, setApplyAfter] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data: job } = await api.post('/jobs', { title, description });

      if (applyAfter) {
        await api.post('/applications', { jobId: job.id });
      }

      router.push('/dashboard');
    } catch {
      setError('Erro ao cadastrar vaga. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-2">Nova Vaga</h1>
      <p className="text-gray-400 mb-8">
        Cole a descrição da vaga. A IA vai extrair as skills automaticamente.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm text-gray-400 mb-1">Título da vaga</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Desenvolvedor Backend Pleno"
            required
            className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Descrição da vaga</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Cole aqui o texto completo da descrição da vaga..."
            required
            rows={10}
            className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 resize-none"
          />
        </div>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={applyAfter}
            onChange={(e) => setApplyAfter(e.target.checked)}
            className="w-4 h-4 accent-blue-500"
          />
          <span className="text-sm text-gray-300">Me candidatar automaticamente após cadastrar</span>
        </label>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2.5 border border-gray-700 rounded-lg text-sm hover:border-gray-500 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg py-2.5 text-sm font-medium transition-colors"
          >
            {loading ? 'Cadastrando...' : 'Cadastrar vaga'}
          </button>
        </div>
      </form>
    </div>
  );
}
