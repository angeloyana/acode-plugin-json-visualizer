const { clipboard } = cordova.plugins;

export function copyText(text: string) {
  const onCopy = () => toast(strings['copied to clipboard']);
  clipboard.copy(text, onCopy);
}
