'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

function ResumeModal({ resume, onClose }: { resume: Resume; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 border border-gray-800 rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <div>
            <p className="font-semibold">Currículo</p>
            <p className="text-xs text-gray-500 mt-0.5">{new Date(resume.createdAt).toLocaleDateString('pt-BR')}</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors text-xl leading-none">×</button>
        </div>

        {resume.skills && resume.skills.length > 0 && (
          <div className="px-5 py-3 border-b border-gray-800 flex flex-wrap gap-1.5">
            {resume.skills.map((skill) => (
              <span key={skill} className="text-xs bg-blue-900/40 text-blue-300 px-2 py-0.5 rounded">{skill}</span>
            ))}
          </div>
        )}

        <div className="overflow-y-auto px-5 py-4">
          <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">{resume.content}</pre>
        </div>
      </div>
    </div>
  );
}

interface Resume {
  id: string;
  content: string;
  skills: string[];
  createdAt: string;
}

interface MatchBreakdown {
  matched: string[];
  missing: string[];
  summary: string;
}

interface Application {
  id: string;
  jobId: string;
  matchScore: number | null;
  matchBreakdown: MatchBreakdown | null;
}

interface Job {
  id: string;
  title: string;
  seniority: string | null;
  extractedSkills: string[] | null;
  createdAt: string;
}

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null)
    return <span className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded-full">Calculando...</span>;
  const color = score >= 70 ? 'text-green-400 bg-green-900/30 border-green-800' : score >= 40 ? 'text-yellow-400 bg-yellow-900/30 border-yellow-800' : 'text-red-400 bg-red-900/30 border-red-800';
  return <span className={`text-sm font-bold px-3 py-1 rounded-full border ${color}`}>{score}% match</span>;
}

function DeleteButton({ onDelete }: { onDelete: () => void }) {
  const [confirming, setConfirming] = useState(false);
  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400">Confirmar?</span>
        <button onClick={onDelete} className="text-xs text-red-400 hover:text-red-300 font-medium">Sim</button>
        <button onClick={() => setConfirming(false)} className="text-xs text-gray-500 hover:text-gray-300">Não</button>
      </div>
    );
  }
  return (
    <button onClick={() => setConfirming(true)} className="text-xs text-gray-600 hover:text-red-400 transition-colors">
      Apagar
    </button>
  );
}

function EmptyState({ icon, text, link, linkText }: { icon: string; text: string; link: string; linkText: string }) {
  return (
    <div className="text-center py-10 border border-dashed border-gray-800 rounded-xl text-gray-500">
      <p className="text-3xl mb-2">{icon}</p>
      <p className="text-sm">{text}</p>
      <Link href={link} className="text-blue-400 text-sm hover:underline mt-1 inline-block">{linkText}</Link>
    </div>
  );
}

