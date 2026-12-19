import React from 'react';
import { View } from 'react-native';
import { Screen, ScreenHeader, SectionHeader } from '../../components/ui';
import SubjectCard from '../../components/lessons/SubjectCard';
import { SUBJECT_GROUPS, SUBJECTS } from '../../constants/subjects';
import { ROUTES } from '../../navigation/routes';
import { spacing } from '../../theme';

export default function LessonsScreen({ navigation }) {
  return (
    <Screen>
      <ScreenHeader eyebrow="KPSS" title="Dersler" subtitle="Çalışmak istediğin dersi seç." />

      {SUBJECT_GROUPS.map((group) => (
        <View key={group.id} style={{ marginBottom: spacing.lg }}>
          <SectionHeader title={group.title} />
          {SUBJECTS.filter((s) => s.groupId === group.id).map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              onPress={() => navigation.navigate(ROUTES.QUIZ, { subjectId: subject.id })}
            />
          ))}
        </View>
      ))}
    </Screen>
  );
}
