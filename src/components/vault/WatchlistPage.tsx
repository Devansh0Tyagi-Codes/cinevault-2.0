import SavedCollectionPage from '@/components/vault/SavedCollectionPage';

export default function WatchlistPage() {
  return (
    <SavedCollectionPage
      collectionType="watchlist"
      secondaryLink={{ to: '/favorites', label: 'My Favorites' }}
    />
  );
}
