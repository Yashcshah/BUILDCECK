import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/src/lib/supabase';
import { Project, ProjectSummary, ProjectStatus } from '@/src/types';
import { useAuthStore } from '@/src/store/authStore';

export function useProjects() {
  const { user } = useAuthStore();
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);

    const { data, error: err } = await supabase
      .from('projects')
      .select(
        `
        *,
        inspections(count),
        defects:inspections(defects(count))
      `
      )
      .eq('org_id', user.org_id)
      .order('created_at', { ascending: false });

    if (err) {
      setError(err.message);
    } else {
      // Flatten counts from Supabase aggregates
      const summaries: ProjectSummary[] = (data ?? []).map((p: Record<string, unknown>) => ({
        ...(p as unknown as Project),
        inspection_count: (p.inspections as { count: number }[])?.[0]?.count ?? 0,
        open_defect_count: 0,
      }));
      setProjects(summaries);
    }
    setIsLoading(false);
  }, [user]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const createProject = async (input: {
    name: string;
    address: string;
    trade: Project['trade'];
    build_stage: Project['build_stage'];
  }): Promise<Project | null> => {
    if (!user) return null;
    const { data, error: err } = await supabase
      .from('projects')
      .insert({ ...input, org_id: user.org_id, created_by: user.id, status: 'active' })
      .select()
      .single();

    if (err) {
      setError(err.message);
      return null;
    }
    await fetch();
    return data as Project;
  };

  const updateStatus = async (projectId: string, status: ProjectStatus) => {
    const { error: err } = await supabase
      .from('projects')
      .update({ status })
      .eq('id', projectId);

    if (err) setError(err.message);
    else await fetch();
  };

  const stats = {
    active: projects.filter((p) => p.status === 'active').length,
    pending: projects.filter((p) => p.status === 'pending').length,
    total: projects.length,
  };

  return { projects, isLoading, error, refetch: fetch, createProject, updateStatus, stats };
}
