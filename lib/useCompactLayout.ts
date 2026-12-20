import { useWindowDimensions } from 'react-native'

// Reserve more horizontal space for labels when the system scales text up.
export function useCompactLayout() {
  const { width, fontScale } = useWindowDimensions()
  return width / fontScale < 360
}
