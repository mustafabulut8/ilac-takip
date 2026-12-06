import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

const MAX_SCALE = 5;
const DOUBLE_TAP_SCALE = 2.5;

/**
 * Tam ekran tahlil sayfası: iki parmakla yakınlaştırma (en fazla 5 kat), yakınken kaydırma,
 * çift dokunmayla 2,5 kat yakınlaşıp geri dönme. Dokunuşlar Reanimated ile arayüz iş
 * parçacığında işlenir; ekran okuyucu için sayfanın adı okunur.
 */
export function ZoomableImage({ uri, label }: { uri: string; label: string }) {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);

  const reset = () => {
    'worklet';
    scale.value = withTiming(1);
    savedScale.value = 1;
    x.value = withTiming(0);
    y.value = withTiming(0);
    savedX.value = 0;
    savedY.value = 0;
  };

  const pinch = usePinchGesture({
    onUpdate: (event) => {
      'worklet';
      scale.value = Math.min(Math.max(savedScale.value * event.scale, 1), MAX_SCALE);
    },
    onDeactivate: () => {
      'worklet';
      if (scale.value <= 1) reset();
      else savedScale.value = scale.value;
    },
  });

  const pan = usePanGesture({
    onUpdate: (event) => {
      'worklet';
      if (scale.value <= 1) return;
      x.value = savedX.value + event.translationX;
      y.value = savedY.value + event.translationY;
    },
    onDeactivate: () => {
      'worklet';
      savedX.value = x.value;
      savedY.value = y.value;
    },
  });

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onActivate: () => {
      'worklet';
      if (scale.value > 1) {
        reset();
        return;
      }
      scale.value = withTiming(DOUBLE_TAP_SCALE);
      savedScale.value = DOUBLE_TAP_SCALE;
    },
  });

  const gesture = useSimultaneousGestures(pinch, pan, doubleTap);
  const animated = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.fill, animated]}>
        <Image
          source={uri}
          style={styles.fill}
          contentFit="contain"
          accessibilityLabel={label}
          accessibilityHint="İki parmakla yakınlaştırabilir veya iki kez dokunabilirsiniz"
        />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, width: '100%' },
});
