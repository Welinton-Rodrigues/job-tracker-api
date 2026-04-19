'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

type Mode = 'pdf' | 'text';

export default function NewResumePage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('pdf');
  const [content, setContent] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'pdf') {
        if (!file) { setError('Selecione um arquivo PDF.'); setLoading(false); return; }
        const form = new FormData();
        form.append('file', file);
        await api.post('/resumes', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/resumes', { content });
      }
      router.push('/dashboard');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Erro ao salvar currículo. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-2">Meu Currículo</h1>
      <p className="text-gray-400 mb-6">
        A IA vai extrair suas skills automaticamente para calcular o match com as vagas.
      </p>

      <div className="flex gap-2 mb-6">
        <button
          type="button"
          onClick={() => setMode('pdf')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${mode === 'pdf' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
        >
          Upload PDF
        </button>
        <button
          type="button"
          onClick={() => setMode('text')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${mode === 'text' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
        >
          Colar texto
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {mode === 'pdf' ? (
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-gray-700 rounded-xl p-10 text-center cursor-pointer hover:border-blue-500 transition-colors"
          >
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            {file ? (
              <div>
                <p className="text-green-400 font-medium">{file.name}</p>
                <p className="text-gray-500 text-sm mt-1">{(file.size / 1024).toFixed(0)} KB — clique para trocar</p>
              </div>
            ) : (
              <div>
                <p className="text-gray-300 font-medium">Clique para selecionar um PDF</p>
                <p className="text-gray-500 text-sm mt-1">Máximo 5 MB</p>
              </div>
            )}
          </div>
        ) : (
          <div>
            <label className="block text-sm text-gray-400 mb-1">Conteúdo do currículo</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Cole aqui o texto completo do seu currículo..."
              required
              rows={14}
              className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>
        )}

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
            {loading ? 'Salvando...' : 'Salvar currículo'}
          </button>
        </div>
      </form>
    </div>
  );
}
