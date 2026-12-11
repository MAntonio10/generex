import { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import QRCode from 'react-native-qrcode-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EASE_IN, EASE_OUT } from './fade';
import type { QR } from './store';
import { C, F } from './theme';

const OUT_MS = 180;

/** Hoja flotante para confirmar el borrado, con el mismo aire que el menú inferior. */
export function ConfirmDelete({ item, onClose, onConfirm }: { item: QR; onClose: () => void; onConfirm: () => void }) {
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const p = useSharedValue(0);

  useEffect(() => {
    p.set(withTiming(1, { duration: reduce ? 0 : 300, easing: EASE_OUT }));
  }, [p, reduce]);

  // anima la salida y luego desmonta; Modal no espera a las animaciones de salida
  const dismiss = (then: () => void) => {
    p.set(withTiming(0, { duration: reduce ? 0 : OUT_MS, easing: EASE_IN }));
    setTimeout(then, reduce ? 0 : OUT_MS);
  };

  const backdrop = useAnimatedStyle(() => ({ opacity: p.get() }));
  const sheet = useAnimatedStyle(() => ({
    opacity: p.get(),
    transform: [{ translateY: 48 * (1 - p.get()) }, { rotate: `${-1.2 * (1 - p.get())}deg` }],
  }));

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent navigationBarTranslucent
      onRequestClose={() => dismiss(onClose)}>
      <Animated.View style={[StyleSheet.absoluteFill, s.backdrop, backdrop]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => dismiss(onClose)} aria-label="Cancelar" />
      </Animated.View>

      <Animated.View style={[s.sheet, { bottom: insets.bottom + 14 }, sheet]} role="alert" aria-modal>
        <View style={s.item}>
          <View style={s.thumb}>
            <QRCode value={item.text} size={44} color={item.color} backgroundColor={C.sticker} ecl="M" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.name} numberOfLines={1}>{item.name}</Text>
            <Text style={s.meta} numberOfLines={1}>{item.text}</Text>
          </View>
        </View>

        <Text style={s.title} role="heading">¿Eliminar este código?</Text>
        <Text style={s.body}>Se quitará de tu colección y no podrás recuperarlo.</Text>

        <View style={s.actions}>
          <Pressable role="button" onPress={() => dismiss(onClose)} style={[s.btn, s.cancel]}>
            <Text style={s.btnText}>Cancelar</Text>
          </Pressable>
          <Pressable role="button" onPress={() => dismiss(onConfirm)} style={[s.btn, s.danger]}>
            <Text style={[s.btnText, { color: C.sticker }]}>Eliminar</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { backgroundColor: 'rgba(27,42,107,0.38)' },
  sheet: {
    position: 'absolute', left: 14, right: 14, backgroundColor: C.sticker, borderRadius: 26, padding: 20,
    boxShadow: '0 12px 32px rgba(27,42,107,0.28)',
  },
  item: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, marginBottom: 18,
    borderRadius: 14, borderWidth: 2, borderStyle: 'dashed', borderColor: C.inkSoft,
  },
  thumb: { padding: 2 },
  name: { fontFamily: F.bold, fontSize: 16, color: C.ink },
  meta: { fontFamily: F.regular, fontSize: 13, color: C.inkSoft, marginTop: 1 },
  title: { fontFamily: F.black, fontSize: 24, lineHeight: 28, letterSpacing: -0.5, color: C.ink },
  body: { fontFamily: F.regular, fontSize: 16, lineHeight: 23, color: C.inkSoft, marginTop: 6 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 22 },
  btn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 12, borderWidth: 2, minHeight: 52 },
  cancel: { borderColor: C.ink, backgroundColor: C.sticker },
  danger: { borderColor: C.danger, backgroundColor: C.danger },
  btnText: { fontFamily: F.bold, fontSize: 16, color: C.ink },
});
