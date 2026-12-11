import { Asset, requestPermissionsAsync } from 'expo-media-library';
import type { ComponentRef, Ref } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { captureRef } from 'react-native-view-shot';
import { C, F } from './theme';

export type ViewEl = ComponentRef<typeof View>;

// Capacidad máxima de un QR (versión 40, corrección M, modo byte)
export const MAX_BYTES = 2331;
export const fitsQR = (text: string) => new TextEncoder().encode(text).length <= MAX_BYTES;

type Props = { text: string; color: string; name?: string; size: number; peeled?: boolean; ref?: Ref<ViewEl> };

/** Lo que se captura y guarda en la galería: el QR y su nombre sobre fondo blanco. */
export function Sticker({ text, color, name, size, peeled, ref }: Props) {
  return (
    <View ref={ref} collapsable={false} style={s.sticker}>
      <QRCode value={text} size={size} color={color} backgroundColor={C.sticker} ecl="M" quietZone={8} />
      {name ? <Text style={[s.name, peeled && { paddingRight: 44 }]} numberOfLines={1}>{name}</Text> : null}
    </View>
  );
}

export async function saveToGallery(view: ViewEl | null) {
  const { granted } = await requestPermissionsAsync(true, ['photo']);
  if (!granted) throw new Error('permiso');
  const uri = await captureRef(view!, { format: 'png', quality: 1 });
  await Asset.create(uri.startsWith('file://') ? uri : `file://${uri}`);
}

const s = StyleSheet.create({
  sticker: { backgroundColor: C.sticker, borderRadius: 18, padding: 14 },
  name: { fontFamily: F.bold, color: C.ink, fontSize: 16, marginTop: 10 },
});
