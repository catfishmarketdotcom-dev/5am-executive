import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getExecutionState } from "./execution-control.functions";
import { businessClock } from "./reliability";

export const executionStateQuery = () => queryOptions({
  queryKey: ["execution_state"], queryFn: () => getExecutionState(), staleTime: 0,
});

export const profileQuery = () =>
  queryOptions({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", u.user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const businessQuery = () =>
  queryOptions({
    queryKey: ["business"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return null;
      const { data, error } = await supabase
        .from("businesses")
        .select("*")
        .eq("user_id", u.user.id)
        .order("created_at", { ascending: false })
        .order("id")
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const latestBriefQuery = () =>
  queryOptions({
    queryKey: ["briefs", "latest"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return null;
      const { data: profile, error: profileError } = await supabase.from("profiles").select("timezone").eq("id", u.user.id).maybeSingle();
      if (profileError) throw profileError;
      const { data, error } = await supabase
        .from("briefs")
        .select("*")
        .eq("user_id", u.user.id)
        .lte("brief_date", businessClock(profile?.timezone ?? "UTC", new Date()).date)
        .order("brief_date", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const opportunitiesQuery = () =>
  queryOptions({
    queryKey: ["opportunities"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return [];
      const { data, error } = await supabase
        .from("opportunities")
        .select("*")
        .eq("user_id", u.user.id)
        .eq("identity_active", true)
        .order("score", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data ?? [];
    },
  });

export const tasksQuery = () =>
  queryOptions({
    queryKey: ["tasks"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return [];
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("user_id", u.user.id)
        .order("priority", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

export const agentLogsQuery = (limit = 50) =>
  queryOptions({
    queryKey: ["agent_logs", limit],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return [];
      const { data, error } = await supabase
        .from("agent_logs")
        .select("*")
        .eq("user_id", u.user.id)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return data ?? [];
    },
  });

export const agentSettingsQuery = () =>
  queryOptions({
    queryKey: ["agent_settings"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return [];
      const { data, error } = await supabase
        .from("agent_settings")
        .select("*")
        .eq("user_id", u.user.id);
      if (error) throw error;
      return data ?? [];
    },
  });

export const mentionsQuery = (status?: string) =>
  queryOptions({
    queryKey: ["mentions", status ?? "all"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return [];
      let q = supabase
        .from("mentions")
        .select("*")
        .eq("user_id", u.user.id)
        .order("score", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(200);
      if (status) q = q.eq("status", status);
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    },
  });

export const monitorKeywordsQuery = () =>
  queryOptions({
    queryKey: ["monitor_keywords"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return [];
      const { data, error } = await supabase
        .from("monitor_keywords")
        .select("*")
        .eq("user_id", u.user.id)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

