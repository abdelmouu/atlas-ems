import { useI18n } from './i18n/useI18n';

export default function App() {
  const { lang, setLang, t } = useI18n('en');

  return (
    <div className="min-h-screen bg-canvas text-text-primary p-4">
      <header className="bg-surface border border-border-subtle px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-bold tracking-tight text-base">{t.appName}</span>
          <span className="text-xs text-text-secondary">{t.appSubtitle}</span>
        </div>
        <div className="flex items-center gap-1 border border-border-subtle bg-instrument p-0.5">
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`px-2 py-0.5 text-xs font-medium ${
              lang === 'en' ? 'bg-header-strip text-text-primary' : 'text-text-secondary'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang('fr')}
            className={`px-2 py-0.5 text-xs font-medium ${
              lang === 'fr' ? 'bg-header-strip text-text-primary' : 'text-text-secondary'
            }`}
          >
            FR
          </button>
        </div>
      </header>
    </div>
  );
}
