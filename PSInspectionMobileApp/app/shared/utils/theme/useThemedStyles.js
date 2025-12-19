import {useMemo} from 'react';

import {useTheme} from 'react-native-paper';

export default function useThemedStyles(createStyles) {
  const theme = useTheme();

  return useMemo(() => createStyles(theme), [theme]);
}
