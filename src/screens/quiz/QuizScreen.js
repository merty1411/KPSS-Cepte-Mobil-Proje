import React, { useLayoutEffect } from 'react';
import { Screen, EmptyState, Card } from '../../components/ui';
import { getSubjectById } from '../../constants/subjects';

/**
 * Test çözme ekranı (iskelet).
 * Soru verisi sonraki aşamada Supabase'den yüklenecek.
 * Parametreler: `subjectId` (isteğe bağlı) — verilmezse karma test.
 */
export default function QuizScreen({ navigation, route }) {
  const subject = getSubjectById(route.params?.subjectId);

  useLayoutEffect(() => {
    navigation.setOptions({ title: subject ? subject.title : 'Karma Test' });
  }, [navigation, subject]);

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Card padding="none">
        <EmptyState
          icon="document-text-outline"
          title="Sorular henüz eklenmedi"
          description={
            subject
              ? `${subject.title} dersine ait sorular yayınlandığında burada çözebileceksin.`
              : 'Sorular yayınlandığında karma testleri buradan çözebileceksin.'
          }
          actionLabel="Geri dön"
          onActionPress={() => navigation.goBack()}
        />
      </Card>
    </Screen>
  );
}
