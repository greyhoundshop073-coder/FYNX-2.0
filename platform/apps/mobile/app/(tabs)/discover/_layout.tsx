import { Stack } from 'expo-router';

/** Marketplace and Seller Centre share Discover's retained native stack. */
export default function DiscoverStackLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
