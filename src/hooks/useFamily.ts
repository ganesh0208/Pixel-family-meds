import { useEffect, useState, useCallback, useRef } from 'react';
import { Alert } from 'react-native';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';
import { getToday, getDateOffset } from '../utils/date';
import { computeMemberStats } from '../utils/gamification';
import { hapticSuccess, hapticLight, hapticWarning } from '../services/haptics';
import type { Family, Medicine, DoseLog, MemberWithProfile } from '../types';

interface FamilyState {
  family: Family | null;
  members: MemberWithProfile[];
  medicines: Medicine[];
  logs: DoseLog[];
  loading: boolean;
  error: string | null;
}

const INITIAL_STATE: FamilyState = {
  family: null,
  members: [],
  medicines: [],
  logs: [],
  loading: true,
  error: null,
};

export function useFamily(session: Session | null) {
  const [state, setState] = useState<FamilyState>(INITIAL_STATE);
  const reloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current);
    };
  }, []);

  const loadWorkspace = useCallback(async (silent = false) => {
    if (!supabase || !session?.user) {
      if (isMountedRef.current) {
        setState({ ...INITIAL_STATE, loading: false });
      }
      return;
    }

    if (!silent && isMountedRef.current) {
      setState(prev => ({ ...prev, loading: true, error: null }));
    }

    // Find user's family
    const { data: memberships, error } = await supabase
      .from('family_members')
      .select('family_id, families(id,name,invite_code,created_by,created_at)')
      .eq('user_id', session.user.id)
      .limit(1);

    if (!isMountedRef.current) return;

    if (error) {
      setState(prev => ({ ...prev, loading: false, error: error.message }));
      return;
    }

    const joined = memberships?.[0]?.families as unknown as Family | null;
    if (!joined) {
      setState({
        family: null,
        members: [],
        medicines: [],
        logs: [],
        loading: false,
        error: null,
      });
      return;
    }

    // Load members and medicines in parallel
    const [{ data: memberData }, { data: medData }] = await Promise.all([
      supabase
        .from('family_members')
        .select('family_id, user_id, display_name, avatar, role, joined_at')
        .eq('family_id', joined.id)
        .order('joined_at'),
      supabase
        .from('medicines')
        .select('id, family_id, owner_user_id, name, scheduled_time, is_active, created_at')
        .eq('family_id', joined.id)
        .eq('is_active', true)
        .order('scheduled_time'),
    ]);

    if (!isMountedRef.current) return;

    const meds = (medData ?? []) as unknown as Medicine[];

    // Load last 30 days of dose logs for today's checklist + XP/streaks/history
    const medIds = meds.map(m => m.id);
    let doseLogs: DoseLog[] = [];
    if (medIds.length > 0) {
      const { data: doseData } = await supabase
        .from('dose_logs')
        .select('id, medicine_id, scheduled_date, completed_at, completed_by, created_at')
        .gte('scheduled_date', getDateOffset(29))
        .in('medicine_id', medIds);
      doseLogs = (doseData ?? []) as unknown as DoseLog[];
    }

    if (!isMountedRef.current) return;

    // Map members and derive real XP / streak stats from 30-day dose logs
    const members: MemberWithProfile[] = (memberData ?? []).map((m: any) => {
      const stats = computeMemberStats(m.user_id, meds, doseLogs);
      return {
        family_id: m.family_id,
        user_id: m.user_id,
        role: m.role,
        joined_at: m.joined_at,
        display_name: m.display_name,
        avatar: m.avatar || 'knight',
        profile: {
          id: m.user_id,
          display_name: m.display_name,
          avatar: m.avatar || 'knight',
          xp: stats.xp,
          streak_current: stats.streakCurrent,
          streak_best: stats.streakBest,
          streak_last_date: stats.streakLastDate,
          notifications_enabled: false,
          share_medicine_names: true,
          created_at: m.joined_at,
          updated_at: m.joined_at,
        },
      };
    });

    setState({
      family: joined,
      members,
      medicines: meds,
      logs: doseLogs,
      loading: false,
      error: null,
    });
  }, [session?.user?.id]);

  // Initial load on session change
  useEffect(() => {
    if (session?.user) {
      loadWorkspace(false);
    } else {
      setState({ ...INITIAL_STATE, loading: false });
    }
  }, [session?.user?.id, loadWorkspace]);

  // Stable realtime subscriptions scoped to active family.id
  const familyId = state.family?.id;
  useEffect(() => {
    if (!supabase || !familyId) return;

    const client = supabase;
    const scheduleReload = () => {
      if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current);
      reloadTimerRef.current = setTimeout(() => {
        loadWorkspace(true);
      }, 250);
    };

    const medChannel = client
      .channel(`medicines-${familyId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'medicines',
          filter: `family_id=eq.${familyId}`,
        },
        scheduleReload
      )
      .subscribe();

    const doseChannel = client
      .channel(`dose-logs-${familyId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'dose_logs',
        },
        scheduleReload
      )
      .subscribe();

    const memberChannel = client
      .channel(`family-members-${familyId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'family_members',
          filter: `family_id=eq.${familyId}`,
        },
        scheduleReload
      )
      .subscribe();

    return () => {
      if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current);
      client.removeChannel(medChannel);
      client.removeChannel(doseChannel);
      client.removeChannel(memberChannel);
    };
  }, [familyId, loadWorkspace]);

  // ── Actions ──

  const createFamily = useCallback(async (
    familyName: string,
    displayName: string,
    avatar: string
  ) => {
    if (!supabase || !session?.user) return false;
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    const { data, error } = await supabase
      .from('families')
      .insert({
        name: familyName.trim(),
        invite_code: code,
        created_by: session.user.id,
      })
      .select('id,name,invite_code')
      .single();
    if (error) {
      Alert.alert('Could not create family', error.message);
      return false;
    }
    const { error: memberError } = await supabase
      .from('family_members')
      .insert({
        family_id: data.id,
        user_id: session.user.id,
        display_name: displayName.trim(),
        avatar,
        role: 'admin',
      });
    if (memberError) {
      Alert.alert('Family created, but profile failed', memberError.message);
      return false;
    }
    await hapticSuccess();
    await loadWorkspace(false);
    return true;
  }, [session?.user?.id, loadWorkspace]);

  const joinFamily = useCallback(async (
    inviteCode: string,
    displayName: string,
    avatar: string
  ) => {
    if (!supabase || !session?.user) return false;
    const { error } = await supabase.rpc('join_family', {
      invite_code_input: inviteCode.trim().toUpperCase(),
      member_name_input: displayName.trim(),
      member_avatar_input: avatar,
    });
    if (error) {
      Alert.alert('Could not join family', error.message);
      return false;
    }
    await hapticSuccess();
    await loadWorkspace(false);
    return true;
  }, [session?.user?.id, loadWorkspace]);

  const addMedicine = useCallback(async (name: string, scheduledTime: string) => {
    if (!supabase || !session?.user || !state.family) return false;
    const { error } = await supabase.from('medicines').insert({
      family_id: state.family.id,
      owner_user_id: session.user.id,
      name: name.trim(),
      scheduled_time: scheduledTime,
      is_active: true,
    });
    if (error) {
      Alert.alert('Could not add quest', error.message);
      return false;
    }
    await hapticSuccess();
    await loadWorkspace(true);
    return true;
  }, [session?.user?.id, state.family?.id, loadWorkspace]);

  const updateMedicine = useCallback(async (
    medicineId: string,
    name: string,
    scheduledTime: string
  ) => {
    if (!supabase || !session?.user || !state.family) return false;
    const { error } = await supabase
      .from('medicines')
      .update({
        name: name.trim(),
        scheduled_time: scheduledTime,
      })
      .eq('id', medicineId)
      .eq('owner_user_id', session.user.id);
    if (error) {
      Alert.alert('Could not update quest', error.message);
      return false;
    }
    await hapticSuccess();
    await loadWorkspace(true);
    return true;
  }, [session?.user?.id, state.family?.id, loadWorkspace]);

  const archiveMedicine = useCallback(async (medicineId: string) => {
    if (!supabase || !session?.user || !state.family) return false;
    const { error } = await supabase
      .from('medicines')
      .update({ is_active: false })
      .eq('id', medicineId)
      .eq('owner_user_id', session.user.id);
    if (error) {
      Alert.alert('Could not remove quest', error.message);
      return false;
    }
    await hapticWarning();
    await loadWorkspace(true);
    return true;
  }, [session?.user?.id, state.family?.id, loadWorkspace]);

  const updateMemberProfile = useCallback(async (displayName: string, avatar: string) => {
    if (!supabase || !session?.user || !state.family) return false;
    const { error } = await supabase
      .from('family_members')
      .update({
        display_name: displayName.trim(),
        avatar,
      })
      .eq('family_id', state.family.id)
      .eq('user_id', session.user.id);
    if (error) {
      Alert.alert('Could not update hero', error.message);
      return false;
    }
    await hapticSuccess();
    await loadWorkspace(true);
    return true;
  }, [session?.user?.id, state.family?.id, loadWorkspace]);

  const toggleDose = useCallback(async (medicineId: string, dateStr = getToday()) => {
    if (!supabase || !session?.user || !state.family) return;
    const targetMedicine = state.medicines.find(m => m.id === medicineId);
    if (!targetMedicine || targetMedicine.owner_user_id !== session.user.id) {
      await hapticWarning();
      Alert.alert('Owner Only', 'Only the hero who created this quest can check it off.');
      return;
    }

    const existing = state.logs.find(
      l => l.medicine_id === medicineId && l.scheduled_date === dateStr
    );

    let errorMessage: string | null = null;

    if (existing?.completed_at) {
      await hapticLight();
      const { error } = await supabase
        .from('dose_logs')
        .update({ completed_at: null, completed_by: null })
        .eq('medicine_id', medicineId)
        .eq('scheduled_date', dateStr);
      if (error) errorMessage = error.message;
    } else if (existing) {
      await hapticSuccess();
      const { error } = await supabase
        .from('dose_logs')
        .update({
          completed_at: new Date().toISOString(),
          completed_by: session.user.id,
        })
        .eq('medicine_id', medicineId)
        .eq('scheduled_date', dateStr);
      if (error) errorMessage = error.message;
    } else {
      await hapticSuccess();
      const { error } = await supabase.from('dose_logs').insert({
        medicine_id: medicineId,
        scheduled_date: dateStr,
        completed_at: new Date().toISOString(),
        completed_by: session.user.id,
      });
      if (error) errorMessage = error.message;
    }

    if (errorMessage) {
      Alert.alert('Could not update dose', errorMessage);
    }
    await loadWorkspace(true);
  }, [session?.user?.id, state.family?.id, state.medicines, state.logs, loadWorkspace]);

  const refresh = useCallback(() => {
    loadWorkspace(true);
  }, [loadWorkspace]);

  return {
    ...state,
    createFamily,
    joinFamily,
    addMedicine,
    updateMedicine,
    archiveMedicine,
    updateMemberProfile,
    toggleDose,
    refresh,
  };
}
