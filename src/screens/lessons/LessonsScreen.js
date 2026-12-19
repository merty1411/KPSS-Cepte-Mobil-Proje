import React, { useEffect, useState, useCallback } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { AppText, Badge, Notice, Screen, ScreenHeader, SectionHeader } from '../../components/ui';
import SubjectCard from '../../components/lessons/SubjectCard';
import { getSubjects } from '../../services/curriculumService';
import { ROUTES } from '../../navigation/routes';
import { colors, spacing } from '../../theme';

/**
 * Dersler ekranı.
 * Ana odak: Tarih, Coğrafya ve Vatandaşlık.
 * Türkçe ve Matematik dersleri mimaride hazırdır ve "Yakında" rozetiyle gösterilir.
 */
export default function LessonsScreen({ navigation }) {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await getSubjects();
    if (res.error) setError(res.error);
    setSubjects(res.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const activeSubjects = subjects.filter((s) => s.is_active);
  const upcomingSubjects = subjects.filter((s) => !s.is_active);

  return (
    <Screen>
      <ScreenHeader eyebrow="KPSS" title="Dersler" subtitle="Çalışmak istediğin dersi ve konuyu seç." />

      {error ? <Notice tone="danger" message={error} /> : null}

      {loading ? (
        <View style={{ paddingVertical: spacing.huge, alignItems: 'center' }}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <>
          <SectionHeader title="Genel Kültür" />
          <View style={{ marginBottom: spacing.lg }}>
            {activeSubjects.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={{
                  id: subject.id,
                  title: subject.title,
                  icon: subject.icon,
                  colorKey: subject.color_key ?? subject.colorKey,
                }}
                meta={`${subject.topicCount} konu · ${subject.questionCount} soru`}
                onPress={() =>
                  navigation.navigate(ROUTES.TOPIC_LIST, {
                    subjectId: subject.id,
                    subjectTitle: subject.title,
                    colorKey: subject.color_key ?? subject.colorKey,
                  })
                }
              />
            ))}
          </View>

          {upcomingSubjects.length > 0 ? (
            <View style={{ marginBottom: spacing.lg }}>
              <SectionHeader title="Genel Yetenek (Yakında)" />
              {upcomingSubjects.map((subject) => (
                <View key={subject.id} style={{ opacity: 0.65 }}>
                  <SubjectCard
                    subject={{
                      id: subject.id,
                      title: subject.title,
                      icon: subject.icon,
                      colorKey: subject.color_key ?? subject.colorKey,
                    }}
                    meta="Sonraki sürümde eklenecek"
                  />
                </View>
              ))}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs }}>
                <Badge label="Bilgi" tone="primary" />
                <AppText variant="caption" color="muted" style={{ marginLeft: spacing.sm, flex: 1 }}>
                  İlk sürümde Tarih, Coğrafya ve Vatandaşlık derslerine odaklanılmaktadır.
                </AppText>
              </View>
            </View>
          ) : null}
        </>
      )}
    </Screen>
  );
}
