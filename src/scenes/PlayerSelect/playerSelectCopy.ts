// Every string on the explorer selection screen (Spec 05 design §6.3, approved P8).

export const COPY = {
  title: 'Who\u2019s exploring tonight?',
  explorers: 'Explorers',
  newExplorer: 'New explorer',
  createHeading: 'Light a new lantern',
  nameLabel: 'Your name or a nickname',
  lanternLabel: 'Choose your lantern',
  taken: 'Taken',
  submit: 'Start exploring',
  back: 'Back',
  hintEmpty: 'Type a name to light your lantern.',
  hintTooLong: 'That name is a little long. Try a shorter one!',
  hintCharacters: 'Try using letters for your name.',
  hintTaken: 'That name is already on a lantern. Try another!',
  migrateHeading: 'We found an adventure already saved here!',
  migrateText: 'What\u2019s this explorer\u2019s name?',
  full: 'All five lanterns are lit! Every explorer seat is taken. A grown-up can make room.',
  grownUps: 'For grown-ups',
  parentContinue: 'Continue',
  parentMiss: 'That\u2019s not it. Here\u2019s another one.',
  grownUpsText: 'Choose an explorer to remove.',
  remove: 'Remove explorer',
  keep: 'Keep explorer',
  removeConfirm: 'Remove',
  done: 'Done',
  changeExplorer: 'Change explorer',
} as const

export function parentQuestion(a: number, b: number): string {
  return `Grown-ups: what is ${a} \u00d7 ${b}?`
}

export function removeTitle(name: string): string {
  return `Remove ${name}?`
}

/** The one grown-up string allowed to say "erased" (design §6.3). */
export function removeText(name: string): string {
  return `${name}\u2019s adventures on this device will be erased. This can\u2019t be undone.`
}

export function removedAnnouncement(name: string): string {
  return `${name}\u2019s lantern has been put away.`
}

export function removeButtonLabel(name: string): string {
  return `${COPY.remove}: ${name}`
}

export function changeExplorerLabel(name: string): string {
  return `${COPY.changeExplorer} (${name})`
}
