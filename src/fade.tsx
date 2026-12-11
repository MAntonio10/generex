import { useFocusEffect } from 'expo-router';
import { useCallback, type ReactNode } from 'react';
import Animated, {
  Easing, FadeIn, FadeOut, LinearTransition, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming,
} from 'react-native-reanimated';

// Curvas de la app: salida rápida y frenado suave al entrar; aceleración suave al salir.
export const EASE_OUT = Easing.bezier(0.2, 0, 0, 1);
export const EASE_IN = Easing.bezier(0.3, 0, 1, 1);
export const MOVE = LinearTransition.duration(320).easing(EASE_OUT);
export const APPEAR = FadeIn.duration(260).easing(EASE_OUT);
export const VANISH = FadeOut.duration(160).easing(EASE_IN);

const REST = 0.35; // opacidad de partida: sin parpadeo a negro, solo se asienta

/** Al entrar en una pestaña la pantalla se asienta (fundido + leve escala): navegación lateral, sin dirección. */
export function FadeOnFocus({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(reduce ? 1 : REST);
  useFocusEffect(useCallback(() => {
    if (reduce) return;
    p.set(withTiming(1, { duration: 300, easing: EASE_OUT }));
    // al salir se deja en reposo, así la próxima entrada no pinta un frame a opacidad completa
    return () => p.set(REST);
  }, [reduce, p]));
  const style = useAnimatedStyle(() => ({
    opacity: p.get(),
    transform: [{ scale: 0.98 + 0.02 * p.get() }],
  }));
  return <Animated.View style={[{ flex: 1 }, style]}>{children}</Animated.View>;
}
