import React, { useState, useEffect, useCallback } from 'react';
import { Bot, Plus, Search, Sparkles } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/services/supabase/client';
import {
  PromptTemplateRecord,
  fetchPromptTemplates,
  createPromptTemplate,
} from '@/services/saas/riavraModulesService';

interface AiToolsPageProps {
  mode: 'seo' | 'prompts';
}

export const AiToolsPage: React.FC<AiToolsPageProps> = ({ mode }) => {
  const { user } = useAuth();
  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    '';

  const [prompts, setPrompts] = useState<PromptTemplateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // SEO Generator state
  const [seoTopic, setSeoTopic] = useState('');
  const [seoProvider, setSeoProvider] = useState<'gemini' | 'openai' | 'claude'>('gemini');
  const [seoResult, setSeoResult] = useState<string>('');
  const [generatingSeo, setGeneratingSeo] = useState(false);

  // Prompt Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('MARKETING');
  const [provider, setProvider] = useState<'gemini' | 'openai' | 'claude'>('gemini');
  const [promptText, setPromptText] = useState('');

  const loadPrompts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPrompts(await fetchPromptTemplates(effectiveOrgId));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load prompt library.');
    } finally {
      setLoading(false);
    }
  }, [effectiveOrgId]);

  useEffect(() => {
    if (mode === 'prompts') loadPrompts();
    else setLoading(false);
  }, [mode, loadPrompts]);

  const handleGenerateSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seoTopic.trim()) return;
    setGeneratingSeo(true);
    setError(null);
    setSeoResult('');
    try {
      const { data, error: fnErr } = await supabase.functions.invoke('ai-orchestrator', {
        body: {
          organizationId: effectiveOrgId,
          provider: seoProvider,
          taskType: 'SEO_BRIEF',
          prompt: `Generate SEO title tag, meta description, 8 target keywords, and H2 outline for: ${seoTopic.trim()}`,
        },
      });
      if (fnErr) {
        setError(fnErr.message || 'AI provider not configured for SEO generation.');
        return;
      }
      setSeoResult(
        typeof data?.output === 'string'
          ? data.output
          : JSON.stringify(data || { notice: 'No output returned' }, null, 2)
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'AI Orchestrator unavailable.');
    } finally {
      setGeneratingSeo(false);
    }
  };

  const handleSavePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await createPromptTemplate(effectiveOrgId, {
        title: title.trim(),
        category,
        provider,
        promptText: promptText.trim(),
      });
      if (!res.success) {
        setError(res.error || 'Could not save prompt template.');
        return;
      }
      setTitle('');
      setPromptText('');
      setIsModalOpen(false);
      await loadPrompts();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer
      title={mode === 'seo' ? 'AI SEO Assistant' : 'Prompt Library'}
      subtitle={
        mode === 'seo'
          ? 'Generate SEO briefs, keywords, and metadata through configured AI providers.'
          : 'Reusable, tenant-scoped prompt templates for Gemini, OpenAI, and Claude.'
      }
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'AI Studio', href: '/ai-assistant' },
        { label: mode === 'seo' ? 'SEO Assistant' : 'Prompt Library' },
      ]}
      actions={
        mode === 'prompts' ? (
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4" /> New Prompt Template
          </Button>
        ) : undefined
      }
    >
      {error && <ErrorState message={error} onRetry={mode === 'prompts' ? loadPrompts : undefined} />}

      {mode === 'seo' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2 text-[16px] font-bold text-[#0F172A]">
              <Search className="w-4 h-4 text-[#5B5BF6]" />
              <span>SEO Brief Generator</span>
            </div>
            <form onSubmit={handleGenerateSeo} className="space-y-4">
              <Input
                label="Target Keyword / Page Topic"
                required
                value={seoTopic}
                onChange={(e) => setSeoTopic(e.target.value)}
                placeholder="e.g., Pediatric Eye Care Specialist in Mumbai"
              />
              <Select
                label="AI Provider"
                value={seoProvider}
                onChange={(e) => setSeoProvider(e.target.value as 'gemini' | 'openai' | 'claude')}
              >
                <option value="gemini">Google Gemini</option>
                <option value="openai">OpenAI GPT</option>
                <option value="claude">Anthropic Claude</option>
              </Select>
              <Button type="submit" isLoading={generatingSeo} className="w-full">
                <Sparkles className="w-4 h-4" /> Generate SEO Brief
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-7">
            <div className="text-[14px] font-bold text-[#0F172A] mb-3">Generated SEO Output</div>
            {seoResult ? (
              <pre className="whitespace-pre-wrap text-[13px] text-[#0F172A] bg-[#F6F7FB] p-4 rounded-xl border border-[#E6E8F0]">
                {seoResult}
              </pre>
            ) : (
              <div className="py-12 text-center text-[13px] text-[#5B647A]">
                Enter a topic and select a configured AI provider to generate live SEO recommendations.
              </div>
            )}
          </Card>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 rounded-[18px] bg-white border border-[#E6E8F0] animate-pulse" />
          ))}
        </div>
      ) : prompts.length === 0 ? (
        <EmptyState
          title="No Saved Prompt Templates"
          description="Save standardized marketing, support, and SEO prompts for your organization."
          action={
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4" /> New Prompt Template
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {prompts.map((p) => (
            <Card key={p.id} hover className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-[15px] text-[#0F172A]">
                  <Bot className="w-4 h-4 text-[#5B5BF6]" />
                  <span>{p.title}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant="primary">{p.category}</Badge>
                  <Badge variant="info">{p.provider}</Badge>
                </div>
              </div>
              <p className="text-[13px] text-[#5B647A] whitespace-pre-line">{p.promptText}</p>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="New Prompt Template"
      >
        <form onSubmit={handleSavePrompt} className="space-y-4">
          <Input
            label="Template Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Instagram Reel Hook Writer"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="MARKETING">Marketing</option>
              <option value="SEO">SEO</option>
              <option value="REVIEWS">Reviews Reply</option>
              <option value="CRM">CRM Follow-up</option>
            </Select>
            <Select
              label="Preferred Provider"
              value={provider}
              onChange={(e) => setProvider(e.target.value as 'gemini' | 'openai' | 'claude')}
            >
              <option value="gemini">Google Gemini</option>
              <option value="openai">OpenAI GPT</option>
              <option value="claude">Anthropic Claude</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-[#0F172A]">Prompt Instructions</label>
            <textarea
              required
              rows={4}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="Write 5 engaging hooks for..."
              className="w-full p-3.5 rounded-xl border border-[#E6E8F0] text-[14px] text-[#0F172A] focus:outline-hidden focus:ring-2 focus:ring-[#5B5BF6]/25"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              Save Template
            </Button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  );
};
