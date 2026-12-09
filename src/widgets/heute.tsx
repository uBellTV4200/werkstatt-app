import { Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, padding, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type HeuteProps = {
  geladen: boolean;
  stoerungen: number;
  faellig: number;
  aufgaben: number;
  punkte: string;
  stand: string;
};

// Kurzfassung der Startseite des Cockpits (/api/heute). Die App holt sie, solange das Cockpit in ihr offen ist
// (utils/cockpit-bruecke.ts), das Widget selbst hat kein Netz.
const Heute = (props: HeuteProps, environment: WidgetEnvironment) => {
  'widget';
  const zahlen = `${props.stoerungen} Störungen · ${props.faellig} fällig · ${props.aufgaben} Aufgaben`;
  if (environment.widgetFamily === 'accessoryRectangular') {
    return (
      <VStack modifiers={[containerBackground('transparent', 'widget'), widgetURL('werkstatt://?ziel=heute')]}>
        <Text modifiers={[font({ weight: 'bold', size: 13 })]}>Werkstatt</Text>
        <Text modifiers={[font({ size: 12 })]}>{props.geladen ? zahlen : 'App öffnen'}</Text>
      </VStack>
    );
  }
  const hintergrund = containerBackground({ type: 'material', material: 'regular' }, 'widget');
  if (!props.geladen) {
    return (
      <VStack modifiers={[padding({ all: 4 }), hintergrund, widgetURL('werkstatt://?ziel=heute')]}>
        <Text modifiers={[font({ weight: 'bold', size: 15 })]}>Heute</Text>
        <Text modifiers={[font({ size: 13 })]}>Cockpit einmal in der App öffnen</Text>
      </VStack>
    );
  }
  if (environment.widgetFamily === 'systemSmall') {
    return (
      <VStack modifiers={[padding({ all: 4 }), hintergrund, widgetURL('werkstatt://?ziel=heute')]}>
        <Text modifiers={[font({ weight: 'bold', size: 15 })]}>Heute</Text>
        <Text modifiers={[font({ size: 14 })]}>{`${props.stoerungen} Störungen`}</Text>
        <Text modifiers={[font({ size: 14 })]}>{`${props.faellig} fällig`}</Text>
        <Text modifiers={[font({ size: 14 })]}>{`${props.aufgaben} Aufgaben`}</Text>
        <Text modifiers={[font({ size: 11 }), foregroundStyle('#8E8E93')]}>{props.stand}</Text>
      </VStack>
    );
  }
  return (
    <VStack modifiers={[padding({ all: 4 }), hintergrund, widgetURL('werkstatt://?ziel=heute')]}>
      <Text modifiers={[font({ weight: 'bold', size: 15 })]}>Heute</Text>
      <Text modifiers={[font({ size: 13 })]}>{zahlen}</Text>
      <Text modifiers={[font({ size: 12 })]}>{props.punkte}</Text>
      <Text modifiers={[font({ size: 11 }), foregroundStyle('#8E8E93')]}>{props.stand}</Text>
    </VStack>
  );
};

export default createWidget('Heute', Heute, {
  geladen: false,
  stoerungen: 0,
  faellig: 0,
  aufgaben: 0,
  punkte: '',
  stand: '',
});
