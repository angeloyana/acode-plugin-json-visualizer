import plugin from '../../plugin.json';
import type { AcodePluginSettings, VisualizerSettings } from '../types/settings';

const appSettings = acode.require('settings') as AcodePluginSettings;

const defaultSettings: VisualizerSettings = {
  copyArrayIndent: 0,
  copyObjectIndent: 2,
  stringColor: '#DCD67A',
  urlColor: '#21389B',
  numberColor: '#6471D6',
  arrayColor: '#6B6B6B',
  objectColor: '#6B6B6B',
  trueColor: '#6471D6',
  falseColor: '#D56464',
  nullColor: '#D56464',
};

let settings = defaultSettings;

function syncSettings() {
  const savedSettings = appSettings.value[plugin.id];
  if (savedSettings) {
    settings = { ...defaultSettings, ...savedSettings };
  } else {
    appSettings.value[plugin.id] = settings;
    appSettings.update(undefined, false);
  }
}

export function getSettings() {
  return settings;
}

export function getSettingsList() {
  syncSettings();

  return [
    {
      key: 'copyArrayIndent',
      text: 'Copy value indent (Array)',
      info: 'Changes copied array indent size',
      prompt: 'Array indent size',
      promptType: 'number',
      value: settings.copyArrayIndent,
    },
    {
      key: 'copyObjectIndent',
      text: 'Copy value indent (Object)',
      info: 'Changes copied object indent size',
      prompt: 'Object indent size',
      promptType: 'number',
      value: settings.copyObjectIndent,
    },
    {
      key: 'stringColor',
      text: 'String color',
      color: true,
      value: settings.stringColor,
    },
    {
      key: 'urlColor',
      text: 'Url color',
      color: true,
      value: settings.urlColor,
    },
    {
      key: 'numberColor',
      text: 'Number color',
      color: true,
      value: settings.numberColor,
    },
    {
      key: 'arrayColor',
      text: 'Array color',
      color: true,
      value: settings.arrayColor,
    },
    {
      key: 'objectColor',
      text: 'Object color',
      color: true,
      value: settings.objectColor,
    },
    {
      key: 'trueColor',
      text: 'True color',
      color: true,
      value: settings.trueColor,
    },
    {
      key: 'falseColor',
      text: 'False color',
      color: true,
      value: settings.falseColor,
    },
    {
      key: 'nullColor',
      text: 'Null color',
      color: true,
      value: settings.nullColor,
    },
  ];
}

export function onSettingsChange(key: string, value: unknown) {
  if (!Object.prototype.hasOwnProperty.call(settings, key)) return;
  settings = { ...settings, [key]: value };
  appSettings.value[plugin.id] = settings;
  appSettings.update(undefined, false);
}
