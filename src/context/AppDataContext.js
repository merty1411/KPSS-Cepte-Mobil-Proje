import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import useAuth from '../hooks/useAuth';
import * as profileService from '../services/profileService';
import * as favoriteService from '../services/favoriteService';
import * as statsService from '../services/statsService';

export const AppDataContext = createContext(null);

/**
 * Uygulama içi paylaşılan kullanıcı verileri:
 * profil, favori ID'leri ve özet istatistikler.
 * Bir ekran veri değiştirdiğinde (`refreshAll`) tüm sekmeler güncel kalır.
 */
export function AppDataProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState(null);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dataVersion, setDataVersion] = useState(0);

  const refreshAll = useCallback(async () => {
    if (!isAuthenticated) {
      setProfile(null);
      setFavoriteIds([]);
      setStats(null);
      return;
    }

    setLoading(true);
    const [profRes, favRes, statRes] = await Promise.all([
      profileService.getProfile(user),
      favoriteService.getFavorites(user?.id),
      statsService.getUserStatistics(user?.id),
    ]);
    setProfile(profRes.data);
    setFavoriteIds((favRes.data ?? []).map((f) => f.question_id));
    setStats(statRes.data);
    setDataVersion((v) => v + 1);
    setLoading(false);
  }, [isAuthenticated, user]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const toggleFavorite = useCallback(
    async (questionId) => {
      const exists = favoriteIds.includes(questionId);
      // İyimser güncelleme
      setFavoriteIds((prev) => (exists ? prev.filter((id) => id !== questionId) : [questionId, ...prev]));

      const res = exists
        ? await favoriteService.removeFavorite(user?.id, questionId)
        : await favoriteService.addFavorite(user?.id, questionId);

      if (res.error) {
        // Hata varsa geri al
        setFavoriteIds((prev) => (exists ? [questionId, ...prev] : prev.filter((id) => id !== questionId)));
        return { error: res.error, isFavorited: exists };
      }
      setDataVersion((v) => v + 1);
      return { error: null, isFavorited: !exists };
    },
    [favoriteIds, user?.id]
  );

  const updateUserProfile = useCallback(
    async (updates) => {
      const res = await profileService.updateProfile(user?.id, updates);
      if (!res.error && res.data) {
        setProfile(res.data);
        setDataVersion((v) => v + 1);
      }
      return res;
    },
    [user?.id]
  );

  const value = useMemo(
    () => ({
      profile,
      favoriteIds,
      stats,
      loading,
      dataVersion,
      refreshAll,
      toggleFavorite,
      updateUserProfile,
      isFavorited: (questionId) => favoriteIds.includes(questionId),
    }),
    [profile, favoriteIds, stats, loading, dataVersion, refreshAll, toggleFavorite, updateUserProfile]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}
