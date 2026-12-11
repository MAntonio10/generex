import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, withTiming } from 'react-native-reanimated';
import QRCode from 'react-native-qrcode-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { ConfirmDelete } from '../confirm';
import { APPEAR, EASE_OUT, FadeOnFocus, MOVE, VANISH } from '../fade';
import { saveToGallery, Sticker, type ViewEl } from '../sticker';
import { matches, SORTS, useItems, type QR } from '../store';
import { C, F } from '../theme';

const fmt = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' });
const PAD = 24;

export default function Coleccion() {
  const { items, remove } = useItems();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [sort, setSort] = useState<(typeof SORTS)[number]['key']>('new');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [target, setTarget] = useState<QR | null>(null); // código pendiente de confirmar borrado
  const shown = items.filter(it => matches(it, query)).sort(SORTS.find(x => x.key === sort)!.fn);

  return (
    <FadeOnFocus>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[s.page, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 110 }]}
      >
        <Text style={s.title} role="heading">Colección</Text>

        {items.length > 0 && (
          <>
            <TextInput
              style={s.search}
              value={query}
              onChangeText={setQuery}
              placeholder="Buscar por nombre o contenido"
              placeholderTextColor={C.inkSoft}
              aria-label="Buscar en la colección"
              returnKeyType="search"
            />
            <View style={s.sorts} role="radiogroup" aria-label="Ordenar por">
              {SORTS.map(o => {
                const on = o.key === sort;
                return (
                  <Pressable
                    key={o.key}
                    role="radio"
                    aria-checked={on}
                    onPress={() => setSort(o.key)}
                    style={[s.chip, on && s.chipOn]}
                  >
                    <Text style={[s.chipText, on && { color: C.sticker }]}>{o.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        {items.length === 0 && (
          <Animated.View entering={APPEAR} style={s.empty}>
            <Text style={s.emptyText}>Tu colección está vacía. Los códigos que generes aparecerán aquí.</Text>
            <Pressable role="button" onPress={() => router.navigate('/')} style={s.cta}>
              <Text style={s.ctaText}>Crear un código</Text>
            </Pressable>
          </Animated.View>
        )}
        {items.length > 0 && shown.length === 0 && (
          <Animated.Text entering={APPEAR} exiting={VANISH} style={s.none} accessibilityLiveRegion="polite">
            Ningún código coincide con «{query.trim()}».
          </Animated.Text>
        )}

        {shown.map(item => (
          <Row
            key={item.id}
            item={item}
            open={open === item.id}
            onToggle={() => setOpen(open === item.id ? null : item.id)}
            onDelete={() => setTarget(item)}
            bigSize={Math.min(width - PAD * 2 - 60, 280)}
          />
        ))}
      </ScrollView>
      {target && (
        <ConfirmDelete
          item={target}
          onClose={() => setTarget(null)}
          onConfirm={() => { remove(target.id); setTarget(null); }}
        />
      )}
    </FadeOnFocus>
  );
}

type RowProps = { item: QR; open: boolean; onToggle: () => void; onDelete: () => void; bigSize: number };

function Row({ item, open, onToggle, onDelete, bigSize }: RowProps) {
  const shot = useRef<ViewEl>(null);
  const turn = useDerivedValue(() => withTiming(open ? 180 : 0, { duration: 300, easing: EASE_OUT }));
  const chevron = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));

  const download = () =>
    saveToGallery(shot.current).then(
      () => Alert.alert('Imagen guardada en la galería'),
      e => Alert.alert(
        'No se pudo guardar la imagen',
        e.message === 'permiso' ? 'Permite el acceso a fotos para guardar la imagen.' : 'Inténtalo de nuevo.',
      ),
    );

  return (
    // misma fila, nueva posición al ordenar o filtrar; fundido al aparecer o eliminarse
    <Animated.View layout={MOVE} entering={APPEAR} exiting={VANISH} style={s.row}>
      <Pressable
        onPress={onToggle}
        aria-expanded={open}
        aria-label={`${item.name}. ${open ? 'Ocultar' : 'Mostrar'} código`}
        style={s.head}
      >
        <View style={s.thumb}>
          <QRCode value={item.text} size={44} color={item.color} backgroundColor={C.sticker} ecl="M" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.name} numberOfLines={1}>{item.name}</Text>
          <Text style={s.meta} numberOfLines={1}>{item.text}</Text>
          <Text style={s.meta}>{fmt.format(item.created)}</Text>
        </View>
        <Animated.View style={[s.chev, chevron]} aria-hidden>
          <Svg width={22} height={22} viewBox="0 0 24 24">
            <Path d="M6 9l6 6 6-6" stroke={C.ink} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </Animated.View>
      </Pressable>

      {open && (
        <Animated.View entering={APPEAR.delay(60)} exiting={VANISH} style={s.body}>
          <View style={s.cut}>
            <Sticker ref={shot} text={item.text} color={item.color} name={item.name} size={bigSize} />
          </View>
          <View style={s.actions}>
            <Pressable role="button" onPress={download} style={[s.btn, s.dl]}>
              <Text style={s.btnText}>Descargar</Text>
            </Pressable>
            <Pressable role="button" aria-label={`Eliminar ${item.name}`} onPress={onDelete} style={s.btn}>
              <Text style={[s.btnText, { color: C.danger }]}>Eliminar</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  page: { paddingHorizontal: PAD },
  title: { fontFamily: F.black, fontSize: 40, lineHeight: 44, letterSpacing: -1, color: C.ink, marginBottom: 16 },

  search: {
    fontFamily: F.regular, fontSize: 16, color: C.ink, backgroundColor: C.sticker,
    borderWidth: 2, borderColor: C.ink, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 11, marginBottom: 12,
  },
  sorts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 999, borderWidth: 2, borderColor: C.ink, minHeight: 40 },
  chipOn: { backgroundColor: C.ink },
  chipText: { fontFamily: F.semi, fontSize: 14, color: C.ink },

  row: { backgroundColor: C.sticker, borderRadius: 14, marginBottom: 10, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, minHeight: 72 },
  thumb: { padding: 4, borderRadius: 8, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.inkSoft },
  name: { fontFamily: F.bold, fontSize: 16, color: C.ink },
  meta: { fontFamily: F.regular, fontSize: 13, color: C.inkSoft, marginTop: 1 },
  chev: { marginHorizontal: 6 },

  body: { paddingHorizontal: 10, paddingBottom: 14, alignItems: 'center' },
  cut: { padding: 4, borderRadius: 22, borderWidth: 2, borderStyle: 'dashed', borderColor: C.inkSoft, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 14, alignSelf: 'stretch' },
  btn: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 10, borderWidth: 2, borderColor: 'transparent', minHeight: 48 },
  dl: { borderColor: C.ink },
  btnText: { fontFamily: F.bold, fontSize: 15, color: C.ink },

  none: { fontFamily: F.regular, fontSize: 16, color: C.ink, marginTop: 8 },
  empty: { marginTop: 24 },
  emptyText: { fontFamily: F.regular, fontSize: 18, lineHeight: 26, color: C.ink, marginBottom: 20 },
  cta: { alignSelf: 'flex-start', backgroundColor: C.fluor, borderRadius: 10, paddingVertical: 14, paddingHorizontal: 20 },
  ctaText: { fontFamily: F.bold, fontSize: 16, color: C.sticker },
});
