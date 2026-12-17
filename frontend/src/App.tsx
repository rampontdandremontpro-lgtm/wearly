import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { ToastProvider } from './components/ui/Toast'
import { ReferencesProvider } from './hooks/useReferences'
import { HomePage } from './pages/HomePage'
import { DressingPage } from './pages/DressingPage'
import { GarmentFormPage } from './pages/GarmentFormPage'
import { OutfitsPage } from './pages/OutfitsPage'
import { OutfitDetailPage } from './pages/OutfitDetailPage'
import { OutfitFormPage } from './pages/OutfitFormPage'
import { ComingSoonPage } from './pages/ComingSoonPage'
import { UpcomingPage } from './pages/UpcomingPage'
import { NotFoundPage } from './pages/NotFoundPage'

export default function App() {
  return (
    <ToastProvider>
      <ReferencesProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/dressing" element={<DressingPage />} />
            <Route path="/dressing/favoris" element={<DressingPage favorites />} />
            <Route path="/dressing/nouveau" element={<GarmentFormPage />} />
            <Route path="/dressing/:id" element={<GarmentFormPage />} />

            <Route path="/tenues" element={<OutfitsPage />} />
            <Route path="/tenues/nouvelle" element={<OutfitFormPage />} />
            <Route path="/tenues/vue/:id" element={<OutfitDetailPage />} />
            <Route path="/tenues/:id" element={<OutfitFormPage />} />

            <Route
              path="/avatar"
              element={<ComingSoonPage label="Ta silhouette" title="Mon avatar" intro="Personnalise ton mannequin virtuel. Cette fonctionnalité arrive bientôt." />}
            />

            <Route path="/bientot" element={<UpcomingPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </ReferencesProvider>
    </ToastProvider>
  )
}
