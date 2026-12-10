import { Redirect } from 'expo-router';
import { paths } from '../src/navigation/paths';

export default function IndexRoute() {
  return <Redirect href={paths.home} />;
}
