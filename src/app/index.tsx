import { useRef, useState } from 'react';
import {
  Keyboard, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput,
  View, useWindowDimensions,
} from 'react-native';
import Reanimated, {
  interpolateColor, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APPEAR, EASE_OUT, FadeOnFocus, VANISH } from '../fade';
import { Logo } from '../logo';
import { fitsQR, saveToGallery, Sticker, type ViewEl } from '../sticker';
import { useItems, type QR } from '../store';
import { C, F, INKS } from '../theme';

export default function Generar() {
  const { add } = useItems();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [text, setText] = useState('');
  const [name, setName] = useState('');
  const [color, setColor] = useState(INKS[0].value);
  const [status, setStatus] = useState<{ msg: string; err?: boolean } | null>(null);
  const [made, setMade] = useState<QR | null>(null); // último QR generado, listo para descargar
  const shot = useRef<ViewEl>(null);
  const lift = useSharedValue(0);
  const reduce = useReducedMotion();
  // 0 = Generar (rosa), 1 = Descargar (tinta): el botón cambia de color en su sitio
  const mode = useSharedValue(0);
  const btnStyle = useAnimatedStyle(() => {
    const bg = interpolateColor(mode.get(), [0, 1], [C.fluor, C.ink]);
    return { backgroundColor: bg, borderColor: bg };
  });
  const setMode = (to: 0 | 1) => mode.set(withTiming(to, { duration: reduce ? 0 : 320, easing: EASE_OUT }));
  const liftStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -14 * lift.get() }, { rotate: `${1.5 - 4.5 * lift.get()}deg` }],
  }));

  const t = text.trim();
  const tooLong = !!t && !fitsQR(t);
  const ok = !!t && !tooLong;
  const label = name.trim() || t.slice(0, 40);
  const qrSize = Math.min(width - 48 - 28 - 24, 300);

  async function generate() {
    try {
      const it = await add({ text: t, name: label, color });
      setMade(it);
      setMode(1);
      setText('');
      setName('');
      Keyboard.dismiss();
      setStatus({ msg: `Generado y guardado en tu colección: ${it.name}` });
    } catch {
      return setStatus({ msg: 'No se pudo guardar: el almacenamiento del teléfono está lleno.', err: true });
    }
    if (!reduce) lift.set(withSequence(
      withTiming(1, { duration: 220, easing: EASE_OUT }),
      withSpring(0, { damping: 16, stiffness: 120 }),
    ));
  }

  async function toGallery() {
    try {
      await saveToGallery(shot.current);
      setStatus({ msg: 'Imagen guardada en la galería' });
    } catch (e) {
      setStatus({
        msg: (e as Error).message === 'permiso'
          ? 'Permite el acceso a fotos para guardar la imagen en la galería.'
          : 'No se pudo guardar la imagen. Inténtalo de nuevo.',
        err: true,
      });
    }
  }

  return (
    <FadeOnFocus>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[s.page, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 110 }]}
      >
        <View style={s.brand}>
          <Logo size={52} />
          <Text style={s.title} role="heading">Generex</Text>
        </View>
        <Text style={s.lede}>Crea códigos QR, guárdalos y ordénalos en tu colección.</Text>

        <Reanimated.View style={[s.cut, liftStyle]}>
          {made ? (
            <Reanimated.View key={made.id} entering={APPEAR}>
            <Sticker ref={shot} text={made.text} color={made.color} name={made.name} size={qrSize} peeled />
            </Reanimated.View>
          ) : (
            <Reanimated.View entering={APPEAR} style={[s.blank, { height: qrSize + 28 + 34 }]}>
              <Text style={s.blankText}>
                {tooLong ? 'Demasiado largo para un QR' : 'Tu QR aparecerá aquí al pulsar Generar'}
              </Text>
            </Reanimated.View>
          )}
          <View style={s.peel} pointerEvents="none">
            <View style={s.peelLiner} />
            <View style={s.peelFlap} />
          </View>
        </Reanimated.View>

        <Text style={s.label} nativeID="lbl-text">Contenido</Text>
        <TextInput
          aria-labelledby="lbl-text"
          style={[s.input, s.area]}
          value={text}
          onChangeText={v => { setText(v); if (made) { setMade(null); setMode(0); } setStatus(null); }}
          placeholder="https://tu-sitio.com, un teléfono, una nota…"
          placeholderTextColor={C.inkSoft}
          multiline
          textAlignVertical="top"
        />
        {tooLong && (
          <Reanimated.Text entering={APPEAR} exiting={VANISH} style={[s.status, s.err]} accessibilityLiveRegion="polite">
            El contenido es demasiado largo para un QR. Acórtalo para continuar.
          </Reanimated.Text>
        )}

        <Text style={s.label} nativeID="lbl-name">
          Nombre <Text style={s.hint}>(opcional)</Text>
        </Text>
        <TextInput
          aria-labelledby="lbl-name"
          style={s.input}
          value={name}
          onChangeText={setName}
          maxLength={60}
          placeholder="Menú del restaurante"
          placeholderTextColor={C.inkSoft}
        />

        <Text style={s.label}>Color de tinta</Text>
        <View style={s.swatches} role="radiogroup">
          {INKS.map(ink => {
            const on = ink.value === color;
            return (
              <Pressable
                key={ink.value}
                role="radio"
                aria-checked={on}
                aria-label={ink.label}
                onPress={() => setColor(ink.value)}
                hitSlop={6}
                style={[s.swatchRing, on && { borderColor: C.ink }]}
              >
                <View style={[s.swatch, { backgroundColor: ink.value }]} />
              </Pressable>
            );
          })}
        </View>

        {/* el mismo sitio cambia de acción: Generar crea el QR y pasa a ser Descargar */}
        <Reanimated.View style={[s.btn, btnStyle, !made && !ok && s.off]}>
          <Pressable
            role="button"
            disabled={!made && !ok}
            onPress={made ? toGallery : generate}
            style={s.btnHit}
          >
            <Reanimated.Text
              key={made ? 'dl' : 'gen'}
              entering={APPEAR}
              style={[s.btnText, { color: C.sticker }]}
            >
              {made ? 'Descargar' : 'Generar'}
            </Reanimated.Text>
          </Pressable>
        </Reanimated.View>
        {status && (
          <Reanimated.Text
            key={status.msg}
            entering={APPEAR}
            exiting={VANISH}
            style={[s.status, { marginTop: 16 }, status.err && s.err]}
            accessibilityLiveRegion="polite"
          >
            {status.msg}
          </Reanimated.Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
    </FadeOnFocus>
  );
}