function JobCard({
  job,
  application,
  hasResume,
  onMatch,
  onDeleteJob,
  onDeleteApplication,
  onScoreUpdate,
}: {
  job: Job;
  application: Application | null;
  hasResume: boolean;
  onMatch: (jobId: string) => Promise<Application>;
  onDeleteJob: (id: string) => void;
  onDeleteApplication: (id: string, jobId: string) => void;
  onScoreUpdate: (applicationId: string, score: number, breakdown: MatchBreakdown | null) => void;
}) {
  const [matching, setMatching] = useState(false);

  async function handleMatch() {
    setMatching(true);
    const app = await onMatch(job.id);
    pollScore(app.id);
    setMatching(false);
  }

  function pollScore(applicationId: string) {
    const interval = setInterval(async () => {
      const { data } = await api.get(`/applications/${applicationId}`);
      if (data.matchScore !== null) {
        onScoreUpdate(applicationId, data.matchScore, data.matchBreakdown ?? null);
        clearInterval(interval);
      }
    }, 2000);
    setTimeout(() => clearInterval(interval), 30000);
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-lg">{job.title}</h3>
            {job.seniority && (
              <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded capitalize">{job.seniority}</span>
            )}
          </div>

          {job.extractedSkills && job.extractedSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {job.extractedSkills.map((skill) => (
                <span key={skill} className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded">{skill}</span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-600 mt-2">Extraindo skills com IA...</p>
          )}
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          {application ? (
            <>
              <ScoreBadge score={application.matchScore} />
              <button
                onClick={() => onDeleteApplication(application.id, job.id)}
                className="text-xs text-gray-600 hover:text-yellow-400 transition-colors"
              >
                Refazer análise
              </button>
            </>
          ) : (
            <button
              onClick={handleMatch}
              disabled={matching || !hasResume}
              title={!hasResume ? 'Cadastre um currículo primeiro' : ''}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed px-4 py-1.5 rounded-lg text-sm font-medium transition-colors"
            >
              {matching ? 'Analisando...' : 'Verificar Match'}
            </button>
          )}
        </div>
      </div>

      {application?.matchBreakdown && (
        <div className="mt-4 pt-4 border-t border-gray-800 space-y-3">
          <p className="text-sm text-gray-300">{application.matchBreakdown.summary}</p>
          {application.matchBreakdown.matched.length > 0 && (
            <div>
              <p className="text-xs text-green-400 font-medium mb-1.5">Você tem</p>
              <div className="flex flex-wrap gap-1.5">
                {application.matchBreakdown.matched.map((skill) => (
                  <span key={skill} className="text-xs bg-green-900/30 text-green-300 border border-green-800 px-2 py-0.5 rounded">{skill}</span>
                ))}
              </div>
            </div>
          )}
          {application.matchBreakdown.missing.length > 0 && (
            <div>
              <p className="text-xs text-red-400 font-medium mb-1.5">Você não tem</p>
              <div className="flex flex-wrap gap-1.5">
                {application.matchBreakdown.missing.map((skill) => (
                  <span key={skill} className="text-xs bg-red-900/30 text-red-300 border border-red-800 px-2 py-0.5 rounded">{skill}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-800">
        <p className="text-xs text-gray-600">{new Date(job.createdAt).toLocaleDateString('pt-BR')}</p>
        <DeleteButton onDelete={() => onDeleteJob(job.id)} />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewingResume, setViewingResume] = useState<Resume | null>(null);

  useEffect(() => {
    Promise.all([
      api.get('/jobs'),
      api.get('/resumes'),
      api.get('/applications'),
    ]).then(([jobsRes, resumesRes, appsRes]) => {
      setJobs(jobsRes.data);
      setResumes(resumesRes.data);
      setApplications(appsRes.data);
      setLoading(false);
    });
  }, []);

  async function handleMatch(jobId: string): Promise<Application> {
    const { data } = await api.post('/applications', { jobId });
    const app = { id: data.id, jobId: data.jobId, matchScore: data.matchScore, matchBreakdown: data.matchBreakdown };
    setApplications((prev) => [...prev, app]);
    return app;
  }

  function handleScoreUpdate(applicationId: string, score: number, breakdown: MatchBreakdown | null) {
    setApplications((prev) =>
      prev.map((a) => (a.id === applicationId ? { ...a, matchScore: score, matchBreakdown: breakdown } : a))
    );
  }

  async function deleteJob(id: string) {
    await api.delete(`/jobs/${id}`);
    setJobs((prev) => prev.filter((j) => j.id !== id));
    setApplications((prev) => prev.filter((a) => a.jobId !== id));
  }

  async function deleteResume(id: string) {
    await api.delete(`/resumes/${id}`);
    setResumes((prev) => prev.filter((r) => r.id !== id));
  }

  async function deleteApplication(id: string, jobId: string) {
    await api.delete(`/applications/${id}`);
    setApplications((prev) => prev.filter((a) => a.jobId !== jobId));
  }

  if (loading) return <p className="text-gray-400">Carregando...</p>;

  const hasResume = resumes.length > 0;

  return (
    <div className="space-y-10">
      {viewingResume && <ResumeModal resume={viewingResume} onClose={() => setViewingResume(null)} />}

      {/* Aviso se não tem currículo */}
      {!hasResume && (
        <div className="bg-yellow-900/20 border border-yellow-800 rounded-xl px-5 py-4 text-sm text-yellow-300">
          Cadastre seu currículo primeiro para poder verificar o match com as vagas.{' '}
          <Link href="/resumes/new" className="underline font-medium">Adicionar currículo</Link>
        </div>
      )}

      {/* Vagas */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold">Vagas</h2>
            <p className="text-sm text-gray-500 mt-0.5">Clique em "Verificar Match" para analisar a compatibilidade com seu currículo</p>
          </div>
          <Link href="/jobs/new" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            + Nova Vaga
          </Link>
        </div>

        {jobs.length === 0 ? (
          <EmptyState icon="💼" text="Nenhuma vaga cadastrada ainda." link="/jobs/new" linkText="Cadastrar primeira vaga" />
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                application={applications.find((a) => a.jobId === job.id) ?? null}
                hasResume={hasResume}
                onMatch={handleMatch}
                onDeleteJob={deleteJob}
                onDeleteApplication={deleteApplication}
                onScoreUpdate={handleScoreUpdate}
              />

            ))}
          </div>
        )}
      </section>

      {/* Currículos */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Meus Currículos</h2>
          <Link href="/resumes/new" className="text-sm text-blue-400 hover:underline">+ Novo</Link>
        </div>

        {resumes.length === 0 ? (
          <EmptyState icon="📄" text="Nenhum currículo cadastrado." link="/resumes/new" linkText="Adicionar currículo" />
        ) : (
          <div className="space-y-3">
            {resumes.map((resume) => (
              <div key={resume.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                <p className="text-sm text-gray-300 line-clamp-2">{resume.content}</p>
                {resume.skills && resume.skills.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {resume.skills.map((skill) => (
                      <span key={skill} className="text-xs bg-blue-900/40 text-blue-300 px-2 py-0.5 rounded">{skill}</span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-600 mt-2">Skills sendo extraídas pela IA...</p>
                )}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-800">
                  <p className="text-xs text-gray-600">{new Date(resume.createdAt).toLocaleDateString('pt-BR')}</p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setViewingResume(resume)}
                      className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      Ver currículo
                    </button>
                    <DeleteButton onDelete={() => deleteResume(resume.id)} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
