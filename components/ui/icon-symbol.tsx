// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

const MAPPING = {
  // Navigation
  'house.fill': 'home',
  'folder.fill': 'folder',
  'plus.circle.fill': 'add-circle',
  'checkmark.circle.fill': 'check-circle',
  'person.fill': 'person',
  // UI
  'chevron.right': 'chevron-right',
  'chevron.left': 'chevron-left',
  'chevron.left.forwardslash.chevron.right': 'code',
  'paperplane.fill': 'send',
  'xmark': 'close',
  'xmark.circle.fill': 'cancel',
  // Inspection
  'camera.fill': 'camera-alt',
  'photo.on.rectangle': 'photo-library',
  'doc.text.fill': 'description',
  'checklist': 'fact-check',
  'exclamationmark.triangle.fill': 'warning',
  'checkmark.seal.fill': 'verified',
  'magnifyingglass': 'search',
  // Defects
  'trash.fill': 'delete',
  'pencil': 'edit',
  'square.and.arrow.up': 'share',
  'arrow.down.doc.fill': 'download',
  'person.2.fill': 'group',
  // Misc
  'bell.fill': 'notifications',
  'gear': 'settings',
  'arrow.right.circle.fill': 'arrow-circle-right',
  'info.circle.fill': 'info',
  'wifi.slash': 'wifi-off',
  'clock.fill': 'schedule',
  'location.fill': 'location-on',
  'building.2.fill': 'business',
  // Additional icons
  'plus': 'add',
  'hammer.fill': 'construction',
  'drop.fill': 'water-drop',
  'bolt.fill': 'bolt',
  'wrench.fill': 'build',
  'square.fill': 'crop-square',
  'ellipsis.circle.fill': 'pending',
  'arrow.down.circle.fill': 'download-for-offline',
  'sparkles': 'auto-awesome',
  'questionmark.circle.fill': 'help',
  'arrow.right.square.fill': 'logout',
  'calendar': 'calendar-today',
} as IconMapping;

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight; // accepted for API parity with iOS version; unused on Android/web
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
