import React, { useState, useEffect, useCallback } from 'react';
import { Image, Plus, Video, FileText, ExternalLink } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import {
  MediaAssetRecord,
  fetchMediaAssets,
  createMediaAsset,
} from '@/services/saas/riavraModulesService';

export const MediaLibraryPage: React.FC = () => {
  const { user } = useAuth();
  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    '';

  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState('');
  const [assetType, setAssetType] = useState<MediaAssetRecord['assetType']>('IMAGE');
  const [url, setUrl] = useState('');
  const [tagsText, setTagsText] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setAssets(await fetchMediaAssets(effectiveOrgId));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load media assets.');
    } finally {
      setLoading(false);
    }
  }, [effectiveOrgId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await createMediaAsset(effectiveOrgId, {
        title: title.trim(),
        assetType,
        url: url.trim(),
        tags: tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      if (!res.success) {
        setError(res.error || 'Could not save media asset.');
        return;
      }
      setTitle('');
      setUrl('');
      setTagsText('');
      setIsModalOpen(false);
      await loadData();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer
      title="Media Library"
      subtitle="Centralized repository for creative images, videos, and campaign collateral."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Social Media', href: '/social' },
        { label: 'Media Library' },
      ]}
      actions={
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" /> Add Media Asset
        </Button>
      }
    >
      {error && <ErrorState message={error} onRetry={loadData} />}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 rounded-[18px] bg-white border border-[#E6E8F0] animate-pulse" />
          ))}
        </div>
      ) : assets.length === 0 ? (
        <EmptyState
          title="No Media Assets Yet"
          description="Register creative URLs and campaign assets to reuse across Content Studio and Social Hub."
          action={
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4" /> Add Media Asset
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map((asset) => (
            <Card key={asset.id} hover className="p-5 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF0FF] text-[#5B5BF6] flex items-center justify-center shrink-0">
                    {asset.assetType === 'VIDEO' ? (
                      <Video className="w-5 h-5" />
                    ) : asset.assetType === 'DOCUMENT' ? (
                      <FileText className="w-5 h-5" />
                    ) : (
                      <Image className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-[15px] text-[#0F172A] truncate">{asset.title}</h3>
                    <Badge variant="primary" className="mt-1">
                      {asset.assetType}
                    </Badge>
                  </div>
                </div>
                <a
                  href={asset.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#5B5BF6] hover:text-[#4A47E0] p-1"
                  aria-label="Open asset URL"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              {asset.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {asset.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-lg bg-[#F6F7FB] border border-[#E6E8F0] text-[12px] text-[#5B647A]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Media Asset"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Asset Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Diwali Campaign Banner"
          />
          <Select
            label="Asset Type"
            value={assetType}
            onChange={(e) => setAssetType(e.target.value as MediaAssetRecord['assetType'])}
          >
            <option value="IMAGE">Image</option>
            <option value="VIDEO">Video</option>
            <option value="DOCUMENT">Document</option>
          </Select>
          <Input
            label="Asset URL"
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
          />
          <Input
            label="Tags (comma separated)"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="campaign, social, banner"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              Save Asset
            </Button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  );
};
