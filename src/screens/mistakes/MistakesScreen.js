import React from 'react';
import { Screen, ScreenHeader, EmptyState, Card } from '../../components/ui';
import { ROUTES } from '../../navigation/routes';

export default function MistakesScreen({ navigation }) {
  return (
    <Screen>
      <ScreenHeader
        eyebrow="Tekrar"
        title="Yanlışlarım"
        subtitle="Yanlış yaptığın sorular burada toplanır; tekrar çözerek pekiştirebilirsin."
      />
      <Card padding="none">
        <EmptyState
          icon="checkmark-done-outline"
          title="Kayıtlı yanlış yok"
          description="Test çözdükçe yanlış cevapladığın sorular otomatik olarak burada listelenecek."
          actionLabel="Test çöz"
          onActionPress={() => navigation.navigate(ROUTES.QUIZ)}
        />
      </Card>
    </Screen>
  );
}
