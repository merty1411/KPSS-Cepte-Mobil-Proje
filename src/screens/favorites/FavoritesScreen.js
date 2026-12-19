import React from 'react';
import { Screen, EmptyState, Card } from '../../components/ui';
import { ROUTES } from '../../navigation/routes';

export default function FavoritesScreen({ navigation }) {
  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Card padding="none">
        <EmptyState
          icon="bookmark-outline"
          title="Favori sorun yok"
          description="Test çözerken yer imi simgesine dokunarak soruları buraya kaydedebilirsin."
          actionLabel="Derslere göz at"
          onActionPress={() => navigation.navigate(ROUTES.MAIN_TABS, { screen: ROUTES.LESSONS })}
        />
      </Card>
    </Screen>
  );
}
