import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { DeckBuilderPage } from '@/features/deck-builder/DeckBuilderPage';
import { PhysicalDealPage } from '@/features/deck-builder/PhysicalDealPage';
import { GameSetupPage } from '@/features/game-setup/GameSetupPage';
import { HomePage } from '@/features/home/HomePage';
import { GamePlayPage } from '@/features/play/GamePlayPage';
import { ReplayPage } from '@/features/replay/ReplayPage';
import { EncyclopediaPage } from '@/features/roles/EncyclopediaPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { StatisticsPage } from '@/features/statistics/StatisticsPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/setup" element={<GameSetupPage />} />
        <Route path="/deck" element={<DeckBuilderPage />} />
        <Route path="/deal" element={<PhysicalDealPage />} />
        <Route path="/play" element={<GamePlayPage />} />
        <Route path="/roles" element={<EncyclopediaPage />} />
        <Route path="/stats" element={<StatisticsPage />} />
        <Route path="/replay/:sessionId" element={<ReplayPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
