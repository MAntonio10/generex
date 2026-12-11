import Svg, { G, Path, Rect } from 'react-native-svg';
import { C } from './theme';

// Mismo dibujo que assets/icon.png: el patrón localizador de un QR sobre un sticker despegado.
export function Logo({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="-30 -30 540 540" aria-hidden>
      <G rotation={-6} origin="240, 240">
        <Path d="M80,0 H400 Q480,0 480,80 V380 L380,480 H80 Q0,480 0,400 V80 Q0,0 80,0 Z" fill={C.sticker} />
        <Rect x={96} y={96} width={264} height={264} rx={30} fill={C.ink} />
        <Rect x={133.7} y={133.7} width={188.6} height={188.6} rx={16} fill={C.sticker} />
        <Rect x={171.4} y={171.4} width={113.1} height={113.1} rx={10} fill={C.fluor} />
        <Path d="M480,380 L380,480 L380,380 Z" fill={C.flap} />
      </G>
    </Svg>
  );
}
