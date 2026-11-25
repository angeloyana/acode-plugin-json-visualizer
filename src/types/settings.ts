export type VisualizerSettings = {
  copyArrayIndent: number;
  copyObjectIndent: number;
  stringColor: string;
  urlColor: string;
  numberColor: string;
  arrayColor: string;
  objectColor: string;
  trueColor: string;
  falseColor: string;
  nullColor: string;
};

export type AcodePluginSettings = Acode.Settings & {
  value: Record<string, Partial<VisualizerSettings> | undefined>;
  update(settings?: Partial<Acode.ISettings>, showToast?: boolean): Promise<void>;
};