const PEEL = 46;

const s = StyleSheet.create({
  page: { paddingHorizontal: 24 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginLeft: -4 },
  title: { fontFamily: F.black, fontSize: 48, lineHeight: 52, letterSpacing: -1.5, color: C.ink },
  lede: { fontFamily: F.regular, fontSize: 17, lineHeight: 24, color: C.inkSoft, marginTop: 4, marginBottom: 32 },

  cut: {
    alignSelf: 'center', padding: 6, borderRadius: 24, borderWidth: 2, borderStyle: 'dashed',
    borderColor: C.inkSoft, marginBottom: 36,
  },
  blank: { backgroundColor: C.sticker, borderRadius: 18, alignItems: 'center', justifyContent: 'center', padding: 14 },
  blankText: { fontFamily: F.semi, color: C.inkSoft, fontSize: 16 },
  peel: {
    position: 'absolute', right: 6, bottom: 6, width: PEEL, height: PEEL,
    borderBottomRightRadius: 18, overflow: 'hidden',
  },
  peelLiner: {
    position: 'absolute', width: 0, height: 0, borderLeftWidth: PEEL, borderBottomWidth: PEEL,
    borderLeftColor: 'transparent', borderBottomColor: C.liner,
  },
  peelFlap: {
    position: 'absolute', width: 0, height: 0, borderRightWidth: PEEL, borderTopWidth: PEEL,
    borderRightColor: 'transparent', borderTopColor: C.flap,
  },

  label: { fontFamily: F.semi, fontSize: 16, color: C.ink, marginBottom: 8, marginTop: 4 },
  hint: { fontFamily: F.regular, color: C.inkSoft },
  input: {
    fontFamily: F.regular, fontSize: 16, color: C.ink, backgroundColor: C.sticker,
    borderWidth: 2, borderColor: C.ink, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 20,
  },
  area: { minHeight: 120 },

  swatches: { flexDirection: 'row', gap: 14, marginBottom: 28 },
  swatchRing: { padding: 3, borderRadius: 999, borderWidth: 2, borderColor: 'transparent' },
  swatch: { width: 38, height: 38, borderRadius: 999 },

  btn: { borderRadius: 10, borderWidth: 2, overflow: 'hidden' },
  btnHit: { paddingVertical: 15, alignItems: 'center', minHeight: 54 },
  off: { opacity: 0.4 },
  btnText: { fontFamily: F.bold, fontSize: 16, color: C.ink },

  status: { fontFamily: F.semi, fontSize: 15, color: C.ink, marginTop: -8, marginBottom: 16 },
  err: { color: C.danger },
});
