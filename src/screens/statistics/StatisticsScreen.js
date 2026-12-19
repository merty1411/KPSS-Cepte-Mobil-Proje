import React from 'react';
import { Screen, ScreenHeader, SectionHeader, StatTile, StatGrid, Card, EmptyState } from '../../components/ui';

/**
 * İstatistik ekranı (iskelet). Değerler veri katmanı hazır olduğunda doldurulacak;
 * şimdilik veri olmadığı "—" ile açıkça gösterilir.
 */
export default function StatisticsScreen() {
  return (
    <Screen>
      <ScreenHeader eyebrow="Performans" title="İstatistikler" subtitle="Çalışma alışkanlıklarını ve başarını takip et." />

      <StatGrid>
        <StatTile label="Çözülen soru" />
        <StatTile label="Doğruluk" />
        <StatTile label="Test sayısı" />
        <StatTile label="Çalışma serisi" />
      </StatGrid>

      <SectionHeader title="Derslere Göre Başarı" />
      <Card padding="none">
        <EmptyState
          icon="bar-chart-outline"
          title="Henüz veri yok"
          description="İlk testini çözdükten sonra ders bazında başarı oranların burada görünecek."
        />
      </Card>
    </Screen>
  );
}
