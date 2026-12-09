import { Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, padding, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type MerkzettelProps = {
  text: string;
  stand: string;
};

// Praxistest: Der Text kommt aus der App (updateSnapshot) über die App Group ins Widget.
// Ab iOS 17 braucht jedes Widget einen containerBackground, sonst zeigt iOS nur
// „Please adopt containerBackground API“.
const Merkzettel = (props: MerkzettelProps, environment: WidgetEnvironment) => {
  'widget';
  if (environment.widgetFamily === 'accessoryRectangular') {
    return (
      <VStack modifiers={[containerBackground('transparent', 'widget'), widgetURL('werkstatt://merkzettel')]}>
        <Text modifiers={[font({ weight: 'bold', size: 13 })]}>Merkzettel</Text>
        <Text modifiers={[font({ size: 13 })]}>{props.text}</Text>
      </VStack>
    );
  }
  return (
    <VStack
      modifiers={[
        padding({ all: 4 }),
        containerBackground({ type: 'material', material: 'regular' }, 'widget'),
        widgetURL('werkstatt://merkzettel'),
      ]}>
      <Text modifiers={[font({ weight: 'bold', size: 15 })]}>Merkzettel</Text>
      <Text modifiers={[font({ size: 14 })]}>{props.text}</Text>
      <Text modifiers={[font({ size: 11 }), foregroundStyle('#8E8E93')]}>{props.stand}</Text>
    </VStack>
  );
};

export default createWidget('Merkzettel', Merkzettel, {
  text: 'Noch nichts gemerkt',
  stand: 'App einmal öffnen',
});
