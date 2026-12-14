import SavedCollectionPage from '@/components/vault/SavedCollectionPage';

export default function FavoritesPage() {
  return (
    <SavedCollectionPage
      collectionType="favorites"
      secondaryLink={{ to: '/watchlist', label: 'My Watchlist' }}
    />
  );
}
